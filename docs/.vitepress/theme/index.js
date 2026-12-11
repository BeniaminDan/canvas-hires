import { h } from "vue";
import { withBase } from "vitepress";
import DefaultTheme from "vitepress/theme";
import "./style.css";

// The home page shows the three.js example, live, where the hero image would go.
export default {
    extends: DefaultTheme,
    Layout: () =>
        h(DefaultTheme.Layout, null, {
            "home-hero-image": () =>
                h("iframe", { class: "hero-demo", src: withBase("/demo/three.html"), title: "Live three.js example" }),
        }),
};
