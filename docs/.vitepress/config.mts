import { defineConfig, type HeadConfig } from "vitepress";

const SITE = "https://matheusgrandi.github.io/youtube-music-desktop/";
const REPO = "https://github.com/matheusgrandi/youtube-music-desktop";
const NAME = "YouTube Music Desktop";
const description =
  "A free, open source desktop app for YouTube Music on macOS, Windows and Linux, with media keys, a menu bar player and track notifications.";

// Structured data for search engines: what the app is, where it runs, that it
// is free, and where to get it.
const softwareApplication = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: NAME,
  description,
  applicationCategory: "MultimediaApplication",
  operatingSystem: "macOS, Windows, Linux",
  url: SITE,
  downloadUrl: `${SITE}download`,
  image: `${SITE}og.jpg`,
  license: `${REPO}/blob/main/LICENSE`,
  isAccessibleForFree: true,
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
};

export default defineConfig({
  lang: "en-US",
  title: NAME,
  titleTemplate: `:title · ${NAME}`,
  description,
  base: "/youtube-music-desktop/",
  cleanUrls: true,
  appearance: "force-dark",
  sitemap: { hostname: SITE },
  head: [
    [
      "link",
      {
        rel: "icon",
        type: "image/svg+xml",
        href: "/youtube-music-desktop/favicon.svg",
      },
    ],
    [
      "link",
      {
        rel: "preload",
        href: "/youtube-music-desktop/fonts/newsreader.woff2",
        as: "font",
        type: "font/woff2",
        crossorigin: "",
      },
    ],
    [
      "link",
      {
        rel: "preload",
        href: "/youtube-music-desktop/fonts/geist.woff2",
        as: "font",
        type: "font/woff2",
        crossorigin: "",
      },
    ],
    ["meta", { name: "theme-color", content: "#09090b" }],
    ["meta", { property: "og:type", content: "website" }],
    ["meta", { property: "og:site_name", content: NAME }],
    ["meta", { property: "og:image", content: `${SITE}og.jpg` }],
    ["meta", { property: "og:image:width", content: "1200" }],
    ["meta", { property: "og:image:height", content: "630" }],
    [
      "meta",
      {
        property: "og:image:alt",
        content:
          "YouTube Music Desktop: the app on a desktop with its menu bar player and a track notification.",
      },
    ],
    ["meta", { name: "twitter:card", content: "summary_large_image" }],
    ["meta", { name: "twitter:image", content: `${SITE}og.jpg` }],
  ],
  // Per page: the canonical address and the title and description that link
  // previews show.
  transformHead({ pageData, title, description: pageDescription }) {
    const path = pageData.relativePath
      .replace(/(^|\/)index\.md$/, "$1")
      .replace(/\.md$/, "");
    const url = `${SITE}${path}`;
    const head: HeadConfig[] = [
      ["link", { rel: "canonical", href: url }],
      ["meta", { property: "og:url", content: url }],
      ["meta", { property: "og:title", content: title }],
      ["meta", { property: "og:description", content: pageDescription }],
      ["meta", { name: "twitter:title", content: title }],
      ["meta", { name: "twitter:description", content: pageDescription }],
    ];
    if (pageData.relativePath === "index.md")
      head.push([
        "script",
        { type: "application/ld+json" },
        JSON.stringify(softwareApplication),
      ]);
    return head;
  },
  themeConfig: {
    logo: { src: "/mark.svg", alt: "" },
    nav: [
      { text: "Download", link: "/download" },
      { text: "Install notes", link: "/install" },
      { text: "FAQ", link: "/faq" },
    ],
    socialLinks: [
      { icon: "github", link: REPO },
      {
        icon: {
          svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 19.5s-7.5-4.4-7.5-10a4.2 4.2 0 0 1 7.5-2.6 4.2 4.2 0 0 1 7.5 2.6c0 5.6-7.5 10-7.5 10z"/></svg>',
        },
        link: "https://github.com/sponsors/matheusgrandi",
        ariaLabel: "Sponsor this project",
      },
    ],
    footer: {
      message:
        "MIT licensed. Not affiliated with or endorsed by Google or YouTube.",
    },
  },
});
