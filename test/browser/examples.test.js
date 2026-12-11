// Runs each example in Chromium and checks that:
//  - a 1x capture matches what is on screen, pixel for pixel;
//  - a capture made of many small tiles matches one made in a single tile;
//  - nothing is reported as less sharp.
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { chromium } from "playwright";
import { serve } from "../../scripts/serve.js";

let server;
let browser;

before(async () => {
    server = await serve();
    browser = await chromium.launch({
        executablePath: process.env.CHROMIUM_PATH || undefined,
        args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
    });
});

after(async () => {
    await browser?.close();
    server?.close();
});

export async function open(path, viewport = { width: 360, height: 240 }) {
    const page = await browser.newPage({ viewport });
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.goto(`http://localhost:${server.address().port}/${path}`);
    await page.waitForFunction(() => window.hires?.findCanvas());
    await page.waitForTimeout(300);
    return { page, errors };
}

// Runs in the page: compares captures and returns the differences.
async function compare() {
    const { hires } = window;
    const canvas = hires.findCanvas();
    const { pixelsSink } = await import("/src/index.js");
    hires.clock.pause();

    const capture = async (options) => (await hires.capture(canvas, { sink: pixelsSink(), ...options })).pixels.data;
    const difference = (a, b) => {
        let wrong = 0;
        let max = 0;
        for (let i = 0; i < a.length; i++) {
            const d = Math.abs(a[i] - b[i]);
            if (d > max) max = d;
            if (d > 8) wrong++;
        }
        return { max, wrong: wrong / a.length };
    };

    hires.clock.redraw();
    const screen = new OffscreenCanvas(canvas.width, canvas.height).getContext("2d");
    screen.drawImage(canvas, 0, 0);
    const onScreen = screen.getImageData(0, 0, canvas.width, canvas.height).data;

    const once = await hires.capture(canvas, { scale: 1, supersample: 1, sink: pixelsSink() });
    const whole = await capture({ scale: 2, supersample: 1, tileSize: 4096 });
    const tiled = await capture({ scale: 2, supersample: 1, tileSize: 96 });
    const smooth = await hires.capture(canvas, { scale: 3, supersample: 2 });

    return {
        screen: difference(onScreen, once.pixels.data),
        tiles: difference(whole, tiled),
        size: [smooth.width, smooth.height],
        expected: [canvas.width * 3, canvas.height * 3],
        warnings: [...once.warnings, ...smooth.warnings],
    };
}

for (const example of ["flow-field", "lanterns", "raymarch", "columns"]) {
    test(`${example}: captures match the screen and join without seams`, async () => {
        const { page, errors } = await open(`examples/${example}.html`);
        const result = await page.evaluate(compare);
        await page.close();
        assert.deepEqual(errors, []);
        assert.deepEqual(result.warnings, []);
        assert.ok(result.screen.max <= 2, `1x capture differs from the screen by up to ${result.screen.max}`);
        // 1 px lines can land one pixel over at tile edges, from float rounding.
        assert.ok(result.tiles.wrong < 0.005, `tiles differ in ${(result.tiles.wrong * 100).toFixed(2)}% of values`);
        assert.deepEqual(result.size, result.expected);
    });
}

test("three.js goes past the GPU's largest viewport", async () => {
    const { page } = await open("examples/columns.html");
    const result = await page.evaluate(async () => {
        const gl = window.hires.findCanvas().getContext("webgl2");
        const largest = gl.getParameter(gl.MAX_VIEWPORT_DIMS)[0];
        const scale = Math.ceil((largest * 1.2) / gl.canvas.width);
        const shot = await window.hires.capture(undefined, { scale, supersample: 1 });
        const bitmap = await createImageBitmap(shot.blob);
        // Shrink it and count the coloured columns: they must cover a good part of the picture.
        const probe = new OffscreenCanvas(48, 32).getContext("2d");
        probe.drawImage(bitmap, 0, 0, 48, 32);
        const data = probe.getImageData(0, 0, 48, 32).data;
        let coloured = 0;
        for (let i = 0; i < data.length; i += 4)
            if (Math.max(data[i], data[i + 1], data[i + 2]) - Math.min(data[i], data[i + 1], data[i + 2]) > 40)
                coloured++;
        return { largest, width: bitmap.width, coloured: coloured / (48 * 32) };
    });
    await page.close();
    assert.ok(result.width > result.largest);
    assert.ok(result.coloured > 0.1, `only ${result.coloured} of the picture has columns`);
});
