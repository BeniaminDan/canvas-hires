# Examples

Each example is an ordinary page with `install()` called first and a small export panel built on the API. Pick a scale and press **Export PNG**.

<script setup>
import { withBase } from "vitepress";
</script>

## Canvas 2D

Paths, text, gradients and shadows.

<iframe :src="withBase('/demo/canvas-2d.html')" class="example" title="Canvas 2D example" loading="lazy"></iframe>

## Fragment shader

A full-screen shader that reads `gl_FragCoord`. Exports gain detail in the fractal instead of growing pixels.

<iframe :src="withBase('/demo/shader.html')" class="example" title="Fragment shader example" loading="lazy"></iframe>

## three.js

A lit 3D scene with thin lines. No three.js-specific code in the library.

<iframe :src="withBase('/demo/three.html')" class="example" title="three.js example" loading="lazy"></iframe>

The source of every example is in [`examples/`](https://github.com/BeniaminDan/canvas-hires/tree/main/examples).

<style>
.example { width: 100%; aspect-ratio: 3 / 2; border: 0; border-radius: 12px; background: #0e1116; }
</style>
