/**
 * One frame, captured at any size: the canvas is drawn again tile by tile at
 * the same frozen instant, and each band of rows is handed to a sink.
 */

import { capturing } from "./canvas-size.js";
import { downsample } from "./downsample.js";
import { pngSink } from "./sinks/png.js";

/**
 * Where captured rows go. `start` gets the final size, `write` gets RGBA rows
 * top to bottom (straight alpha; the buffer is reused once `write` returns),
 * and whatever `finish` returns is added to the capture's result.
 *
 * @template T
 * @typedef {object} Sink
 * @property {(size: { width: number, height: number }) => void | Promise<void>} start
 * @property {(rows: Uint8ClampedArray, count: number) => void | Promise<void>} write
 * @property {() => T | Promise<T>} finish
 */

/**
 * @typedef {object} CaptureOptions
 * @property {number} [scale] Times bigger than the canvas. Default 4.
 * @property {number} [supersample] Extra samples per side for each output pixel, for smoother edges. Default 2.
 * @property {number} [tileSize] Largest tile drawn at once, in pixels. Default 2048.
 * @property {Sink<any>} [sink] Where the picture goes. Default `pngSink()`.
 * @property {() => void} [redraw] Draws the current frame. Default: run the app's animation frame callbacks again.
 * @property {(progress: number) => void} [onProgress] Called after each tile, from 0 to 1.
 * @property {AbortSignal} [signal] Stops the capture.
 */

/**
 * @typedef {object} CaptureInfo
 * @property {number} width
 * @property {number} height
 * @property {string[]} warnings Why parts of the picture may not be sharper than the screen.
 */

const BAND_BYTES = 64 << 20;
const NO_REDRAW = "The app didn't redraw, so the picture is the screen image enlarged.";

export function createCapture({ win, clock, size, context2d, contextWebgl }) {
    let busy = false;

    /**
     * @param {HTMLCanvasElement} canvas
     * @param {CaptureOptions} [options]
     */
    return async function capture(canvas, options = {}) {
        const found = size.contextOf(canvas);
        if (!found) throw new Error("This canvas has no 2D or WebGL context to capture.");
        if (busy) throw new Error("Another capture is still running.");
        busy = true;

        const { kind, context } = found;
        const webgl = kind !== "2d";
        const scale = Math.max(1, Math.floor(options.scale ?? 4));
        const supersample = Math.max(1, Math.floor(options.supersample ?? 2));
        const sink = options.sink ?? pngSink();
        const factor = scale * supersample;
        const [width, height] = size.realSize(canvas);
        const fullWidth = width * factor;
        const fullHeight = height * factor;

        let tileSize = Math.max(supersample, Math.floor(options.tileSize ?? 2048));
        if (webgl) tileSize = Math.min(tileSize, contextWebgl.largestTile(context));
        const tileWidth = Math.min(tileSize, fullWidth);
        let tileHeight = Math.min(tileSize, fullHeight, Math.floor(BAND_BYTES / (fullWidth * 4)));
        tileHeight = Math.max(supersample, tileHeight - (tileHeight % supersample));

        const wasPaused = clock.paused;
        clock.pause();

        // Keep the canvas the same size on the page while its buffer is one tile.
        const style = [canvas.style.width, canvas.style.height];
        const computed = win.getComputedStyle(canvas);
        canvas.style.width = computed.width;
        canvas.style.height = computed.height;

        const screen = new OffscreenCanvas(width, height);
        if (webgl) {
            options.redraw ? options.redraw() : clock.redraw();
            contextWebgl.begin(context);
        }
        screen.getContext("2d").drawImage(canvas, 0, 0);
        const appState = webgl ? null : context2d.saveState(context);

        const state = {
            scale: factor,
            width,
            height,
            x: 0,
            y: 0,
            tileWidth,
            tileHeight,
            draws: 0,
            warnings: new Set(),
        };
        capturing.set(canvas, state);
        size.setRealSize(canvas, tileWidth, tileHeight);
        if (webgl) contextWebgl.refresh(context);
        else context2d.restoreState(context, appState);

        const scratch = new OffscreenCanvas(tileWidth, tileHeight).getContext("2d", { willReadFrequently: true });
        const band = new Uint8ClampedArray(fullWidth * tileHeight * 4);
        const out =
            supersample > 1 ? new Uint8ClampedArray((fullWidth / supersample) * (tileHeight / supersample) * 4) : band;
        const tiles = Math.ceil(fullWidth / tileWidth) * Math.ceil(fullHeight / tileHeight);
        let done = 0;

        const drawTile = () => {
            state.draws = 0;
            if (options.redraw) return options.redraw();
            clock.redraw();
            if (state.draws) return;
            // Many apps only draw when the window changes size.
            win.dispatchEvent(new Event("resize"));
            if (!state.draws) clock.redraw();
        };

        try {
            await sink.start({ width: width * scale, height: height * scale });
            for (let y = 0; y < fullHeight; y += tileHeight) {
                const rows = Math.min(tileHeight, fullHeight - y);
                for (let x = 0; x < fullWidth; x += tileWidth) {
                    options.signal?.throwIfAborted();
                    const columns = Math.min(tileWidth, fullWidth - x);
                    if (webgl) {
                        state.x = x;
                        state.y = y;
                        contextWebgl.refresh(context);
                    } else {
                        context2d.moveTo(context, state, x, y);
                        context2d.clear(context, state);
                    }
                    drawTile();

                    scratch.clearRect(0, 0, tileWidth, tileHeight);
                    if (state.draws) {
                        scratch.drawImage(canvas, 0, 0);
                    } else {
                        state.warnings.add(NO_REDRAW);
                        scratch.imageSmoothingQuality = "high";
                        scratch.drawImage(screen, -x, -y, fullWidth, fullHeight);
                    }
                    const pixels = scratch.getImageData(0, 0, columns, rows).data;
                    for (let row = 0; row < rows; row++) {
                        band.set(
                            pixels.subarray(row * columns * 4, (row + 1) * columns * 4),
                            (row * fullWidth + x) * 4,
                        );
                    }

                    options.onProgress?.(++done / tiles);
                    await new Promise((resolve) => setTimeout(resolve));
                }
                if (supersample > 1) downsample(band, fullWidth, rows, supersample, out);
                await sink.write(out, rows / supersample);
            }
            if (state.width !== width || state.height !== height) {
                state.warnings.add("The app resized the canvas during the capture.");
            }
            const result = await sink.finish();
            return { ...result, width: width * scale, height: height * scale, warnings: [...state.warnings] };
        } finally {
            capturing.delete(canvas);
            size.setRealSize(canvas, state.width, state.height);
            if (webgl) {
                contextWebgl.refresh(context);
                options.redraw ? options.redraw() : clock.redraw();
            } else {
                context.drawImage(screen, 0, 0);
                context2d.restoreState(context, appState);
            }
            [canvas.style.width, canvas.style.height] = style;
            if (!wasPaused) clock.resume();
            busy = false;
        }
    };
}
