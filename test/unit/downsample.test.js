import assert from "node:assert/strict";
import { test } from "node:test";
import { downsample } from "../../src/downsample.js";

test("averages blocks, weighting colour by alpha", () => {
    // Two by two: one opaque red pixel, three transparent ones.
    const source = new Uint8ClampedArray([255, 0, 0, 255, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
    const target = new Uint8ClampedArray(4);
    downsample(source, 2, 2, 2, target);
    assert.deepEqual([...target], [255, 0, 0, 64]);
});

test("keeps rows and columns in order", () => {
    const source = new Uint8ClampedArray(4 * 2 * 4);
    for (let x = 0; x < 4; x++) for (let y = 0; y < 2; y++) source.set([x * 60, y * 100, 0, 255], (y * 4 + x) * 4);
    const target = new Uint8ClampedArray(2 * 4);
    downsample(source, 4, 2, 2, target);
    assert.deepEqual([...target], [30, 50, 0, 255, 150, 50, 0, 255]);
});
