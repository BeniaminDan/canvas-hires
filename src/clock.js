/**
 * The page's clock, replaced so time can stand still. While paused, the same
 * instant can be drawn again and again, or moved forward by exact steps.
 *
 * @typedef {object} Clock
 * @property {() => number} now Current time in milliseconds, like `performance.now()`.
 * @property {boolean} paused
 * @property {() => void} pause
 * @property {() => void} resume
 * @property {(ms: number) => void} step Moves a paused clock forward and draws one frame.
 * @property {() => boolean} redraw Runs the waiting frame callbacks again at the current instant.
 */

/**
 * @param {Window & typeof globalThis} win
 * @returns {Clock}
 */
export function createClock(win) {
    const realFrame = win.requestAnimationFrame.bind(win);
    const realNow = win.performance.now.bind(win.performance);
    const RealDate = win.Date;
    const epoch = RealDate.now() - realNow();

    let paused = false;
    let frozenAt = 0;
    let offset = 0;
    let callbacks = new Map();
    let lastFrame = new Map();
    let nextId = 1;
    let looping = false;

    const now = () => (paused ? frozenAt : realNow() - offset);

    function runFrame(time) {
        const due = callbacks;
        callbacks = new Map();
        lastFrame = due;
        for (const callback of due.values()) {
            try {
                callback(time);
            } catch (error) {
                win.reportError?.(error) ?? console.error(error);
            }
        }
    }

    function loop() {
        if (looping || paused) return;
        looping = true;
        realFrame(() => {
            looping = false;
            if (paused) return;
            runFrame(now());
            if (callbacks.size) loop();
        });
    }

    win.requestAnimationFrame = (callback) => {
        const id = nextId++;
        callbacks.set(id, callback);
        loop();
        return id;
    };
    win.cancelAnimationFrame = (id) => callbacks.delete(id);
    win.performance.now = now;

    win.Date = class extends RealDate {
        constructor(...args) {
            if (args.length) super(...args);
            else super(epoch + now());
        }

        static now() {
            return Math.floor(epoch + now());
        }
    };

    return {
        now,
        get paused() {
            return paused;
        },
        pause() {
            if (paused) return;
            frozenAt = now();
            paused = true;
        },
        resume() {
            if (!paused) return;
            offset = realNow() - frozenAt;
            paused = false;
            loop();
        },
        step(ms) {
            if (!paused) throw new Error("Pause the clock before stepping it.");
            frozenAt += ms;
            runFrame(frozenAt);
        },
        redraw() {
            // Callbacks that already ran this instant are run again, so the frame can be redrawn
            // even when the app schedules its next frame only at the end of the current one.
            const due = callbacks.size ? callbacks : lastFrame;
            if (!due.size) return false;
            callbacks = due;
            runFrame(now());
            return true;
        },
    };
}
