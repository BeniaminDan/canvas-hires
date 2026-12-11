# API

```js
import { install, pngSink, pixelsSink } from "canvas-hires";
```

## `install(window?)`

Prepares the page so its canvases can be drawn again at any size, and returns the `hires` instance. Call it before the app creates canvases and compiles shaders. Calling it again returns the same instance.

`canvas-hires/auto` calls it on import and exports the instance as `hires`.

## `hires.capture(canvas?, options?)`

Captures one frame. Without a canvas, takes the biggest one on the page.

| Option        | Type                         | Default                |                                                                       |
| ------------- | ---------------------------- | ---------------------- | --------------------------------------------------------------------- |
| `scale`       | `number`                     | `4`                    | Times bigger than the canvas.                                         |
| `supersample` | `number`                     | `2`                    | Samples per side for each output pixel. `1` turns it off.             |
| `tileSize`    | `number`                     | `2048`                 | Largest tile drawn at once, in pixels. Capped at what the GPU allows. |
| `sink`        | `Sink`                       | `pngSink()`            | Where the picture goes.                                               |
| `redraw`      | `() => void`                 | replay frame callbacks | Draws the current frame.                                              |
| `onProgress`  | `(progress: number) => void` |                        | Called after each tile, from 0 to 1.                                  |
| `signal`      | `AbortSignal`                |                        | Stops the capture and rejects with the signal's reason.               |

Resolves to the sink's result plus:

| Field      | Type       |                                                                                         |
| ---------- | ---------- | --------------------------------------------------------------------------------------- |
| `width`    | `number`   | Canvas width × `scale`.                                                                 |
| `height`   | `number`   | Canvas height × `scale`.                                                                |
| `warnings` | `string[]` | Why parts of the picture may not be sharper than the screen. Empty when everything was. |

Only one capture runs at a time. Starting another meanwhile rejects.

## `hires.frames(canvas?, options)`

An async generator of frames at exact time steps. Takes every `capture` option, plus:

| Option   | Type     | Default  |                                  |
| -------- | -------- | -------- | -------------------------------- |
| `frames` | `number` | required | How many frames.                 |
| `fps`    | `number` | `60`     | Frames per second of the result. |

Each frame is a capture result plus `index` and `time` (milliseconds since the first frame). The first frame is the current instant. The clock is paused during the run and restored afterwards.

## `hires.clock`

| Member      |                                                                                            |
| ----------- | ------------------------------------------------------------------------------------------ |
| `now()`     | The page's current time in milliseconds, as `performance.now()` returns it.                |
| `paused`    | Whether time is standing still.                                                            |
| `pause()`   | Stops time. Frame callbacks stop running.                                                  |
| `resume()`  | Starts time again from where it stopped.                                                   |
| `step(ms)`  | Moves a paused clock forward and runs one frame.                                           |
| `redraw()`  | Runs the frame callbacks again at the current instant. Returns `false` if there were none. |
| `sleep(ms)` | Waits in real time, even while the clock is paused.                                        |

While the clock is paused, `setTimeout` and `setInterval` callbacks that come due wait until it resumes or steps.

## `hires.findCanvas()`

The biggest canvas on the page that has a 2D or WebGL context, or `null`.

## Sinks

A sink decides where the picture goes.

### `pngSink()`

Streams the picture into a PNG. Result: `{ blob }`. The default.

### `pixelsSink()`

Keeps the whole picture in memory. Result: `{ pixels }`, an `ImageData`. Best for small sizes or for passing frames to an encoder.

### Your own

```ts
interface Sink<T> {
    start(size: { width: number; height: number }): void | Promise<void>;
    write(rows: Uint8ClampedArray, count: number): void | Promise<void>;
    finish(): T | Promise<T>;
}
```

`write` receives `count` rows of RGBA bytes with straight alpha, top to bottom. The buffer is reused once `write` returns. Whatever `finish` returns is spread into the capture's result.
