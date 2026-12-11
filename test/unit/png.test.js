import assert from "node:assert/strict";
import { test } from "node:test";
import { inflateSync } from "node:zlib";
import { pngSink } from "../../src/sinks/png.js";

// Reads back an 8-bit RGBA PNG written with the "Up" filter.
async function decode(blob) {
    const bytes = new Uint8Array(await blob.arrayBuffer());
    const view = new DataView(bytes.buffer);
    let at = 8;
    let width = 0;
    let height = 0;
    const data = [];
    while (at < bytes.length) {
        const length = view.getUint32(at);
        const type = String.fromCharCode(...bytes.subarray(at + 4, at + 8));
        if (type === "IHDR") [width, height] = [view.getUint32(at + 8), view.getUint32(at + 12)];
        if (type === "IDAT") data.push(bytes.subarray(at + 8, at + 8 + length));
        at += 12 + length;
    }
    const raw = inflateSync(Buffer.concat(data));
    const stride = width * 4;
    const pixels = new Uint8Array(height * stride);
    for (let y = 0; y < height; y++) {
        assert.equal(raw[y * (stride + 1)], 2);
        for (let i = 0; i < stride; i++) {
            const above = y ? pixels[(y - 1) * stride + i] : 0;
            pixels[y * stride + i] = (raw[y * (stride + 1) + 1 + i] + above) & 0xff;
        }
    }
    return { width, height, pixels };
}

test("writes rows that read back exactly", async () => {
    const width = 3;
    const height = 5;
    const pixels = Uint8ClampedArray.from({ length: width * height * 4 }, (_, i) => (i * 37) % 256);
    const sink = pngSink();
    await sink.start({ width, height });
    await sink.write(pixels.subarray(0, width * 2 * 4), 2);
    await sink.write(pixels.subarray(width * 2 * 4), 3);
    const { blob } = await sink.finish();
    assert.equal(blob.type, "image/png");
    const decoded = await decode(blob);
    assert.deepEqual([decoded.width, decoded.height], [width, height]);
    assert.deepEqual([...decoded.pixels], [...pixels]);
});
