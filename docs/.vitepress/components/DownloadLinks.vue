<script setup lang="ts">
import { onMounted, reactive } from "vue";

const RELEASES =
  "https://github.com/matheusgrandi/youtube-music-desktop/releases/latest";
const API =
  "https://api.github.com/repos/matheusgrandi/youtube-music-desktop/releases/latest";

// Installer file names carry the version, so the exact file is looked up in the
// latest release when the page loads. Until then (or if the lookup fails) each
// link opens the latest release page, which lists the same files.
const platforms = [
  { key: "mac", label: "macOS (.dmg)", match: /\.dmg$/ },
  { key: "win", label: "Windows (.exe installer)", match: /\.exe$/ },
  { key: "appimage", label: "Linux (.AppImage)", match: /\.AppImage$/ },
  { key: "deb", label: "Linux (.deb)", match: /\.deb$/ },
];

const links = reactive<Record<string, string>>(
  Object.fromEntries(platforms.map((p) => [p.key, RELEASES])),
);

onMounted(async () => {
  try {
    const res = await fetch(API);
    if (!res.ok) return;
    const release: {
      assets: { name: string; browser_download_url: string }[];
    } = await res.json();
    for (const p of platforms) {
      const asset = release.assets.find((a) => p.match.test(a.name));
      if (asset) links[p.key] = asset.browser_download_url;
    }
  } catch {
    // keep the release page links
  }
});
</script>

<template>
  <ul>
    <li v-for="p in platforms" :key="p.key"><a :href="links[p.key]">{{ p.label }}</a></li>
    <li><a :href="RELEASES">All downloads and release notes</a></li>
  </ul>
</template>
