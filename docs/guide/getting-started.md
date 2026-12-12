# Getting started

## Install

```sh
npm install canvas-hires
```

Or straight from GitHub, the latest release or a tagged one:

```sh
npm install github:BeniaminDan/canvas-hires#semver:^0.1
npm install github:BeniaminDan/canvas-hires#v0.1.1
```

It's plain JavaScript modules with no dependencies, so you can also copy `src/` into your project and import it from there.

## Install before the app draws

canvas-hires hooks into the browser's canvas and WebGL functions. It has to do that **before your app creates its canvas and compiles its shaders**, so call `install()` first:

```js
import { install } from "canvas-hires";

const hires = install();

startMyApp(); // creates the canvas, starts the animation loop
```

ES modules run their imports first. If one of your imports creates a canvas as soon as it loads, import the auto entry at the very top of your entry file instead:

```js
import { hires } from "canvas-hires/auto";
import "./my-app.js";
```

`install()` only ever installs once. Calling it again gives back the same instance.

## Capture

```js
const shot = await hires.capture(canvas, { scale: 8 });

shot.blob; // the PNG
shot.width; // canvas width × 8
shot.height;
shot.warnings; // [] when everything was drawn at full size
```

Leave out the canvas to take the biggest one on the page.

## Save it

The library has no UI. Saving is up to you, for example:

```js
const link = document.createElement("a");
link.href = URL.createObjectURL(shot.blob);
link.download = `poster-${shot.width}x${shot.height}.png`;
link.click();
```

## Show progress, let people cancel

```js
const stop = new AbortController();
cancelButton.onclick = () => stop.abort();

await hires.capture(canvas, {
    scale: 16,
    signal: stop.signal,
    onProgress: (progress) => (bar.value = progress),
});
```

## Next

- [How it works](./how-it-works): what happens during a capture.
- [Recipes](./recipes): video, custom outputs, apps that only draw on demand.
- [Limits](./limits): what can't get sharper, and how you'll know.
