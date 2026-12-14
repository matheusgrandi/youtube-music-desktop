<script setup lang="ts">
import { computed } from "vue";
import type { Track } from "../lib/player";

const props = defineProps<{ track: Track }>();

const style = computed(() => ({
  "--a": props.track.colors[0],
  "--b": props.track.colors[1],
  "--c": props.track.colors[2],
}));
</script>

<template>
  <div class="cover" :class="`cover--${track.cover}`" :style="style" />
</template>

<style scoped>
.cover {
  position: relative;
  aspect-ratio: 1;
  border-radius: 10%;
  overflow: hidden;
  box-shadow: inset 0 0 0 1px rgb(255 255 255 / 0.08);
}
/* Film grain, so flat gradients read as printed artwork. */
.cover::after {
  content: "";
  position: absolute;
  inset: 0;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='140' height='140'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
  mix-blend-mode: overlay;
  opacity: 0.28;
}
.cover--moon {
  background:
    radial-gradient(circle at 34% 36%, rgb(255 255 255 / 0.95) 0 12.5%, transparent 13%),
    radial-gradient(circle at 34% 36%, color-mix(in oklab, var(--b) 70%, transparent) 0, transparent 38%),
    radial-gradient(130% 90% at 100% 100%, var(--b), transparent 62%),
    linear-gradient(165deg, var(--c) 0%, var(--a) 72%);
}
.cover--sun {
  background:
    repeating-linear-gradient(180deg, transparent 0 7%, var(--c) 7% 11%) bottom / 100% 40% no-repeat,
    radial-gradient(circle at 50% 66%, var(--b) 0 25%, transparent 25.5%),
    linear-gradient(180deg, color-mix(in oklab, var(--a) 45%, #000) 0%, var(--a) 62%, color-mix(in oklab, var(--a) 40%, var(--c)) 100%);
}
.cover--waves {
  background:
    repeating-radial-gradient(circle at 50% 112%, color-mix(in oklab, var(--a) 80%, transparent) 0 2.4%, transparent 2.4% 6.5%),
    radial-gradient(120% 80% at 50% 112%, var(--a), transparent 72%),
    linear-gradient(180deg, var(--c), color-mix(in oklab, var(--b) 55%, var(--c)));
}
.cover--orbs {
  background:
    radial-gradient(circle at 70% 22%, rgb(255 255 255 / 0.4) 0, transparent 16%),
    radial-gradient(circle at 28% 30%, var(--a) 0, transparent 48%),
    radial-gradient(circle at 74% 74%, var(--b) 0, transparent 52%),
    var(--c);
}
</style>
