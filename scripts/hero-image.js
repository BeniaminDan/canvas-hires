// Makes docs/public/compare.png: the three.js example zoomed on screen, next to its export.
import { writeFileSync } from "node:fs";
import { chromium } from "playwright";
import { serve } from "./serve.js";

const server = await serve();
const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
const page = await browser.newPage({ viewport: { width: 480, height: 320 } });
await page.goto(`http://localhost:${server.address().port}/examples/three.html`);
await page.addStyleTag({ content: ".export { display: none }" });
await page.waitForTimeout(1500);

const png = await page.evaluate(async () => {
    const { hires } = window;
    const canvas = hires.findCanvas();
    const zoom = 8;
    hires.clock.pause();
    hires.clock.redraw();
    const screen = await createImageBitmap(canvas);
    const shot = await hires.capture(canvas, { scale: zoom, supersample: 2 });
    const big = await createImageBitmap(shot.blob);

    // A window of 150 x 100 canvas pixels near the middle, shown at 8x.
    const [x, y, w, h] = [170, 125, 150, 100];
    const out = new OffscreenCanvas(w * zoom * 2 + 24, h * zoom);
    const ctx = out.getContext("2d");
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(screen, x, y, w, h, 0, 0, w * zoom, h * zoom);
    ctx.drawImage(big, x * zoom, y * zoom, w * zoom, h * zoom, w * zoom + 24, 0, w * zoom, h * zoom);

    ctx.font = "600 34px system-ui, sans-serif";
    for (const [label, left] of [
        ["Screen, zoomed", 0],
        ["canvas-hires", w * zoom + 24],
    ]) {
        const width = ctx.measureText(label).width + 36;
        ctx.fillStyle = "rgba(255, 255, 255, 0.92)";
        ctx.beginPath();
        ctx.roundRect(left + 24, 24, width, 56, 28);
        ctx.fill();
        ctx.fillStyle = "#101820";
        ctx.fillText(label, left + 42, 64);
    }
    const blob = await out.convertToBlob({ type: "image/png" });
    return [...new Uint8Array(await blob.arrayBuffer())];
});

writeFileSync("docs/public/compare.png", Buffer.from(png));
await browser.close();
server.close();
