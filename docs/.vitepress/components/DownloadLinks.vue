<script setup lang="ts">
import { withBase } from "vitepress";
import { onMounted, ref } from "vue";
import { detectPlatform, type Platform, RELEASES } from "../lib/platform";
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

const systems = [
  {
    key: "mac",
    name: "macOS",
    spec: "Universal · .dmg",
    note: "One download for Apple Silicon and Intel Macs.",
    files: [{ key: "mac", label: "Download .dmg" }],
  },
  {
    key: "win",
    name: "Windows",
    spec: "x64 · .exe",
    note: "An installer for Windows 10 and later.",
    files: [{ key: "win", label: "Download .exe" }],
  },
  {
    key: "linux",
    name: "Linux",
    spec: "x64 · AppImage · .deb",
    note: "AppImage runs on most distributions. The .deb is for Debian and Ubuntu.",
    files: [
      { key: "appimage", label: "AppImage" },
      { key: "deb", label: ".deb" },
    ],
  },
] as const;
</script>

<template>
  <div class="downloads">
    <div class="systems">
      <section
        v-for="s in systems"
        :key="s.key"
        class="system"
        :class="{ mine: platform === s.key }"
      >
        <div class="head">
          <h3>{{ s.name }}</h3>
          <span v-if="platform === s.key" class="tag">Your system</span>
        </div>
        <p class="spec">{{ s.spec }}</p>
        <p class="note">{{ s.note }}</p>
        <div class="files">
          <a
            v-for="(f, i) in s.files"
            :key="f.key"
            :href="links[f.key]"
            class="file"
            :class="{ primary: i === 0 && platform === s.key }"
          >
            <Icon name="arrow-down" />{{ f.label }}
          </a>
        </div>
      </section>
    </div>
    <p class="foot">
      <span>
        Not code-signed yet, so your system asks before opening it the first time.
        <a :href="withBase('/install')">See how to open it</a>
      </span>
      <a :href="RELEASES" class="all">
        {{ version ? `${version} release notes` : "Release notes" }}
        <Icon name="arrow-right" />
      </a>
    </p>
  </div>
</template>

<style scoped>
.systems {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
}
.system {
  display: flex;
  flex-direction: column;
  padding: 24px;
  border-radius: 14px;
  background: var(--ink-2);
  box-shadow: inset 0 0 0 1px var(--line);
}
.system.mine {
  background: linear-gradient(180deg, rgb(255 255 255 / 0.05), rgb(255 255 255 / 0.015));
  box-shadow: inset 0 0 0 1px var(--line-2);
}
.head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.head h3 {
  margin: 0;
  padding: 0;
  border: 0;
  font-family: var(--font-sans);
  font-size: 18px;
  font-weight: 500;
  letter-spacing: -0.01em;
  color: var(--paper);
  line-height: 28px;
}
.tag {
  font-family: var(--font-mono);
  font-size: 10.5px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--paper);
  padding: 3px 8px;
  border-radius: 999px;
  box-shadow: inset 0 0 0 1px var(--line-2);
}
.spec {
  margin: 6px 0 0;
  font-family: var(--font-mono);
  font-size: 12.5px;
  color: var(--dim);
  line-height: 20px;
}
.note {
  margin: 14px 0 22px;
  font-size: 14px;
  line-height: 22px;
  color: var(--mist);
  flex: 1;
}
.files {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}
.file {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  height: 36px;
  padding: 0 14px;
  border-radius: 999px;
  font-size: 13.5px;
  font-weight: 500;
  color: var(--paper) !important;
  text-decoration: none !important;
  box-shadow: inset 0 0 0 1px var(--line-2);
  transition:
    background 0.2s ease,
    color 0.2s ease;
}
.file:hover {
  background: rgb(255 255 255 / 0.06);
}
.file.primary {
  background: var(--paper);
  color: var(--ink) !important;
  box-shadow: none;
}
.file.primary:hover {
  background: #fff;
}
.file .icon {
  width: 14px;
  height: 14px;
}
.foot {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 8px 24px;
  flex-wrap: wrap;
  margin: 20px 0 0;
  font-size: 13.5px;
  line-height: 22px;
  color: var(--dim);
}
.foot a {
  color: var(--mist);
  text-decoration: underline;
  text-decoration-color: var(--line-2);
  text-underline-offset: 3px;
}
.foot a:hover {
  color: var(--paper);
}
.foot .all {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  text-decoration: none;
}
.foot .all .icon {
  width: 14px;
  height: 14px;
}
@media (max-width: 860px) {
  .systems {
    grid-template-columns: 1fr;
  }
}
</style>
