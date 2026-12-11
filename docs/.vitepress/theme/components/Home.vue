<script setup>
import { ref } from "vue";
import { withBase } from "vitepress";
import Compare from "./Compare.vue";

const samples = [
    { id: "flow-field", name: "Flow field", kind: "Canvas 2D" },
    { id: "raymarch", name: "Raymarching", kind: "WebGL shader" },
    { id: "columns", name: "Columns", kind: "three.js" },
];
const current = ref(samples[0]);
const copied = ref(false);

async function copyInstall() {
    await navigator.clipboard.writeText("npm install canvas-hires");
    copied.value = true;
    setTimeout(() => (copied.value = false), 1500);
}

const steps = [
    {
        label: "freeze time",
        text: "The page's clock stops, so the frame can be drawn again and again at the same instant.",
    },
    {
        label: "draw it again, bigger",
        text: "Canvas 2D calls are scaled as they're made. WebGL shaders get one extra line that aims each draw at one tile of a bigger picture. Works with any engine.",
    },
    {
        label: "stream the PNG",
        text: "Tiles are joined row by row and compressed as they arrive, so the picture can be far larger than memory or the GPU allow.",
    },
];
</script>

<template>
    <div class="home">
        <section class="hero">
            <p class="eyebrow">// canvas-hires</p>
            <h1><span class="light">Export any canvas</span> <b>at any size</b></h1>
            <p class="lead">
                A small JavaScript library that draws a web canvas again at 4, 16 or 64 times its size, from the page's
                own drawing code. Lines stay thin, text stays sharp, shaders gain detail. Canvas 2D, WebGL and three.js.
            </p>
            <div class="actions">
                <a class="pill solid" :href="withBase('/guide/getting-started')">Get started</a>
                <a class="pill" :href="withBase('/examples')">Try the examples</a>
                <button class="install" type="button" @click="copyInstall">
                    <code>npm install canvas-hires</code>
                    <span>{{ copied ? "copied" : "copy" }}</span>
                </button>
            </div>
        </section>

        <section class="demo">
            <div class="tabs" role="tablist">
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
                :labels="['Screenshot, enlarged 6×', 'Exported at 6×']"
            />
            <p class="caption">The same frame, same spot. Drag the picture to move around, drag the line to compare.</p>
        </section>

        <section class="steps">
            <p class="eyebrow">// how it works</p>
            <h2><span class="light">Three</span> <b>steps</b></h2>
            <ol>
                <li v-for="(step, i) in steps" :key="step.label">
                    <span class="number">0{{ i + 1 }}</span>
                    <h3>{{ step.label }}</h3>
                    <p>{{ step.text }}</p>
                </li>
            </ol>
            <a class="more" :href="withBase('/guide/how-it-works')">The details →</a>
        </section>

        <section class="code">
            <div>
                <p class="eyebrow">// in your app</p>
                <h2><span class="light">Four</span> <b>lines</b></h2>
                <p>
                    Install it before your app makes its canvas, then capture whenever you like. There's no UI and no
                    dependency, so it fits whatever export button you already have.
                </p>
            </div>
            <pre><code><span class="k">import</span> { install } <span class="k">from</span> <span class="s">"canvas-hires"</span>;

<span class="k">const</span> hires = install();
<span class="c">// ...your app draws as usual...</span>
<span class="k">const</span> { blob } = <span class="k">await</span> hires.capture(canvas, { scale: <span class="n">8</span> });</code></pre>
        </section>

        <footer class="credit">
            Made by <a href="https://beniamindan.com">Beniamin Dan</a>. MIT licensed,
            <a href="https://github.com/BeniaminDan/canvas-hires">source on GitHub</a>.
        </footer>
    </div>
</template>

<style scoped>
.home {
    --ink: #0a0a0a;
    max-width: 1080px;
    margin: 0 auto;
    padding: 72px 24px 48px;
    color: var(--ink);
}

.eyebrow {
    margin: 0 0 12px;
    font-family: var(--vp-font-family-mono);
    font-size: 13px;
    color: var(--vp-c-text-2);
}

h1,
h2 {
    margin: 0;
    border: 0;
    padding: 0;
    letter-spacing: -0.03em;
    line-height: 1.05;
}

h1 {
    font-size: clamp(40px, 7vw, 72px);
}

h2 {
    font-size: clamp(30px, 4vw, 44px);
}

.light {
    font-weight: 300;
}

h1 b,
h2 b {
    font-weight: 700;
}

.hero {
    text-align: center;
}

.lead {
    max-width: 640px;
    margin: 20px auto 0;
    font-size: 18px;
    line-height: 1.6;
    color: var(--vp-c-text-2);
}

.actions {
    isolation: isolate;
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 14px;
    margin-top: 32px;
}

.pill,
.install {
    position: relative;
    display: inline-flex;
    align-items: center;
    gap: 10px;
    height: 44px;
    padding: 0 22px;
    border: 1px solid var(--ink);
    border-radius: 999px;
    background: #fff;
    color: var(--ink);
    font-size: 15px;
    font-weight: 600;
    text-decoration: none;
    cursor: pointer;
    transition: translate 0.1s;
}

/* The striped shadow from the portfolio: a hatched copy behind, nudged down and left. */
.pill::before,
.install::before {
    content: "";
    position: absolute;
    inset: -1px;
    z-index: -1;
    border: 1px solid var(--ink);
    border-radius: inherit;
    translate: -5px 5px;
    background: repeating-linear-gradient(-45deg, var(--ink) 0 1px, #fff 1px 5px);
}

.pill:active,
.install:active {
    translate: -2px 2px;
}

.pill.solid {
    background: var(--ink);
    color: #fff;
}

.install code {
    padding: 0;
    background: none;
    font-size: 14px;
    color: inherit;
}

.install span {
    font-family: var(--vp-font-family-mono);
    font-size: 12px;
    font-weight: 400;
    color: var(--vp-c-text-2);
}

.demo {
    margin-top: 72px;
}

.tabs {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-bottom: 14px;
}

.tabs button {
    padding: 7px 14px;
    border: 1px solid var(--ink);
    border-radius: 999px;
    background: #fff;
    font-size: 14px;
    font-weight: 600;
    cursor: pointer;
}

.tabs button small {
    margin-left: 4px;
    font-weight: 400;
    color: var(--vp-c-text-2);
}

.tabs button[aria-selected="true"] {
    background: var(--ink);
    color: #fff;
}

.tabs button[aria-selected="true"] small {
    color: rgb(255 255 255 / 0.7);
}

.caption {
    margin-top: 12px;
    font-size: 14px;
    color: var(--vp-c-text-2);
}

.steps {
    margin-top: 96px;
    text-align: center;
}

.steps ol {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
    gap: 20px;
    margin: 40px 0 0;
    padding: 0;
    isolation: isolate;
    list-style: none;
    text-align: left;
}

.steps li {
    position: relative;
    padding: 24px;
    border: 1px solid var(--ink);
    border-radius: 18px;
    background: #fff;
}

.steps li::before {
    content: "";
    position: absolute;
    inset: -1px;
    z-index: -1;
    border: 1px solid var(--ink);
    border-radius: inherit;
    translate: -6px 6px;
    background: repeating-linear-gradient(-45deg, var(--ink) 0 1px, #fff 1px 6px);
}

.number {
    font-family: var(--vp-font-family-mono);
    font-size: 13px;
    color: var(--vp-c-text-2);
}

.steps h3 {
    margin: 6px 0 8px;
    font-size: 20px;
    letter-spacing: -0.01em;
}

.steps p {
    margin: 0;
    line-height: 1.6;
    color: var(--vp-c-text-2);
}

.more {
    display: inline-block;
    margin-top: 28px;
    font-weight: 600;
    color: var(--ink);
}

.code {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1.5fr);
    gap: 40px;
    align-items: center;
    margin-top: 96px;
}

.code p:not(.eyebrow) {
    margin-top: 14px;
    line-height: 1.6;
    color: var(--vp-c-text-2);
}

.code pre {
    margin: 0;
    padding: 24px;
    overflow-x: auto;
    border-radius: 18px;
    background: var(--ink);
    color: #e8e8e8;
    font-family: var(--vp-font-family-mono);
    font-size: 13px;
    line-height: 1.7;
}

.code .k {
    color: #ff9e7a;
}

.code .s {
    color: #b5e3a3;
}

.code .n {
    color: #9ecbff;
}

.code .c {
    color: #8b8b8b;
}

.credit {
    margin-top: 96px;
    padding-top: 24px;
    border-top: 1px solid var(--vp-c-divider);
    font-size: 14px;
    color: var(--vp-c-text-2);
    text-align: center;
}

.credit a {
    color: var(--ink);
    font-weight: 600;
}

@media (max-width: 760px) {
    .code {
        grid-template-columns: 1fr;
    }
}
</style>
