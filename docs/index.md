---
layout: home

hero:
    name: canvas-hires
    text: Export any canvas at any size
    tagline: Canvas 2D, WebGL, three.js and shader art, drawn again at full size from the app's own calls. Not upscaled.
    image: true
    actions:
        - theme: brand
          text: Get started
          link: /guide/getting-started
        - theme: alt
          text: Try the examples
          link: /examples
        - theme: alt
          text: GitHub
          link: https://github.com/BeniaminDan/canvas-hires

features:
    - title: Any canvas
      details: Canvas 2D and WebGL, from plain drawing code to three.js and fragment shaders. It needs no knowledge of the engine or the camera.
    - title: Any size
      details: The frame is drawn in tiles and streamed to PNG in bands. It fits neither in memory nor in one GPU buffer, and doesn't have to.
    - title: Frozen time
      details: Every tile shows the same instant. Step time by exact amounts to render video frames that never drop.
    - title: Your UI
      details: No buttons, no panels, no dependencies. One small API, with progress, cancelling and pluggable outputs.
---

<div class="compare">
    <img src="/compare.png" alt="A three.js scene: the screen zoomed in on the left, the export on the right" />
</div>

<style>
.compare { max-width: 1152px; margin: 48px auto 0; padding: 0 24px; }
.compare img { width: 100%; border-radius: 12px; }
</style>
