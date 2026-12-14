<script setup lang="ts">
import { withBase } from "vitepress";
import { computed, onMounted, ref } from "vue";
import {
  detectPlatform,
  type Platform,
  platformInstaller,
  platformLabel,
} from "../lib/platform";
import { links, loadRelease, version } from "../lib/release";

const platform = ref<Platform>("unknown");

onMounted(() => {
  const nav = navigator as Navigator & {
    userAgentData?: { platform?: string };
  };
  platform.value = detectPlatform(nav.userAgentData?.platform, nav.userAgent);
  loadRelease();
});

const installer = computed(() => platformInstaller[platform.value]);
const href = computed(() =>
  installer.value ? links[installer.value] : withBase("/download"),
);
const label = computed(() =>
  platform.value === "unknown"
    ? "Download"
    : `Download for ${platformLabel[platform.value]}`,
);
</script>

<template>
  <div class="dl-button">
    <a class="btn-primary" :href="href">{{ label }}</a>
    <p class="dl-meta">
      <span v-if="version">{{ version }} · </span>
      <a :href="withBase('/download')">Other platforms</a>
      <template v-if="platform === 'linux'"> · <a :href="links.deb">.deb</a></template>
    </p>
  </div>
</template>
