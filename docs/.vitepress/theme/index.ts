import type { Theme } from "vitepress";
import DefaultTheme from "vitepress/theme-without-fonts";
import DownloadLinks from "../components/DownloadLinks.vue";
import Home from "../components/Home.vue";
import "./custom.css";

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    app.component("DownloadLinks", DownloadLinks);
    app.component("Home", Home);
  },
} satisfies Theme;
