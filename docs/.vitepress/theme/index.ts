import type { Theme } from "vitepress";
import DefaultTheme from "vitepress/theme";
import DownloadLinks from "../components/DownloadLinks.vue";

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    app.component("DownloadLinks", DownloadLinks);
  },
} satisfies Theme;
