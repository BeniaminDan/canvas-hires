<div align="center">

# canvas-hires

Export any web canvas far beyond screen resolution.

[Documentation](https://beniamindan.github.io/canvas-hires/) · [Live examples](https://beniamindan.github.io/canvas-hires/examples) · [API](https://beniamindan.github.io/canvas-hires/api)

![The same frame of a flow field: a screenshot enlarged 6 times on the left, a 6× export on the right](docs/public/readme.png)

</div>

A screenshot of a canvas has the canvas's pixels and no more. canvas-hires draws the frame again at any size, tile by tile, from the app's own drawing calls. Lines stay thin, text stays crisp, shaders gain detail, and a 480 × 300 three.js scene comes out at 7,680 × 4,800 with `scale: 16`.

- **Any canvas.** Canvas 2D, OffscreenCanvas, WebGL, WebGL 2, three.js, shader art. Helper canvases drawn into the main one are enlarged too. No knowledge of the engine needed.
- **Any size.** The picture is streamed to PNG in bands, so it never has to fit in memory or in one GPU buffer.
- **Frozen time.** The same instant is drawn for every tile, and timers wait. Step time exactly for video frames.
- **Calm page.** While it works, the canvas on the page shows a still picture, so nothing flickers.
- **No UI, no dependencies.** A small API to build your own export button around.

## Install

```sh
npm install canvas-hires
```

Or straight from GitHub, the latest release or a tagged one:

```sh
npm install github:BeniaminDan/canvas-hires#semver:^0.1
npm install github:BeniaminDan/canvas-hires#v0.1.1
```

## Use

Install it before your app creates its canvas, then capture whenever you like:

```js
import { install } from "canvas-hires";

const hires = install();

// ... your app creates its canvas and starts drawing ...

const { blob, width, height } = await hires.capture(canvas, { scale: 8 });
```

`capture` returns a PNG `Blob`. Without a canvas, it takes the biggest one on the page.

If other modules create canvases as soon as they load, import the auto entry first instead:

```js
import { hires } from "canvas-hires/auto";
```

## Options

| Option        | Default     | What it does                                                     |
| ------------- | ----------- | ---------------------------------------------------------------- |
| `scale`       | `4`         | Times bigger than the canvas.                                    |
| `supersample` | `2`         | Extra samples per side for each pixel, for smoother edges.       |
| `tileSize`    | `2048`      | Largest tile drawn at once.                                      |
| `sink`        | `pngSink()` | Where the picture goes: `pngSink()`, `pixelsSink()` or your own. |
| `redraw`      | rAF replay  | Your own function that draws the current frame.                  |
| `onProgress`  |             | Called after each tile with a number from 0 to 1.                |
| `signal`      |             | An `AbortSignal` to stop the capture.                            |

## Video frames

```js
for await (const frame of hires.frames(canvas, { fps: 60, frames: 300, scale: 2 })) {
    await encoder.add(frame.blob, frame.time);
}
```

## Limits

Detail that the app bakes at screen size can't be recovered: simulations on a fixed grid, effects that feed on their previous frame, off-screen buffers sized to the screen, and photos or textures. In those cases the capture still works, and `warnings` says which parts may not be sharper. [More on limits](https://beniamindan.github.io/canvas-hires/guide/limits).

## Develop

```sh
npm install
npm start              # examples at http://localhost:3000/examples/
npm test               # unit tests
npm run test:browser   # examples in headless Chromium
npm run docs:dev       # documentation site
```

## Release

Bump `version` in `package.json`, merge, then publish a GitHub release tagged `v` plus that version. The publish workflow puts it on npm.

## License

[MIT](LICENSE)
