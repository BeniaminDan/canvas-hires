<script setup>
// One example, live, with controls built on the public API: it shows how a page
// around an app can drive the library, and lets you look at the result right here.
import { ref } from "vue";
import { withBase } from "vitepress";
import Compare from "./Compare.vue";

const props = defineProps({ name: { type: String, required: true } });

const frame = ref();
const scale = ref(4);
const progress = ref(0);
const busy = ref(false);
const result = ref(null);
const error = ref("");

async function exportFrame() {
    const app = frame.value.contentWindow;
    const hires = app.hires;
    const canvas = hires.findCanvas();
    busy.value = true;
    error.value = "";
    progress.value = 0;
    try {
        hires.clock.pause();
        hires.clock.redraw();
        const screen = await app.createImageBitmap(canvas);
        const shot = await hires.capture(canvas, {
            scale: scale.value,
            onProgress: (share) => (progress.value = share),
        });
        if (result.value) URL.revokeObjectURL(result.value.url);
        result.value = {
            screen,
            full: await createImageBitmap(shot.blob),
            url: URL.createObjectURL(shot.blob),
            size: `${shot.width} × ${shot.height}`,
            megabytes: (shot.blob.size / 1e6).toFixed(1),
            warnings: shot.warnings,
            scale: scale.value,
        };
        hires.clock.resume();
    } catch (failure) {
        error.value = failure.message;
    } finally {
        busy.value = false;
    }
}
</script>

<template>
    <div class="viewer">
        <iframe ref="frame" :src="withBase(`/demo/${name}.html?embed`)" :title="`${name} example`" />
        <div class="controls">
            <div class="scales" role="radiogroup" aria-label="Scale">
                <button
                    v-for="n in [2, 4, 8, 16]"
                    :key="n"
                    type="button"
                    role="radio"
                    :aria-checked="scale === n"
                    @click="scale = n"
                >
                    {{ n }}×
                </button>
            </div>
            <button class="go" type="button" :disabled="busy" @click="exportFrame">
                {{ busy ? `${Math.round(progress * 100)}%` : "Export this frame" }}
            </button>
            <a
                v-if="result"
                class="download"
                :href="result.url"
                :download="`${name}-${result.size.replace(' × ', 'x')}.png`"
            >
                Download {{ result.size }} PNG · {{ result.megabytes }} MB
            </a>
            <span v-if="error" class="error">{{ error }}</span>
        </div>
        <template v-if="result">
            <Compare
                :screen="result.screen"
                :full="result.full"
                :labels="[`Screenshot × ${result.scale}`, `canvas-hires × ${result.scale}`]"
            />
            <p v-for="warning in result.warnings" :key="warning" class="warning">{{ warning }}</p>
        </template>
    </div>
</template>

<style scoped>
.viewer {
    margin: 20px 0 40px;
}

iframe {
    display: block;
    width: 100%;
    aspect-ratio: 16 / 10;
    border: 0;
    background: #0f1114;
}

.controls {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 10px;
    margin: 14px 0;
}

.scales {
    display: flex;
    border: 1px solid var(--ink);
}

.scales button {
    min-height: 40px;
    padding: 0 14px;
    font-family: var(--vp-font-family-mono);
    font-size: 14px;
    font-variant-numeric: tabular-nums;
}

.scales button + button {
    border-left: 1px solid var(--rule);
}

.scales button[aria-checked="true"] {
    background: var(--ink);
    color: #fff;
}

.go {
    min-width: 160px;
    min-height: 42px;
    padding: 0 20px;
    background: var(--ink);
    color: #fff;
    font-size: 14px;
    font-weight: 500;
    font-variant-numeric: tabular-nums;
}

.go:disabled {
    opacity: 0.7;
    cursor: progress;
}

.download {
    font-family: var(--vp-font-family-mono);
    font-size: 13px;
    color: var(--ink);
    text-underline-offset: 3px;
}

.error,
.warning {
    font-size: 14px;
    color: #b42318;
    font-family: var(--vp-font-family-mono);
}
</style>
