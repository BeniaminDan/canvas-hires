import assert from "node:assert/strict";
import test from "node:test";
import { createClock } from "../../src/clock.js";

function fakeWindow() {
    return {
        Date,
        performance: { now: () => performance.now() },
        requestAnimationFrame: (callback) => setTimeout(() => callback(performance.now()), 16),
        setTimeout,
        setInterval,
        clearTimeout,
        clearInterval,
    };
}

test("Date still works with and without new", () => {
    const win = fakeWindow();
    const clock = createClock(win);
    clock.pause();

    assert.equal(typeof win.Date(), "string");
    assert.equal(win.Date(), new win.Date().toString());
    assert.equal(new win.Date(2020, 0, 1).getFullYear(), 2020);
    assert.ok(new win.Date() instanceof Date);
    assert.equal(win.Date.UTC(2020, 0, 1), Date.UTC(2020, 0, 1));
    assert.equal(win.Date.parse("2020-01-01T00:00:00Z"), 1577836800000);

    class Later extends win.Date {}
    assert.ok(new Later() instanceof Later);
});

test("Date stands still while the clock is paused", () => {
    const win = fakeWindow();
    const clock = createClock(win);
    clock.pause();
    const before = win.Date.now();
    clock.step(1000);
    assert.equal(win.Date.now() - before, 1000);
    assert.equal(new win.Date().getTime(), win.Date.now());
});
