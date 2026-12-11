import { defineConfig } from "vitepress";
import llms from "vitepress-plugin-llms";

export default defineConfig({
    title: "canvas-hires",
    description: "Export any web canvas far beyond screen resolution.",
    base: "/canvas-hires/",
    cleanUrls: true,
    lastUpdated: true,
    appearance: false,
    head: [
        ["link", { rel: "icon", href: "/canvas-hires/favicon.svg" }],
        ["meta", { property: "og:image", content: "https://beniamindan.github.io/canvas-hires/card.png" }],
        ["meta", { name: "twitter:card", content: "summary_large_image" }],
    ],
    markdown: { theme: "github-dark" },
    vite: { plugins: [llms()] },
    themeConfig: {
        logo: "/favicon.svg",
        nav: [
            { text: "Guide", link: "/guide/getting-started" },
            { text: "API", link: "/api" },
            { text: "Examples", link: "/examples" },
        ],
        sidebar: [
            {
                text: "Guide",
                items: [
                    { text: "Getting started", link: "/guide/getting-started" },
                    { text: "How it works", link: "/guide/how-it-works" },
                    { text: "Recipes", link: "/guide/recipes" },
                    { text: "Limits", link: "/guide/limits" },
                    { text: "Using it with AI tools", link: "/guide/ai" },
                ],
            },
            {
                text: "Reference",
                items: [
                    { text: "API", link: "/api" },
                    { text: "Examples", link: "/examples" },
                ],
            },
        ],
        socialLinks: [{ icon: "github", link: "https://github.com/BeniaminDan/canvas-hires" }],
        search: { provider: "local" },
        editLink: { pattern: "https://github.com/BeniaminDan/canvas-hires/edit/main/docs/:path" },
    },
});
