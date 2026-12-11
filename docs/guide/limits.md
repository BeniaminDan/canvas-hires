# Limits

canvas-hires can draw again anything the app builds from shapes, text or maths. It can't invent detail the app never had. A capture always returns a picture; when parts of it may not be sharper than the screen, `warnings` says why.

| Content                                                                           | What you get                                                                                           |
| --------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| Paths, text, gradients, 3D geometry, shader maths                                 | Full detail at any size.                                                                               |
| Other 2D canvases drawn in (layers)                                               | Enlarged too, up to about 64 million pixels each. Bigger ones are a little softer, with a warning.     |
| Photos, videos and textures                                                       | Their own resolution, smoothly scaled.                                                                 |
| WebGL canvases drawn into a 2D canvas                                             | Their own resolution, with a warning.                                                                  |
| Simulations on a fixed grid (fluids, cellular automata)                           | The grid at its own resolution. A bigger grid would be a different simulation.                         |
| Effects that feed on their previous frame (trails, feedback)                      | The current frame only, without its history.                                                           |
| WebGL passes into off-screen buffers sized to the screen (bloom, post-processing) | Those passes at screen sharpness.                                                                      |
| Apps that read pixels back (`getImageData`, `readPixels`)                         | Usually fine, with a warning.                                                                          |
| Apps that don't redraw when asked                                                 | The screen image, enlarged, with a warning.                                                            |
| WebGL lines                                                                       | One pixel wide whatever the size, so thinner in big exports. Point sizes set in the shader are scaled. |

## Good to know

- **Install first.** Shaders compiled before `install()` aren't rewritten. They still capture, but only up to the GPU's largest viewport.
- **Workers.** A canvas handed to a worker with `transferControlToOffscreen()` can't be captured.
- **Timers.** `setTimeout` and `setInterval` wait during a capture, but `frames()` doesn't move them forward. Animate with `requestAnimationFrame` for exact video frames.
- **Only the canvas.** HTML laid over the canvas isn't part of the picture.
