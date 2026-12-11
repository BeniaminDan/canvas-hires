<script setup>
import { ref } from "vue";
import { withBase } from "vitepress";
import Compare from "./Compare.vue";

const samples = [
    { id: "flow-field", name: "Flow field", kind: "Canvas 2D" },
    { id: "raymarch", name: "Raymarching", kind: "WebGL 2" },
    { id: "columns", name: "Columns", kind: "three.js" },
];
const current = ref(samples[0]);
const copied = ref(false);

async function copyInstall() {
    await navigator.clipboard.writeText("npm install canvas-hires");
    copied.value = true;
    setTimeout(() => (copied.value = false), 1500);
}

const spec = [
    ["Draws", "Canvas 2D, OffscreenCanvas, WebGL, WebGL 2"],
    ["Engines", "Any. Tested with three.js and raw shaders"],
    ["Output", "Streamed PNG, ImageData, or your own sink"],
    ["Largest picture", "Not bound by the GPU; drawn in 2048 px tiles"],
    ["Time", "Frozen during a capture, steppable for video"],
    ["UI", "None. Bring your own button"],
];

const steps = [
    {
        title: "Freeze time",
        text: "requestAnimationFrame, performance.now and Date are paused, so every tile shows the same instant.",
    },
    {
        title: "Draw each tile",
        text: "2D calls are scaled and shifted. WebGL vertex shaders gain one line that aims the draw at the current tile.",
    },
    {
        title: "Stream the PNG",
        text: "Rows are compressed as tiles finish, so the picture never has to sit in memory whole.",
    },
];

const options = [
    ["scale", "4", "Times bigger than the canvas"],
    ["supersample", "2", "Extra samples per side, for smoother edges"],
    ["tileSize", "2048", "Largest tile drawn at once"],
    ["sink", "pngSink()", "Where the picture goes"],
    ["onProgress", "", "Called after each tile with a number from 0 to 1"],
    ["signal", "", "An AbortSignal to stop it"],
];
</script>

<template>
    <div class="home">
        <section class="hero">
            <div>
                <p class="meta">JavaScript library · MIT · no dependencies</p>
                <h1>Export a web canvas at many times its size.</h1>
                <p class="lead">
                    canvas-hires runs your page's own drawing code again, one tile at a time, and joins the tiles into
                    one PNG. Nothing is upscaled: lines, text and shaders are drawn at the new size.
                </p>
                <div class="actions">
                    <a class="button" :href="withBase('/guide/getting-started')">Read the guide</a>
                    <button class="install" type="button" @click="copyInstall">
                        <code>npm install canvas-hires</code>
                        <span>{{ copied ? "copied" : "copy" }}</span>
                    </button>
                </div>
            </div>
            <table class="spec">
                <caption>
                    Specification
                </caption>
                <tbody>
                    <tr v-for="[name, value] in spec" :key="name">
                        <th scope="row">{{ name }}</th>
                        <td>{{ value }}</td>
                    </tr>
                </tbody>
            </table>
        </section>

        <figure class="figure">
            <div class="tabs" role="tablist" aria-label="Example">
                <button
                    v-for="sample in samples"
                    :key="sample.id"
                    role="tab"
                    :aria-selected="current.id === sample.id"
                    @click="current = sample"
                >
                    {{ sample.name }} <small>{{ sample.kind }}</small>
                </button>
            </div>
            <Compare
                :screen="withBase(`/compare/${current.id}-screen.png`)"
                :full="withBase(`/compare/${current.id}-6x.webp`)"
                :labels="['Screenshot × 6', 'canvas-hires × 6']"
            />
            <figcaption>
                <span>
                    <b>Fig. 1</b> Same frame, same 200 × 125 px area. Drag to move around, drag the line to compare.
                </span>
                <a :href="withBase('/examples')">examples/{{ current.id }}.html</a>
            </figcaption>
        </figure>

        <section class="split">
            <div>
                <h2 class="label">1 — Use</h2>
                <p class="statement">Install it before the app makes its canvas. Capture whenever you like.</p>
                <p class="note">
                    If other modules make canvases as soon as they load, import <code>canvas-hires/auto</code> first
                    instead.
                </p>
            </div>
            <pre><code><span class="k">import</span> { install } <span class="k">from</span> <span class="s">"canvas-hires"</span>;

<span class="k">const</span> hires = install();
<span class="c">// ...your app draws as usual...</span>

<span class="k">const</span> { blob } = <span class="k">await</span> hires.capture(canvas, { scale: <span class="n">8</span> });</code></pre>
        </section>

        <section class="block">
            <h2 class="label">2 — How it works</h2>
            <ol class="steps">
                <li v-for="(step, i) in steps" :key="step.title" :class="{ first: i === 0 }">
                    <h3>2.{{ i + 1 }} {{ step.title }}</h3>
                    <p>{{ step.text }}</p>
                </li>
            </ol>
            <a class="more" :href="withBase('/guide/how-it-works')">How it works, in detail</a>
        </section>

        <section class="block">
            <h2 class="label">3 — capture(canvas, options)</h2>
            <div class="table">
                <table>
                    <thead>
                        <tr>
                            <th>Option</th>
                            <th>Default</th>
                            <th>What it does</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr v-for="[name, fallback, text] in options" :key="name">
                            <td>
                                <code>{{ name }}</code>
                            </td>
                            <td>
                                <code v-if="fallback">{{ fallback }}</code><span v-else>—</span>
                            </td>
                            <td>{{ text }}</td>
                        </tr>
                    </tbody>
                </table>
            </div>
            <a class="more" :href="withBase('/api')">Full API</a>
        </section>

        <section class="split last">
            <div>
                <h2 class="label">4 — Limits</h2>
                <p class="statement">Detail baked at screen size can't come back.</p>
            </div>
            <div>
                <ul>
                    <li>Simulations on a fixed grid</li>
                    <li>Effects that feed on the previous frame</li>
                    <li>WebGL post-processing buffers sized to the screen</li>
                    <li>Photos and textures</li>
                </ul>
                <p class="note">
                    The capture still works, and its <code>warnings</code> say which parts may not be sharper.
                    <a :href="withBase('/guide/limits')">More on limits</a>
                </p>
            </div>
        </section>

        <footer class="foot">
            <span>MIT · <a href="https://beniamindan.com">Beniamin Dan</a></span>
            <span><a :href="withBase('/llms.txt')">llms.txt</a> for AI tools</span>
        </footer>
    </div>
</template>

<style scoped>
.home {
    max-width: 1200px;
    margin: 0 auto;
    padding: 0 32px;
    color: var(--ink);
}

code,
pre,
.meta,
.label,
.spec caption,
figcaption a,
.foot {
    font-family: var(--vp-font-family-mono);
}

.hero {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(340px, 1fr));
    gap: 48px;
    padding: 72px 0 56px;
    border-bottom: 1px solid var(--ink);
}

.meta {
    margin: 0 0 20px;
    font-size: 13px;
    color: var(--muted);
}

h1 {
    margin: 0;
    font-size: clamp(38px, 5vw, 56px);
    font-weight: 600;
    line-height: 1.04;
    letter-spacing: -0.02em;
}

.lead {
    max-width: 520px;
    margin: 24px 0 0;
    font-size: 18px;
    line-height: 1.55;
    color: #333;
}

.actions {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
    margin-top: 32px;
}

.button,
.install {
    display: inline-flex;
    align-items: center;
    gap: 12px;
    min-height: 44px;
    padding: 0 20px;
    border: 1px solid var(--ink);
    font-size: 15px;
    text-decoration: none;
}

.button {
    background: var(--ink);
    color: #fff;
    font-weight: 500;
}

.button:hover {
    background: #333;
}

.install {
    padding: 0 16px;
    cursor: pointer;
}

.install code {
    font-size: 14px;
}

.install span {
    font-family: var(--vp-font-family-mono);
    font-size: 12px;
    color: var(--muted);
}

.install:hover span {
    color: var(--signal);
}

.spec {
    align-self: end;
    width: 100%;
    border-collapse: collapse;
    font-size: 14px;
}

.spec caption {
    padding-bottom: 10px;
    font-size: 12px;
    text-align: left;
    text-transform: uppercase;
    color: var(--muted);
}

.spec tr {
    border-top: 1px solid var(--rule);
}

.spec tr:first-child {
    border-top-color: var(--ink);
}

.spec tr:last-child {
    border-bottom: 1px solid var(--ink);
}

.spec th {
    width: 38%;
    padding: 12px 16px 12px 0;
    font-weight: 500;
    text-align: left;
}

.spec td {
    padding: 12px 0;
}

.figure {
    margin: 0;
    padding: 56px 0;
    border-bottom: 1px solid var(--ink);
}

.tabs {
    display: flex;
    flex-wrap: wrap;
    margin-bottom: 12px;
    border: 1px solid var(--ink);
    width: fit-content;
}

.tabs button {
    min-height: 40px;
    padding: 0 16px;
    font-size: 14px;
    font-weight: 500;
}

.tabs button + button {
    border-left: 1px solid var(--rule);
}

.tabs small {
    margin-left: 6px;
    font-family: var(--vp-font-family-mono);
    font-size: 12px;
    font-weight: 400;
    color: var(--muted);
}

.tabs button[aria-selected="true"] {
    background: var(--ink);
    color: #fff;
}

.tabs button[aria-selected="true"] small {
    color: #bbb;
}

figcaption {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 12px;
    margin-top: 14px;
    font-size: 14px;
    color: #333;
}

figcaption b {
    font-weight: 600;
}

figcaption a {
    font-size: 13px;
    color: var(--muted);
}

.split {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(340px, 1fr));
    gap: 48px;
    padding: 56px 0;
    border-bottom: 1px solid var(--ink);
}

.block {
    padding: 56px 0;
    border-bottom: 1px solid var(--ink);
}

.split.last {
    border-bottom: 0;
}

.label {
    margin: 0 0 8px;
    padding: 0;
    border: 0;
    font-size: 13px;
    font-weight: 500;
    letter-spacing: 0;
    line-height: 1.4;
    text-transform: uppercase;
    color: var(--muted);
}

.block .label {
    margin-bottom: 28px;
}

.statement {
    margin: 0;
    font-size: 26px;
    font-weight: 500;
    line-height: 1.3;
}

.note {
    margin: 16px 0 0;
    font-size: 16px;
    line-height: 1.6;
    color: #333;
}

.note a,
.more {
    color: var(--ink);
    text-decoration: underline;
    text-decoration-color: var(--rule);
    text-underline-offset: 3px;
}

.note a:hover,
.more:hover {
    text-decoration-color: var(--signal);
}

:not(pre) > code {
    padding: 1px 5px;
    white-space: nowrap;
    background: #f1f1f1;
    font-size: 0.9em;
}

pre {
    margin: 0;
    padding: 24px;
    overflow-x: auto;
    background: var(--ink);
    color: #f2f2f2;
    font-size: 14px;
    line-height: 1.7;
}

pre .k {
    color: #ff9e7a;
}

pre .s {
    color: #b5e3a3;
}

pre .n {
    color: #9ecbff;
}

pre .c {
    color: #8b8b8b;
}

.steps {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
    gap: 32px;
    margin: 0;
    padding: 0;
    list-style: none;
}

.steps li {
    padding-top: 16px;
    border-top: 2px solid var(--ink);
}

.steps li.first {
    border-top-color: var(--signal);
}

.steps h3 {
    margin: 0 0 8px;
    font-size: 18px;
    font-weight: 600;
}

.steps p {
    margin: 0;
    font-size: 15px;
    line-height: 1.6;
    color: #333;
}

.more {
    display: inline-block;
    margin-top: 28px;
    font-size: 15px;
}

.table {
    overflow-x: auto;
}

table:not(.spec) {
    width: 100%;
    min-width: 600px;
    border-collapse: collapse;
    font-size: 15px;
}

table:not(.spec) th {
    padding: 10px 16px 10px 0;
    border-bottom: 1px solid var(--ink);
    font-weight: 500;
    text-align: left;
}

table:not(.spec) td {
    padding: 12px 16px 12px 0;
    border-bottom: 1px solid var(--rule);
}

ul {
    margin: 0;
    padding-left: 18px;
    font-size: 16px;
    line-height: 1.8;
    color: #333;
}

.foot {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 12px;
    padding: 24px 0 40px;
    border-top: 1px solid var(--ink);
    font-size: 13px;
    color: var(--muted);
}

.foot a {
    color: var(--ink);
}
</style>
