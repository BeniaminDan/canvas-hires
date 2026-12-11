# Examples

Four small apps, each written the ordinary way, with `install()` called first. Pick a scale and export: the result opens right under the example, next to the screen enlarged by the same amount.

The controls here are this page's own, built on the public API. Open an example on its own to see a minimal export panel instead.

## Flow field

Canvas 2D. Fourteen hundred hairlines that follow a slowly turning field. On screen they blur into texture. Exported, every line is still there.

<ExampleViewer name="flow-field" />

## Lanterns

Canvas 2D, built from layers the way many apps are: a sky painted once on its own canvas, a glow layer drawn each frame, both stacked onto the canvas on the page. Both layers are enlarged too.

<ExampleViewer name="lanterns" />

## Raymarching

A full-screen WebGL 2 fragment shader that works everything out from `gl_FragCoord`. The floor grid stays one pixel wide at any size.

<ExampleViewer name="raymarch" />

## Columns

three.js, with shadows, fog and a thousand instanced columns. The library has no three.js code in it: it works from the shaders three.js compiles.

<ExampleViewer name="columns" />

The source of every example is in [`examples/`](https://github.com/BeniaminDan/canvas-hires/tree/main/examples).
