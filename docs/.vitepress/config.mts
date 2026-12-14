import { defineConfig } from "vitepress";

export default defineConfig({
  title: "YouTube Music Desktop",
  description: "A desktop app for YouTube Music.",
  base: "/youtube-music-desktop/",
  cleanUrls: true,
  appearance: "force-dark",
  head: [["link", { rel: "icon", href: "/youtube-music-desktop/icon.png" }]],
  themeConfig: {
    logo: "/icon.png",
    nav: [
      { text: "Download", link: "/download" },
      { text: "Install notes", link: "/install" },
      { text: "Features", link: "/features" },
      { text: "FAQ", link: "/faq" },
    ],
    socialLinks: [
      {
        icon: "github",
        link: "https://github.com/matheusgrandi/youtube-music-desktop",
      },
    ],
  },
});
