<script setup>
// The same spot of a canvas twice: enlarged from the screen on the left,
// exported by canvas-hires on the right. Drag to look around, drag the line to compare.
import { onBeforeUnmount, onMounted, ref, watch } from "vue";

const props = defineProps({
    screen: { type: [String, Object], required: true },
    full: { type: [String, Object], required: true },
    labels: { type: Array, default: () => ["Screenshot, enlarged", "canvas-hires"] },
});

const canvas = ref();
const split = ref(0.5);
let images = null;
let centre = { x: 0.5, y: 0.5 };
let drag = null;
let observer;

async function load(source) {
    if (typeof source !== "string") return source;
    const image = new Image();
    image.src = source;
    await image.decode();
    return image;
}

async function prepare() {
    images = await Promise.all([load(props.screen), load(props.full)]);
    centre = { x: 0.5, y: 0.5 };
    draw();
}

// What part of the full picture is in view, in its own pixels.
function view(width, height) {
    const [, full] = images;
    const zoom = Math.max(1, width / full.width, height / full.height);
    const w = width / zoom;
    const h = height / zoom;
    const x = Math.min(Math.max(centre.x * full.width - w / 2, 0), full.width - w);
    const y = Math.min(Math.max(centre.y * full.height - h / 2, 0), full.height - h);
    return { x, y, w, h };
}

function draw() {
    const el = canvas.value;
    if (!el || !images) return;
    const [screen, full] = images;
    const width = Math.round(el.clientWidth * devicePixelRatio);
    const height = Math.round(el.clientHeight * devicePixelRatio);
    el.width = width;
    el.height = height;
    const ctx = el.getContext("2d");
    const ratio = full.width / screen.width;
    const v = view(width, height);
    const cut = Math.round(width * split.value);

    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, cut, height);
    ctx.clip();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(screen, v.x / ratio, v.y / ratio, v.w / ratio, v.h / ratio, 0, 0, width, height);
    ctx.restore();

    ctx.save();
    ctx.beginPath();
    ctx.rect(cut, 0, width - cut, height);
    ctx.clip();
    ctx.drawImage(full, v.x, v.y, v.w, v.h, 0, 0, width, height);
    ctx.restore();
}

function onDown(event) {
    const box = canvas.value.getBoundingClientRect();
    const nearLine = Math.abs(event.clientX - box.left - split.value * box.width) < 18;
    drag = { line: nearLine, x: event.clientX, y: event.clientY, centre: { ...centre } };
    canvas.value.setPointerCapture(event.pointerId);
}

function onMove(event) {
    if (!drag) return;
    const box = canvas.value.getBoundingClientRect();
    if (drag.line) {
        split.value = Math.min(Math.max((event.clientX - box.left) / box.width, 0), 1);
    } else {
        const [, full] = images;
        const v = view(box.width * devicePixelRatio, box.height * devicePixelRatio);
        const perPixel = v.w / full.width / box.width;
        centre = {
            x: Math.min(Math.max(drag.centre.x - (event.clientX - drag.x) * perPixel, 0), 1),
            y: Math.min(
                Math.max(drag.centre.y - (event.clientY - drag.y) * perPixel * (full.width / full.height), 0),
                1,
            ),
        };
    }
    draw();
}

function onKey(event) {
    const step = event.shiftKey ? 0.1 : 0.02;
    if (event.key === "ArrowLeft") split.value = Math.max(0, split.value - step);
    else if (event.key === "ArrowRight") split.value = Math.min(1, split.value + step);
    else return;
    event.preventDefault();
}

watch(split, draw);
watch(() => [props.screen, props.full], prepare);
onMounted(() => {
    prepare();
    observer = new ResizeObserver(draw);
    observer.observe(canvas.value);
});
onBeforeUnmount(() => observer?.disconnect());
</script>

<template>
    <div class="compare">
        <canvas
            ref="canvas"
            @pointerdown="onDown"
            @pointermove="onMove"
            @pointerup="drag = null"
            @pointercancel="drag = null"
        />
        <div
            class="line"
            :style="{ left: `${split * 100}%` }"
            role="slider"
            tabindex="0"
            aria-label="Compare"
            :aria-valuenow="Math.round(split * 100)"
            aria-valuemin="0"
            aria-valuemax="100"
            @keydown="onKey"
        >
            <span class="knob">‹ ›</span>
        </div>
        <span class="label left">{{ labels[0] }}</span>
        <span class="label right">{{ labels[1] }}</span>
    </div>
</template>

<style scoped>
.compare {
    position: relative;
    aspect-ratio: 16 / 10;
    overflow: hidden;
    border: 1px solid var(--ink);
    border-radius: 18px;
    background: #101418;
    touch-action: none;
    user-select: none;
}

canvas {
    display: block;
    width: 100%;
    height: 100%;
    cursor: grab;
}

canvas:active {
    cursor: grabbing;
}

.line {
    position: absolute;
    top: 0;
    bottom: 0;
    width: 2px;
    margin-left: -1px;
    background: #fff;
    pointer-events: none;
}

.line:focus-visible .knob {
    outline: 2px solid var(--ink);
    outline-offset: 2px;
}

.knob {
    position: absolute;
    top: 50%;
    left: 50%;
    translate: -50% -50%;
    display: grid;
    place-items: center;
    width: 34px;
    height: 34px;
    border-radius: 999px;
    background: #fff;
    color: var(--ink);
    font-size: 13px;
    font-weight: 700;
    letter-spacing: -1px;
    box-shadow: 0 2px 10px rgb(0 0 0 / 0.3);
}

.label {
    position: absolute;
    top: 12px;
    padding: 4px 10px;
    border-radius: 999px;
    background: rgb(255 255 255 / 0.92);
    color: var(--ink);
    font-family: var(--vp-font-family-mono);
    font-size: 12px;
    pointer-events: none;
}

.label.left {
    left: 12px;
}

.label.right {
    right: 12px;
}
</style>
