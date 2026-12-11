// Renders the before/after pictures for the docs from the examples:
// a crop of the screen and the same crop of an export, the README's split picture
// and the link preview card.
import { mkdirSync, writeFileSync } from "node:fs";
import { chromium } from "playwright";
import { serve } from "./serve.js";

const SCALE = 6;
const examples = { "flow-field": [0.3, 0.45], raymarch: [0.42, 0.55], columns: [0.5, 0.55] };

const server = await serve();
const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
mkdirSync("docs/public/compare", { recursive: true });

for (const [name, [fx, fy]] of Object.entries(examples)) {
    const page = await browser.newPage({ viewport: { width: 480, height: 300 } });
    await page.goto(`http://localhost:${server.address().port}/examples/${name}.html?embed`);
    await page.waitForTimeout(2500);

    const files = await page.evaluate(
        async ({ scale, fx, fy }) => {
            const { hires } = window;
            const canvas = hires.findCanvas();
            hires.clock.pause();
            const screen = await hires.capture(canvas, { scale: 1, supersample: 1 });
            const full = await hires.capture(canvas, { scale, supersample: 2 });

            // A window of 200 x 125 screen pixels around (fx, fy).
            const [w, h] = [200, 125];
            const x = Math.round(canvas.width * fx - w / 2);
            const y = Math.round(canvas.height * fy - h / 2);
            const bytes = async (blob) => [...new Uint8Array(await blob.arrayBuffer())];
            const cut = async (blob, factor) => {
                const bitmap = await createImageBitmap(blob);
                const out = new OffscreenCanvas(w * factor, h * factor);
                out.getContext("2d").drawImage(
                    bitmap,
                    x * factor,
                    y * factor,
                    w * factor,
                    h * factor,
                    0,
                    0,
                    w * factor,
                    h * factor,
                );
                return out;
            };
            const screenCrop = await cut(screen.blob, 1);
            const fullCrop = await cut(full.blob, scale);

            // Left half: the screen enlarged with hard pixels. Right half: the export.
            const split = new OffscreenCanvas(w * scale, h * scale);
            const ctx = split.getContext("2d");
            ctx.drawImage(fullCrop, 0, 0);
            ctx.imageSmoothingEnabled = false;
            ctx.drawImage(screenCrop, 0, 0, w / 2, h, 0, 0, (w * scale) / 2, h * scale);
            ctx.fillStyle = "#fff";
            ctx.fillRect((w * scale) / 2 - 1, 0, 2, h * scale);

            const card = new OffscreenCanvas(1200, 750);
            card.getContext("2d").drawImage(await createImageBitmap(full.blob), 0, 0, 1200, 750);
            const cardBlob = await card.convertToBlob({ type: "image/png" });

            return {
                screen: await bytes(await screenCrop.convertToBlob({ type: "image/png" })),
                full: await bytes(await fullCrop.convertToBlob({ type: "image/webp", quality: 0.9 })),
                split: await bytes(await split.convertToBlob({ type: "image/png" })),
                card: await bytes(cardBlob),
            };
        },
        { scale: SCALE, fx, fy },
    );

    writeFileSync(`docs/public/compare/${name}-screen.png`, Buffer.from(files.screen));
    writeFileSync(`docs/public/compare/${name}-${SCALE}x.webp`, Buffer.from(files.full));
    if (name === "flow-field") writeFileSync("docs/public/readme.png", Buffer.from(files.split));
    if (name === "columns") writeFileSync("docs/public/card.png", Buffer.from(files.card));
    await page.close();
}

await browser.close();
server.close();
