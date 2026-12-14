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
import Icon from "./Icon.vue";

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
const what: Record<Platform, string> = {
  mac: "Universal · Apple Silicon and Intel",
  win: "x64 installer",
  linux: "AppImage",
  unknown: "macOS · Windows · Linux",
};
</script>

<template>
  <div class="cta">
    <div class="actions">
      <a class="primary" :href="href"><Icon name="arrow-down" />{{ label }}</a>
      <a class="secondary" :href="withBase('/download')">
        Other platforms <Icon name="arrow-right" />
      </a>
    </div>
    <p class="meta">
      <span v-if="version">{{ version }}</span>
      <span>{{ what[platform] }}</span>
      <a v-if="platform === 'linux'" :href="links.deb">.deb</a>
      <span class="extra">Free and open source</span>
    </p>
  </div>
</template>

<style scoped>
.actions {
  display: flex;
  align-items: center;
  gap: 8px 24px;
  flex-wrap: wrap;
}
.primary {
  display: inline-flex;
  align-items: center;
  gap: 9px;
  height: 46px;
  padding: 0 22px 0 18px;
  border-radius: 999px;
  background: var(--paper);
  color: var(--ink);
  font-size: 15px;
  font-weight: 500;
  box-shadow:
    0 0 0 1px rgb(255 255 255 / 0.2),
    0 8px 30px -8px rgb(255 255 255 / 0.35);
  transition:
    background 0.2s ease,
    transform 0.2s ease;
}
.primary:hover {
  background: #fff;
  transform: translateY(-1px);
}
.primary .icon {
  width: 17px;
  height: 17px;
}
.secondary {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 15px;
  color: var(--mist);
  transition: color 0.2s ease;
}
.secondary:hover {
  color: var(--paper);
}
.secondary .icon {
  width: 15px;
  height: 15px;
  transition: transform 0.2s ease;
}
.secondary:hover .icon {
  transform: translateX(2px);
}
.meta {
  display: flex;
  flex-wrap: wrap;
  margin: 18px 0 0;
  font-family: var(--font-mono);
  font-size: 12px;
  line-height: 20px;
  color: var(--dim);
}
.meta > * + *::before {
  content: "·";
  margin: 0 10px;
  color: var(--line-2);
}
.meta a {
  color: var(--mist);
  text-decoration: underline;
  text-underline-offset: 3px;
}
@media (max-width: 520px) {
  .meta .extra {
    display: none;
  }
}
@media (prefers-reduced-motion: reduce) {
  .primary,
  .secondary .icon {
    transition: none;
  }
}
</style>
