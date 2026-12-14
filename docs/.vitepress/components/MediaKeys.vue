<script setup lang="ts">
import { current, next, player, previous, togglePlay } from "../lib/player";
import Cover from "./Cover.vue";
import Icon from "./Icon.vue";
</script>

<template>
  <div
    class="keys-demo"
    :style="{ '--c1': current.colors[0], '--c2': current.colors[1] }"
  >
    <div class="keys">
      <button type="button" class="key" aria-label="Previous song" @click="previous">
        <span class="fn">F7</span>
        <Icon name="previous" />
      </button>
      <button
        type="button"
        class="key"
        :aria-label="player.playing ? 'Pause' : 'Play'"
        @click="togglePlay"
      >
        <span class="fn">F8</span>
        <span class="pp"><Icon name="play" /><Icon name="pause" /></span>
      </button>
      <button type="button" class="key" aria-label="Next song" @click="next">
        <span class="fn">F9</span>
        <Icon name="next" />
      </button>
    </div>
    <div class="readout" aria-live="polite">
      <Cover :track="current" class="ro-cover" />
      <span class="ro-text">
        <span class="ro-state">{{ player.playing ? "Playing" : "Paused" }}</span>
        <span class="ro-song">{{ current.title }} — {{ current.artist }}</span>
      </span>
    </div>
  </div>
</template>

<style scoped>
.keys-demo {
  position: relative;
  isolation: isolate;
  display: grid;
  gap: 28px;
  justify-items: center;
  transition:
    --c1 1.6s ease,
    --c2 1.6s ease;
}
/* The current song's colours glow softly behind the keys. */
.keys-demo::before {
  content: "";
  position: absolute;
  inset: -60px -40px;
  z-index: -1;
  background:
    radial-gradient(closest-side at 35% 45%, color-mix(in oklab, var(--c1) 30%, transparent), transparent),
    radial-gradient(closest-side at 70% 55%, color-mix(in oklab, var(--c2) 22%, transparent), transparent);
  filter: blur(24px);
  pointer-events: none;
}
.keys {
  display: flex;
  gap: 14px;
}
.key {
  position: relative;
  display: grid;
  place-items: center;
  width: 104px;
  height: 92px;
  border-radius: 14px;
  color: #e4e4e7;
  font-size: 26px;
  background: linear-gradient(180deg, #26262b 0%, #1a1a1e 100%);
  box-shadow:
    inset 0 1px 0 rgb(255 255 255 / 0.09),
    inset 0 -2px 0 rgb(0 0 0 / 0.35),
    0 0 0 1px rgb(0 0 0 / 0.6),
    0 6px 0 #0c0c0e,
    0 18px 30px -8px rgb(0 0 0 / 0.8);
  transition:
    transform 0.08s ease,
    box-shadow 0.08s ease,
    color 0.2s ease;
  cursor: pointer;
}
.key:hover {
  color: #fff;
}
.key:active {
  transform: translateY(5px);
  box-shadow:
    inset 0 1px 0 rgb(255 255 255 / 0.06),
    inset 0 -1px 0 rgb(0 0 0 / 0.35),
    0 0 0 1px rgb(0 0 0 / 0.6),
    0 1px 0 #0c0c0e,
    0 6px 12px -6px rgb(0 0 0 / 0.8);
}
.fn {
  position: absolute;
  top: 9px;
  left: 11px;
  font-family: var(--font-mono);
  font-size: 11px;
  color: rgb(255 255 255 / 0.42);
}
.pp {
  display: flex;
  gap: 1px;
  font-size: 20px;
}
.readout {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 16px 8px 8px;
  border-radius: 999px;
  background: rgb(255 255 255 / 0.04);
  box-shadow: inset 0 0 0 1px rgb(255 255 255 / 0.08);
  max-width: 100%;
}
.ro-cover {
  width: 32px;
  border-radius: 50%;
}
.ro-text {
  display: flex;
  gap: 10px;
  min-width: 0;
  font-size: 13px;
}
.ro-state {
  font-family: var(--font-mono);
  text-transform: uppercase;
  letter-spacing: 0.08em;
  font-size: 11px;
  line-height: 19px;
  color: var(--dim);
}
.ro-song {
  color: var(--paper);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
@media (max-width: 480px) {
  .key {
    width: 84px;
    height: 76px;
    font-size: 22px;
  }
}
@media (prefers-reduced-motion: reduce) {
  .key {
    transition: none;
  }
}
</style>
