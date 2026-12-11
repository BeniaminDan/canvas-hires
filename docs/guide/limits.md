# Limits

canvas-hires can draw again anything the app builds from shapes, text or maths. It can't invent detail the app never had. A capture always returns a picture. When parts of it may not be sharper than the screen, `warnings` says why.

| Content                                                                           | What you get                                                                                                   |
| --------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| Paths, text, gradients, 3D geometry, shader maths                                 | Full detail at any size.                                                                                       |
| Photos, videos and textures                                                       | Their own resolution, smoothly scaled.                                                                         |
| Other canvases drawn into this one (layers, sprites)                              | Their own resolution. Warning: _Some layers come from other canvases_.                                         |
| Simulations on a fixed grid (fluids, particles on a grid, cellular automata)      | The grid at its own resolution. A bigger grid would be a different simulation.                                 |
| Effects that feed on their previous frame (trails, feedback)                      | The current frame only, without the history.                                                                   |
| WebGL passes into off-screen buffers sized to the screen (bloom, post-processing) | Those passes at screen sharpness.                                                                              |
| Apps that read pixels back (`getImageData`, `readPixels`)                         | Usually fine. Warning: _The app reads pixels back_.                                                            |
| Apps that don't redraw when asked                                                 | The screen image, enlarged. Warning: _The app didn't redraw_.                                                  |
| WebGL lines and points                                                            | Their pixel width stays the same, so they look thinner at big sizes. Point sizes set in the shader are scaled. |

## Other things to know

- **Install first.** Shaders compiled before `install()` aren't rewritten. They still capture, but only up to the GPU's largest viewport.
- **Workers.** A canvas handed to a worker with `transferControlToOffscreen()` can't be captured.
- **Timers.** `setTimeout` and `setInterval` aren't frozen. Apps that animate with them may move between tiles.
- **CSS and DOM.** Only canvas pixels are captured, not HTML on top.
