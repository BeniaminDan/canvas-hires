/**
 * Canvas 2D: while capturing, every transform the app sets is multiplied by
 * "scale up, then move to the current tile". The browser then draws shapes,
 * text and gradients at full size, straight from the app's own calls.
 */

import { capturing } from "./canvas-size.js";

const STATE = [
    "fillStyle",
    "strokeStyle",
    "lineWidth",
    "lineCap",
    "lineJoin",
    "miterLimit",
    "lineDashOffset",
    "font",
    "textAlign",
    "textBaseline",
    "direction",
    "letterSpacing",
    "wordSpacing",
    "fontKerning",
    "fontStretch",
    "fontVariantCaps",
    "textRendering",
    "globalAlpha",
    "globalCompositeOperation",
    "imageSmoothingEnabled",
    "imageSmoothingQuality",
    "shadowBlur",
    "shadowColor",
    "shadowOffsetX",
    "shadowOffsetY",
    "filter",
];

const DRAWS = ["fill", "stroke", "fillRect", "strokeRect", "clearRect", "fillText", "strokeText", "drawImage"];

const captureOf = (ctx) => capturing.get(ctx.canvas);

const toReal = ({ scale, x, y }, [a, b, c, d, e, f]) => [
    a * scale,
    b * scale,
    c * scale,
    d * scale,
    e * scale - x,
    f * scale - y,
];

const toApp = ({ scale, x, y }, m) =>
    new DOMMatrix([m.a / scale, m.b / scale, m.c / scale, m.d / scale, (m.e + x) / scale, (m.f + y) / scale]);

function matrixFrom(args) {
    if (args.length >= 6) return args.slice(0, 6).map(Number);
    const m = DOMMatrix.fromMatrix(args[0] ?? {});
    return [m.a, m.b, m.c, m.d, m.e, m.f];
}

const isCanvas = (source) =>
    (typeof HTMLCanvasElement !== "undefined" && source instanceof HTMLCanvasElement) ||
    (typeof OffscreenCanvas !== "undefined" && source instanceof OffscreenCanvas);

/** @param {Window & typeof globalThis} win */
export function patchContext2d(win) {
    const proto = win.CanvasRenderingContext2D.prototype;
    const real = {
        setTransform: proto.setTransform,
        getTransform: proto.getTransform,
        reset: proto.reset,
        putImageData: proto.putImageData,
        getImageData: proto.getImageData,
        drawImage: proto.drawImage,
        clearRect: proto.clearRect,
    };
    const identity = [1, 0, 0, 1, 0, 0];

    proto.setTransform = function (...args) {
        const capture = captureOf(this);
        if (!capture) return real.setTransform.apply(this, args);
        const m = matrixFrom(args);
        if (m.every(Number.isFinite)) real.setTransform.apply(this, toReal(capture, m));
    };

    proto.resetTransform = function () {
        this.setTransform(...identity);
    };

    proto.getTransform = function () {
        const capture = captureOf(this);
        const m = real.getTransform.call(this);
        return capture ? toApp(capture, m) : m;
    };

    if (real.reset) {
        proto.reset = function () {
            real.reset.call(this);
            if (captureOf(this)) this.resetTransform();
        };
    }

    // putImageData ignores the transform, so it is drawn as an image instead.
    proto.putImageData = function (image, dx, dy, ...dirty) {
        const capture = captureOf(this);
        if (!capture) return real.putImageData.call(this, image, dx, dy, ...dirty);
        capture.draws++;
        const copy = new OffscreenCanvas(image.width, image.height);
        copy.getContext("2d").putImageData(image, 0, 0, ...dirty);
        this.save();
        this.setTransform(...identity);
        this.globalAlpha = 1;
        this.globalCompositeOperation = "source-over";
        this.filter = "none";
        this.shadowColor = "transparent";
        real.drawImage.call(this, copy, dx, dy);
        this.restore();
    };

    proto.getImageData = function (...args) {
        captureOf(this)?.warnings.add("The app reads pixels back from the canvas, so some parts may differ.");
        return real.getImageData.apply(this, args);
    };

    // Shadows ignore the transform, so they are scaled by hand.
    for (const name of ["shadowBlur", "shadowOffsetX", "shadowOffsetY"]) {
        const property = Object.getOwnPropertyDescriptor(proto, name);
        Object.defineProperty(proto, name, {
            configurable: true,
            enumerable: true,
            get() {
                const capture = captureOf(this);
                const value = property.get.call(this);
                return capture ? value / capture.scale : value;
            },
            set(value) {
                const capture = captureOf(this);
                property.set.call(this, capture ? Number(value) * capture.scale : value);
            },
        });
    }

    for (const name of DRAWS) {
        const draw = proto[name];
        proto[name] = function (...args) {
            const capture = captureOf(this);
            if (capture) {
                capture.draws++;
                if (name === "drawImage" && isCanvas(args[0])) {
                    capture.warnings.add("Some layers come from other canvases and keep their own sharpness.");
                }
            }
            return draw.apply(this, args);
        };
    }

    return {
        /** Everything a resize would reset, as the app sees it. */
        saveState(ctx) {
            const state = { transform: ctx.getTransform(), lineDash: ctx.getLineDash() };
            for (const name of STATE) if (name in ctx) state[name] = ctx[name];
            return state;
        },
        restoreState(ctx, state) {
            for (const name of STATE) if (name in state) ctx[name] = state[name];
            ctx.setLineDash(state.lineDash);
            ctx.setTransform(state.transform);
        },
        /** Moves to another tile and keeps the app's current transform. */
        moveTo(ctx, capture, x, y) {
            const transform = ctx.getTransform();
            capture.x = x;
            capture.y = y;
            ctx.setTransform(transform);
        },
        clear(ctx, capture) {
            const transform = ctx.getTransform();
            real.setTransform.call(ctx, ...identity);
            real.clearRect.call(ctx, 0, 0, capture.tileWidth, capture.tileHeight);
            ctx.setTransform(transform);
        },
    };
}
