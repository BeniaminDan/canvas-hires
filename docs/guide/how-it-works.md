# How it works

A capture draws the same frame many times, one tile of the big picture at a time, and joins the tiles into a PNG as it goes. Here's each part.

## Time stands still

`install()` replaces `requestAnimationFrame`, `performance.now()` and `Date` with a clock that can be paused. During a capture the app's frame callbacks run again and again at the same instant, so every tile shows the same moment. Timers that come due meanwhile wait until the capture ends.

## The app keeps its own size

While a canvas is captured, its real drawing buffer is one tile. `canvas.width`, `canvas.height` and `drawingBufferWidth` still report the size the app set, so the app's layout code doesn't notice. On the page, the canvas shows a still picture of the frame until the capture is done.

## Canvas 2D

Every transform the app sets is multiplied by "scale up, then move to this tile". The browser then draws the app's paths, text and gradients at the bigger size, straight from the app's own calls. Two things don't follow transforms and are handled by hand: shadows, whose blur and offset are scaled, and `putImageData`, which is drawn as an image.

### Layers

Many apps draw parts of a scene on other canvases and stack them: a background painted once, a glow layer, a sprite sheet. Before the tiles, canvas-hires draws one frame to see which canvases the app draws in, and enlarges each of those whole. Layers the app only paints on resize get a `resize` event, which is usually when apps paint them again. Layers inside layers work too.

## WebGL

Every vertex shader ends by writing `gl_Position` in clip space, whatever engine or camera produced it. canvas-hires rewrites shaders as the app compiles them and adds one step after that: scale and move the position so the current tile fills the screen. The viewport is cut to the tile. That works the same for flat drawings, 3D scenes and full-screen shaders, at sizes far past the GPU's largest viewport.

Fragment shaders that read `gl_FragCoord` get it mapped back to the app's own pixel coordinates, now with sub-pixel steps, so shader art keeps its look and gains detail.

## Supersampling

With `supersample: 2`, each output pixel is drawn as 2 × 2 samples and averaged. Colours are weighted by alpha, so transparent edges don't darken.

## Streamed PNG

Tiles are gathered into bands of rows. Each band is filtered, compressed with the browser's own `CompressionStream` and handed on, so the full picture never sits in memory. Where it goes is up to the [sink](../api#sinks).

## When the app doesn't redraw

If running the frame callbacks draws nothing, canvas-hires sends a `resize` event, which makes many apps draw. If the app still doesn't draw, the tile comes from the screen image, enlarged, and the capture says so in `warnings`. Pass your own [`redraw`](./recipes#apps-that-draw-on-demand) to avoid that.
