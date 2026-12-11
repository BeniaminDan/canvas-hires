# Using it with AI tools

The documentation is published in plain text for language models:

- [`llms.txt`](/llms.txt): an index of every page.
- [`llms-full.txt`](/llms-full.txt): all the documentation in one file.

Every page is also available as Markdown by adding `.md` to its address.

The package ships TypeScript declarations generated from its JSDoc, so editors and assistants see every option with its description.

## The whole API in one place

```js
import { install, pngSink, pixelsSink } from "canvas-hires";

const hires = install(); // before the app creates canvases or shaders

await hires.capture(canvas?, {
    scale: 4, // output = canvas size × scale
    supersample: 2, // samples per side per pixel
    tileSize: 2048,
    sink: pngSink(), // → { blob } ; pixelsSink() → { pixels: ImageData }
    redraw: () => app.draw(), // optional; default replays requestAnimationFrame callbacks
    onProgress: (p) => {}, // 0..1
    signal: abortSignal,
}); // → { blob, width, height, warnings }

for await (const frame of hires.frames(canvas?, { fps: 60, frames: 120, ...captureOptions })) {
    frame.index; frame.time; frame.blob;
}

hires.clock.pause(); hires.clock.step(16.67); hires.clock.resume(); hires.clock.now(); hires.clock.redraw();
hires.findCanvas(); // biggest canvas with a context
```

Rules worth knowing when writing code with it:

1. `install()` must run before the app calls `getContext` or compiles shaders.
2. Only one capture runs at a time.
3. The PNG sink returns `{ blob }`; custom sinks get `start({ width, height })`, `write(rows, count)` and `finish()`.
