/**
 * While a canvas is captured, the app keeps seeing the size it set, but the
 * real drawing buffer is one tile of the big picture.
 */

/** Canvas being captured -> its capture state. */
export const capturing = new WeakMap();

/** Canvas -> the context the app drew with. */
export const contexts = new WeakMap();

const KINDS = { "2d": "2d", webgl: "webgl", "experimental-webgl": "webgl", webgl2: "webgl2" };

/**
 * @param {Window & typeof globalThis} win
 * @param {(canvas: HTMLCanvasElement, capture: any) => void} onAppResize
 */
export function patchCanvasSize(win, onAppResize) {
    const proto = win.HTMLCanvasElement.prototype;
    const width = Object.getOwnPropertyDescriptor(proto, "width");
    const height = Object.getOwnPropertyDescriptor(proto, "height");

    for (const [name, real, key] of [
        ["width", width, "width"],
        ["height", height, "height"],
    ]) {
        Object.defineProperty(proto, name, {
            configurable: true,
            enumerable: true,
            get() {
                const capture = capturing.get(this);
                return capture ? capture[key] : real.get.call(this);
            },
            set(value) {
                const capture = capturing.get(this);
                if (!capture) return real.set.call(this, value);
                capture[key] = Math.max(0, Math.floor(Number(value)) || 0);
                onAppResize(this, capture);
            },
        });
    }

    const getContext = proto.getContext;
    proto.getContext = function (type, ...rest) {
        const context = getContext.call(this, type, ...rest);
        if (context && KINDS[type] && !contexts.has(this)) contexts.set(this, { kind: KINDS[type], context });
        return context;
    };

    return {
        /** Sets the real buffer size, which also clears it, as any resize does. */
        setRealSize(canvas, w, h) {
            width.set.call(canvas, w);
            height.set.call(canvas, h);
        },
        realSize(canvas) {
            return [width.get.call(canvas), height.get.call(canvas)];
        },
        /** Finds the context of a canvas made before install(). */
        contextOf(canvas) {
            if (!contexts.has(canvas)) {
                for (const type of ["2d", "webgl2", "webgl"]) {
                    if (proto.getContext.call(canvas, type)) break;
                }
            }
            return contexts.get(canvas);
        },
    };
}
