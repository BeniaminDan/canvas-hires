import assert from "node:assert/strict";
import { test } from "node:test";
import { rewriteFragmentShader, rewriteVertexShader, tileViewport } from "../../src/shaders.js";

test("vertex shaders get a clip-space step after main", () => {
    const source = "#version 300 es\nin vec4 p;\nvoid main() { gl_Position = p; }";
    const out = rewriteVertexShader(source);
    assert.ok(out.startsWith("#version 300 es\nuniform highp vec4 hires_clip;"));
    assert.match(out, /void hires_main\(\)/);
    assert.match(out, /void main\(\) \{ hires_main\(\); gl_Position\.xy = /);
    assert.doesNotMatch(out, /gl_PointSize/);
});

test("point sizes are scaled when the shader sets them", () => {
    const out = rewriteVertexShader("void main() { gl_PointSize = 2.0; gl_Position = vec4(0.0); }");
    assert.match(out, /uniform highp float hires_clip_scale;/);
    assert.match(out, /gl_PointSize \*= 1\.0 \+ hires_clip_scale;/);
});

test("fragment shaders read gl_FragCoord in the app's own pixels", () => {
    const source =
        "#extension GL_OES_standard_derivatives : enable\nprecision highp float;\nvoid main() { gl_FragColor = vec4(gl_FragCoord.xy, 0.0, 1.0); }";
    const out = rewriteFragmentShader(source);
    assert.ok(out.startsWith("#extension GL_OES_standard_derivatives : enable\nuniform highp vec3 hires_pixel;"));
    assert.match(out, /vec4\(hires_FragCoord\.xy/);
    assert.equal(out.match(/gl_FragCoord/g).length, 2); // both inside the define
});

test("shaders without the hooks are left alone", () => {
    const fragment = "void main() { gl_FragColor = vec4(1.0); }";
    assert.equal(rewriteFragmentShader(fragment), fragment);
    assert.equal(rewriteVertexShader("float f() { return 1.0; }"), "float f() { return 1.0; }");
});

// Maps app clip space through the step and the real viewport to tile pixels.
function toTilePixel(ndcX, { viewport, clip }) {
    const x = ndcX * (1 + clip[0]) + clip[2];
    return viewport[0] + ((x + 1) / 2) * viewport[2];
}

test("tile viewport places the app's view exactly", () => {
    const tile = { scale: 4, x: 1000, y: 0, tileWidth: 512, tileHeight: 512 };
    const fit = tileViewport([0, 0, 800, 600], tile);
    assert.deepEqual(fit.viewport, [0, 0, 512, 512]);
    // App pixel 300 is full-size pixel 1200, which is pixel 200 of a tile starting at 1000.
    const ndc = (300 / 800) * 2 - 1;
    assert.ok(Math.abs(toTilePixel(ndc, fit) - 200) < 1e-9);
});

test("tile viewport is empty when the app's view misses the tile", () => {
    const fit = tileViewport([0, 0, 100, 100], { scale: 2, x: 400, y: 0, tileWidth: 256, tileHeight: 256 });
    assert.deepEqual(fit.viewport, [0, 0, 0, 0]);
});
