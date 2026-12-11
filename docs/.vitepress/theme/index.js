import DefaultTheme from "vitepress/theme";
import Compare from "./components/Compare.vue";
import ExampleViewer from "./components/ExampleViewer.vue";
import Home from "./components/Home.vue";
import "./style.css";

export default {
    extends: DefaultTheme,
    enhanceApp({ app }) {
        app.component("Home", Home);
        app.component("Compare", Compare);
        app.component("ExampleViewer", ExampleViewer);
    },
};
