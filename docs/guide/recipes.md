# Recipes

## An export button

```js
import { install } from "canvas-hires";

const hires = install();

button.addEventListener("click", async () => {
    button.disabled = true;
    try {
        const { blob, width, height } = await hires.capture(canvas, {
            scale: 8,
            onProgress: (progress) => (button.textContent = `${Math.round(progress * 100)}%`),
        });
        const link = document.createElement("a");
        link.href = URL.createObjectURL(blob);
        link.download = `export-${width}x${height}.png`;
        link.click();
    } finally {
        button.disabled = false;
        button.textContent = "Export";
    }
});
```

## Freeze a frame, then capture it

Pause the clock to hold the picture still while someone picks a size. The capture uses the paused instant, and the clock stays paused afterwards.

```js
hires.clock.pause();
const { blob } = await hires.capture(canvas, { scale: 4 });
hires.clock.resume();
```

## Apps that draw on demand

Some apps only draw when something changes. Hand the capture your own draw function:

```js
await hires.capture(renderer.domElement, {
    scale: 8,
    redraw: () => renderer.render(scene, camera),
});
```

## Video

`frames()` moves time by exact steps and captures each frame, so no frame is ever dropped, however slow the capture. Hand the frames to any encoder. With [Mediabunny](https://mediabunny.dev):

```js
import { BufferTarget, Mp4OutputFormat, Output, QUALITY_HIGH, VideoSample, VideoSampleSource } from "mediabunny";
import { pixelsSink } from "canvas-hires";

const fps = 60;
const output = new Output({ format: new Mp4OutputFormat(), target: new BufferTarget() });
const video = new VideoSampleSource({ codec: "avc", quality: QUALITY_HIGH });
output.addVideoTrack(video, { frameRate: fps });
await output.start();

for await (const frame of hires.frames(canvas, { fps, frames: fps * 10, scale: 2, sink: pixelsSink() })) {
    const bitmap = await createImageBitmap(frame.pixels);
    const sample = new VideoSample(bitmap, { timestamp: frame.time / 1000, duration: 1 / fps });
    await video.add(sample);
    sample.close();
    bitmap.close();
}

await output.finalize();
const mp4 = new Blob([output.target.buffer], { type: "video/mp4" });
```

Video codecs have size limits of their own (H.264 tops out around 4K), so keep video scales modest.

## Your own output

A sink receives the picture as rows, top to bottom. This one writes a PNG straight to disk with the File System Access API, so even huge pictures never sit in memory:

```js
import { pngSink } from "canvas-hires";

function fileSink(fileHandle) {
    const png = pngSink();
    return {
        start: (size) => png.start(size),
        write: (rows, count) => png.write(rows, count),
        async finish() {
            const { blob } = await png.finish();
            const file = await fileHandle.createWritable();
            await blob.stream().pipeTo(file);
            return { file: fileHandle };
        },
    };
}

const handle = await showSaveFilePicker({ suggestedName: "poster.png" });
await hires.capture(canvas, { scale: 32, sink: fileSink(handle) });
```

`rows` holds RGBA bytes with straight alpha, and it's reused once `write` returns, so copy it if you keep it.

## Print sizes

For print, work back from the paper. An A2 poster at 300 dpi is 7016 × 4961 pixels:

```js
const scale = Math.ceil(7016 / canvas.clientWidth);
await hires.capture(canvas, { scale: Math.ceil(scale / devicePixelRatio) });
```

`scale` multiplies the canvas's own pixel size, which already includes `devicePixelRatio` when the app sizes its canvas for sharp screens.
