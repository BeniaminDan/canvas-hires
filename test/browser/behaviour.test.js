// How a capture behaves around the app: time, the page, layers.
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

async function open(path) {
    const page = await browser.newPage({ viewport: { width: 360, height: 240 } });
    await page.goto(`http://localhost:${server.address().port}/${path}`);
    await page.waitForFunction(() => window.hires?.findCanvas());
    await page.waitForTimeout(200);
    return page;
}

test("frames() moves time by exact steps", async () => {
    const page = await open("examples/raymarch.html");
    const times = await page.evaluate(async () => {
        const out = [];
        for await (const frame of window.hires.frames(undefined, { fps: 25, frames: 4, scale: 1, supersample: 1 })) {
            out.push(Math.round(frame.time));
        }
        return out;
    });
    await page.close();
    assert.deepEqual(times, [0, 40, 80, 120]);
});

test("the page shows a still picture during a capture, and the canvas comes back after", async () => {
    const page = await open("examples/flow-field.html?embed");
    const seen = await page.evaluate(async () => {
        const canvas = window.hires.findCanvas();
        const during = [];
        await window.hires.capture(canvas, {
            scale: 2,
            tileSize: 128,
            onProgress: () =>
                during.push([canvas.style.objectPosition, canvas.style.backgroundImage.startsWith("url(")]),
        });
        return { during: during[0], after: [canvas.style.objectPosition, canvas.style.backgroundImage, canvas.width] };
    });
    await page.close();
    assert.deepEqual(seen.during, ["-100000px 0px", true]);
    assert.deepEqual(seen.after.slice(0, 2), ["", ""]);
});

test("timers wait while a capture runs", async () => {
    const page = await open("test/fixtures/layers.html");
    const ticks = await page.evaluate(async () => {
        const seen = new Set();
        await window.hires.capture(undefined, { scale: 4, tileSize: 64, onProgress: () => seen.add(window.ticks) });
        return seen.size;
    });
    await page.close();
    assert.equal(ticks, 1);
});

test("layers painted once are enlarged too, not stretched", async () => {
    const page = await open("test/fixtures/layers.html");
    const result = await page.evaluate(async () => {
        const { pixelsSink } = await import("/src/index.js");
        const shot = await window.hires.capture(undefined, { scale: 4, supersample: 1, sink: pixelsSink() });
        const row = shot.pixels.data.subarray(0, shot.width * 4);
        let brightest = 0;
        for (let i = 0; i < row.length; i += 4) brightest = Math.max(brightest, row[i]);
        return { brightest, warnings: shot.warnings };
    });
    await page.close();
    assert.deepEqual(result.warnings, []);
    // On screen the quarter-pixel line is grey. Drawn again at 4x it covers a whole pixel: white.
    assert.ok(result.brightest > 240, `line is only ${result.brightest} bright`);
});
