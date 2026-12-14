<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from "vue";
import { current, next, player, tracks, upNext } from "../lib/player";
import Cover from "./Cover.vue";
import Icon from "./Icon.vue";

const ADVANCE_MS = 7000;
const TOAST_MS = 3600;

const wrap = ref<HTMLElement | null>(null);
const toast = ref(false);
let visible = false;
let reducedMotion = false;
let advanceTimer: ReturnType<typeof setTimeout> | undefined;
let toastTimer: ReturnType<typeof setTimeout> | undefined;
let observer: IntersectionObserver | undefined;

// The scene plays through the queue on its own, but only while it is on
// screen, the tab is visible and the visitor has not asked for less motion.
function schedule() {
  clearTimeout(advanceTimer);
  if (reducedMotion) return;
  advanceTimer = setTimeout(() => {
    if (visible && player.playing && document.visibilityState === "visible")
      next();
    else schedule();
  }, ADVANCE_MS);
}

function showToast() {
  toast.value = true;
  clearTimeout(toastTimer);
  if (reducedMotion) return;
  toastTimer = setTimeout(() => {
    toast.value = false;
  }, TOAST_MS);
}

watch(
  () => player.changes,
  () => {
    showToast();
    schedule();
  },
);

onMounted(() => {
  reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
  });
  if (wrap.value) observer.observe(wrap.value);
  // Greet with the notification for the first song, as the app would.
  if (reducedMotion) showToast();
  else toastTimer = setTimeout(showToast, 1200);
  schedule();
});

onBeforeUnmount(() => {
  clearTimeout(advanceTimer);
  clearTimeout(toastTimer);
  observer?.disconnect();
});
</script>

<template>
  <div
    ref="wrap"
    class="scene-frame"
    role="img"
    aria-label="The app on a desktop: its player window, the menu bar menu with the current song and its settings, and a notification for the new song."
    :style="{ '--c1': current.colors[0], '--c2': current.colors[1] }"
  >
    <div class="scene-wrap">
    <div class="scene" :class="{ paused: !player.playing }" aria-hidden="true">
      <div class="wall" />

      <!-- Menu bar -->
      <div class="menubar">
        <div class="mb-left">
          <Icon name="bars" class="mb-glyph" />
          <b>YouTube Music Desktop</b>
          <span>File</span><span>Edit</span><span>View</span><span>Window</span><span>Help</span>
        </div>
        <div class="mb-right">
          <span class="mb-tray"><Icon name="bars" /></span>
          <Icon name="search" />
          <Icon name="toggles" />
          <Icon name="wifi" />
          <Icon name="battery" class="mb-battery" />
          <span class="mb-clock">Mon 14 Dec&nbsp;&nbsp;9:41</span>
        </div>
      </div>

      <!-- Player window -->
      <div class="window">
        <div class="titlebar">
          <span class="lights"><i /><i /><i /></span>
          <span class="wt">YouTube Music Desktop</span>
        </div>
        <div class="main">
          <div class="np">
            <Transition name="swap" mode="out-in">
              <Cover :key="player.index" :track="current" class="np-cover" />
            </Transition>
            <Transition name="swap" mode="out-in">
              <div :key="player.index" class="np-text">
                <div class="np-title">{{ current.title }}</div>
                <div class="np-artist">{{ current.artist }}</div>
                <div class="np-album">{{ current.album }}</div>
              </div>
            </Transition>
          </div>
          <div class="queue">
            <div class="label">Up next</div>
            <TransitionGroup name="row" tag="ol">
              <li v-for="t in upNext(3)" :key="t.title">
                <Cover :track="t" class="q-cover" />
                <span class="q-text">
                  <span class="q-title">{{ t.title }}</span>
                  <span class="q-artist">{{ t.artist }}</span>
                </span>
                <span class="q-len">{{ t.length }}</span>
              </li>
            </TransitionGroup>
          </div>
        </div>
        <div class="bar">
          <div class="bar-track">
            <Cover :track="current" class="bar-cover" />
            <span class="eq"><i /><i /><i /></span>
          </div>
          <div class="ctrls">
            <Icon name="previous" />
            <span class="play"><Icon :name="player.playing ? 'pause' : 'play'" /></span>
            <Icon name="next" />
          </div>
          <div class="prog">
            <span>1:24</span>
            <span class="line"><i :key="player.index" /></span>
            <span>{{ current.length }}</span>
          </div>
        </div>
      </div>

      <!-- Menu bar menu -->
      <div class="popover">
        <div class="po-now">
          <Transition name="swap" mode="out-in">
            <Cover :key="player.index" :track="current" class="po-cover" />
          </Transition>
          <div class="po-text">
            <div class="po-title">{{ current.title }}</div>
            <div class="po-artist">{{ current.artist }}</div>
          </div>
        </div>
        <div class="po-prog">
          <span class="line"><i :key="player.index" /></span>
        </div>
        <div class="po-ctrls">
          <Icon name="previous" />
          <Icon :name="player.playing ? 'pause' : 'play'" class="po-play" />
          <Icon name="next" />
        </div>
        <div class="sep" />
        <div class="item">Show window</div>
        <div class="item"><Icon name="check" class="tick" />Close to tray</div>
        <div class="item"><Icon name="check" class="tick" />Launch at login</div>
        <div class="item"><Icon name="check" class="tick" />Notifications</div>
        <div class="sep" />
        <div class="item">Quit</div>
      </div>

      <!-- Notification -->
      <Transition name="toast">
        <div v-if="toast" :key="player.changes" class="toast">
          <span class="t-app"><Icon name="bars" /></span>
          <span class="t-text">
            <span class="t-head"><span>YouTube Music Desktop</span><span>now</span></span>
            <span class="t-title">{{ current.title }}</span>
            <span class="t-artist">{{ current.artist }}</span>
          </span>
          <Cover :track="current" class="t-cover" />
        </div>
      </Transition>

      <!-- Dock -->
      <div class="dock">
        <span class="tile"><Icon name="folder" /></span>
        <span class="tile"><Icon name="globe" /></span>
        <span class="tile"><Icon name="mail" /></span>
        <span class="tile"><Icon name="chat" /></span>
        <span class="tile app"><Icon name="bars" /></span>
        <span class="tile"><Icon name="terminal" /></span>
        <span class="tile"><Icon name="gear" /></span>
      </div>
    </div>
    </div>
  </div>
</template>

<style scoped>
@property --c1 {
  syntax: "<color>";
  inherits: true;
  initial-value: #6d5bff;
}
@property --c2 {
  syntax: "<color>";
  inherits: true;
  initial-value: #ff7ab6;
}

/* A thin display bezel around the screen. */
.scene-frame {
  padding: 10px;
  border-radius: 24px;
  background: linear-gradient(180deg, #1d1d21, #0f0f12);
  box-shadow:
    0 0 0 1px rgb(255 255 255 / 0.08),
    inset 0 1px 0 rgb(255 255 255 / 0.07),
    0 60px 160px -60px color-mix(in oklab, var(--c1) 70%, transparent),
    0 50px 120px -40px rgb(0 0 0 / 0.9);
  transition:
    --c1 1.6s ease,
    --c2 1.6s ease;
}
/* The screen has the proportions of a 14-inch MacBook Pro at its default
   resolution (1512 x 982): 130em by 84.4em. Everything inside is sized in em,
   so the desktop scales as one picture. */
.scene-wrap {
  container-type: inline-size;
  position: relative;
  border-radius: 14px;
  overflow: hidden;
  box-shadow: 0 0 0 1px rgb(0 0 0 / 0.6);
}
.scene {
  --glass: rgb(30 30 34 / 0.72);
  --edge: rgb(255 255 255 / 0.1);
  position: relative;
  font-size: calc(100cqi / 130);
  width: 130em;
  height: 84.4em;
  color: #f4f4f5;
  line-height: 1.3;
  user-select: none;
}

.wall {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(75em 55em at 18% 96%, color-mix(in oklab, var(--c1) 62%, transparent), transparent 70%),
    radial-gradient(62em 46em at 86% 38%, color-mix(in oklab, var(--c2) 42%, transparent), transparent 72%),
    radial-gradient(95em 60em at 58% 122%, color-mix(in oklab, var(--c1) 34%, #000), transparent 70%),
    #0b0b0f;
}
.wall::after {
  content: "";
  position: absolute;
  inset: 0;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
  mix-blend-mode: overlay;
  opacity: 0.18;
}

/* Menu bar */
.menubar {
  position: absolute;
  inset: 0 0 auto;
  height: 3em;
  padding: 0 1.6em;
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 1.15em;
  background: rgb(0 0 0 / 0.28);
  backdrop-filter: blur(2em);
  -webkit-backdrop-filter: blur(2em);
}
.menubar .icon {
  width: 1.25em;
  height: 1.25em;
}
.mb-left,
.mb-right {
  display: flex;
  align-items: center;
  gap: 1.35em;
}
.mb-left span {
  color: rgb(255 255 255 / 0.86);
}
.mb-glyph {
  margin-right: 0.1em;
}
.mb-tray {
  display: grid;
  place-items: center;
  width: 2.2em;
  height: 1.9em;
  border-radius: 0.45em;
  background: rgb(255 255 255 / 0.22);
}
.mb-battery {
  width: 1.6em !important;
}
.mb-clock {
  font-variant-numeric: tabular-nums;
}

/* Window */
.window {
  position: absolute;
  left: 10em;
  top: 10.5em;
  width: 62em;
  height: 46em;
  display: grid;
  grid-template-rows: 3.4em 1fr 7em;
  border-radius: 1.2em;
  background: rgb(14 14 18 / 0.9);
  box-shadow:
    0 0 0 1px var(--edge),
    0 3em 6em -1em rgb(0 0 0 / 0.75);
  overflow: hidden;
}
.titlebar {
  position: relative;
  display: grid;
  place-items: center;
  border-bottom: 1px solid rgb(255 255 255 / 0.06);
}
.lights {
  position: absolute;
  left: 1.3em;
  display: flex;
  gap: 0.7em;
}
.lights i {
  width: 1.1em;
  height: 1.1em;
  border-radius: 50%;
  background: #ff5f57;
}
.lights i:nth-child(2) {
  background: #febc2e;
}
.lights i:nth-child(3) {
  background: #28c840;
}
.wt {
  font-size: 1.1em;
  color: rgb(255 255 255 / 0.5);
}
.main {
  display: grid;
  grid-template-columns: 23em 1fr;
  gap: 3.2em;
  padding: 2.8em 2.8em;
  min-height: 0;
}
.np-cover {
  width: 23em;
  border-radius: 0.9em;
  box-shadow: 0 1.6em 3em -1em color-mix(in oklab, var(--c1) 55%, transparent);
}
.np-text {
  margin-top: 1.8em;
}
.np-title {
  font-size: 1.85em;
  font-weight: 600;
  letter-spacing: -0.01em;
}
.np-artist {
  margin-top: 0.35em;
  font-size: 1.3em;
  color: rgb(255 255 255 / 0.62);
}
.np-album {
  margin-top: 1.1em;
  font-family: var(--font-mono);
  font-size: 0.95em;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: rgb(255 255 255 / 0.38);
}
.label {
  font-family: var(--font-mono);
  font-size: 0.95em;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: rgb(255 255 255 / 0.4);
  margin-bottom: 1.2em;
}
.queue ol {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 0.4em;
}
.queue li {
  display: grid;
  grid-template-columns: 3.8em 1fr auto;
  align-items: center;
  gap: 1.1em;
  padding: 0.6em;
  margin: 0 -0.6em;
  border-radius: 0.7em;
}
.queue li:first-child {
  background: rgb(255 255 255 / 0.05);
}
.q-cover {
  width: 3.8em;
  border-radius: 0.5em;
}
.q-text {
  display: grid;
  min-width: 0;
}
.q-title {
  font-size: 1.2em;
  font-weight: 500;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.q-artist {
  font-size: 1.05em;
  color: rgb(255 255 255 / 0.5);
}
.q-len {
  font-family: var(--font-mono);
  font-size: 1em;
  color: rgb(255 255 255 / 0.4);
}

/* Player bar */
.bar {
  display: grid;
  grid-template-columns: auto auto 1fr;
  align-items: center;
  gap: 2.4em;
  padding: 0 2.2em;
  border-top: 1px solid rgb(255 255 255 / 0.06);
  background: rgb(255 255 255 / 0.02);
}
.bar-track {
  display: flex;
  align-items: center;
  gap: 1em;
}
.bar-cover {
  width: 3.8em;
  border-radius: 0.5em;
}
.eq {
  display: flex;
  align-items: flex-end;
  gap: 0.25em;
  height: 1.4em;
}
.eq i {
  width: 0.3em;
  height: 100%;
  border-radius: 0.2em;
  background: #f4f4f5;
  transform-origin: bottom;
  animation: eq 0.9s ease-in-out infinite alternate;
}
.eq i:nth-child(2) {
  animation-duration: 0.7s;
  animation-delay: -0.3s;
}
.eq i:nth-child(3) {
  animation-duration: 1.1s;
  animation-delay: -0.6s;
}
@keyframes eq {
  from {
    transform: scaleY(0.25);
  }
  to {
    transform: scaleY(1);
  }
}
.ctrls {
  display: flex;
  align-items: center;
  gap: 1.4em;
  font-size: 1.5em;
  color: rgb(255 255 255 / 0.85);
}
.play {
  display: grid;
  place-items: center;
  width: 2.1em;
  height: 2.1em;
  border-radius: 50%;
  background: #f4f4f5;
  color: #0b0b0f;
}
.prog {
  display: grid;
  grid-template-columns: auto 1fr auto;
  align-items: center;
  gap: 1em;
  font-family: var(--font-mono);
  font-size: 0.95em;
  color: rgb(255 255 255 / 0.45);
}
.line {
  position: relative;
  height: 0.32em;
  border-radius: 1em;
  background: rgb(255 255 255 / 0.12);
  overflow: hidden;
}
.line i {
  position: absolute;
  inset: 0 auto 0 0;
  width: 100%;
  border-radius: inherit;
  background: #f4f4f5;
  transform-origin: left;
  animation: progress 7s linear forwards;
}
@keyframes progress {
  from {
    transform: scaleX(0.22);
  }
  to {
    transform: scaleX(0.48);
  }
}

/* Menu bar menu */
.popover {
  position: absolute;
  right: 26.5em;
  top: 3.5em;
  width: 27em;
  padding: 1.2em 0.7em 0.7em;
  border-radius: 1.2em;
  background: var(--glass);
  backdrop-filter: blur(3em) saturate(1.6);
  -webkit-backdrop-filter: blur(3em) saturate(1.6);
  box-shadow:
    0 0 0 1px var(--edge),
    inset 0 1px 0 rgb(255 255 255 / 0.06),
    0 2.4em 5em -1em rgb(0 0 0 / 0.7);
}
.po-now {
  display: grid;
  grid-template-columns: 5.4em 1fr;
  gap: 1.2em;
  align-items: center;
  padding: 0 0.6em;
}
.po-cover {
  width: 5.4em;
  border-radius: 0.6em;
}
.po-title {
  font-size: 1.35em;
  font-weight: 600;
}
.po-artist {
  margin-top: 0.15em;
  font-size: 1.15em;
  color: rgb(255 255 255 / 0.6);
}
.po-prog {
  padding: 1.3em 0.6em 0;
}
.po-prog .line {
  display: block;
  height: 0.28em;
}
.po-ctrls {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 2.6em;
  padding: 1em 0 0.6em;
  font-size: 1.6em;
}
.po-play {
  width: 1.25em !important;
  height: 1.25em !important;
}
.sep {
  height: 1px;
  margin: 0.6em 0.6em;
  background: rgb(255 255 255 / 0.1);
}
.item {
  display: flex;
  align-items: center;
  gap: 0.5em;
  padding: 0.5em 0.6em 0.5em 2.3em;
  border-radius: 0.5em;
  font-size: 1.2em;
  position: relative;
}
.item:first-of-type {
  background: rgb(255 255 255 / 0.1);
}
.tick {
  position: absolute;
  left: 0.6em;
  width: 1em !important;
  height: 1em !important;
}

/* Notification */
.toast {
  position: absolute;
  right: 1.4em;
  top: 4.4em;
  width: 23.5em;
  display: grid;
  grid-template-columns: 2.8em 1fr 3.6em;
  gap: 0.9em;
  align-items: center;
  padding: 1.1em;
  border-radius: 1.6em;
  background: var(--glass);
  backdrop-filter: blur(3em) saturate(1.6);
  -webkit-backdrop-filter: blur(3em) saturate(1.6);
  box-shadow:
    0 0 0 1px var(--edge),
    0 2em 4em -1em rgb(0 0 0 / 0.6);
}
.t-app {
  display: grid;
  place-items: center;
  width: 2.8em;
  height: 2.8em;
  border-radius: 0.7em;
  background: #f4f4f5;
  color: #09090b;
  font-size: 1em;
}
.t-app .icon {
  width: 1.75em;
  height: 1.75em;
}
.t-text {
  display: grid;
  min-width: 0;
}
.t-head {
  display: flex;
  justify-content: space-between;
  gap: 0.6em;
  white-space: nowrap;
  font-size: 0.95em;
  color: rgb(255 255 255 / 0.5);
}
.t-title {
  margin-top: 0.2em;
  font-size: 1.2em;
  font-weight: 600;
}
.t-artist {
  font-size: 1.1em;
  color: rgb(255 255 255 / 0.62);
}
.t-cover {
  width: 3.6em;
  border-radius: 0.5em;
}

/* Dock */
.dock {
  position: absolute;
  left: 50%;
  bottom: 1.2em;
  transform: translateX(-50%);
  display: flex;
  gap: 0.8em;
  padding: 0.8em;
  border-radius: 2em;
  background: rgb(40 40 46 / 0.45);
  backdrop-filter: blur(2.5em) saturate(1.5);
  -webkit-backdrop-filter: blur(2.5em) saturate(1.5);
  box-shadow:
    0 0 0 1px var(--edge),
    inset 0 1px 0 rgb(255 255 255 / 0.06);
}
.tile {
  position: relative;
  display: grid;
  place-items: center;
  width: 5em;
  height: 5em;
  border-radius: 1.2em;
  background: linear-gradient(180deg, #2c2c32, #1b1b1f);
  box-shadow: inset 0 0 0 1px rgb(255 255 255 / 0.07);
  color: rgb(255 255 255 / 0.78);
}
.tile .icon {
  width: 2.4em;
  height: 2.4em;
}
.tile.app {
  background: #f4f4f5;
  color: #09090b;
}
.tile.app::after {
  content: "";
  position: absolute;
  bottom: -0.55em;
  width: 0.4em;
  height: 0.4em;
  border-radius: 50%;
  background: rgb(255 255 255 / 0.8);
}

/* Motion */
.swap-enter-active,
.swap-leave-active {
  transition:
    opacity 0.45s ease,
    filter 0.45s ease;
}
.swap-enter-from,
.swap-leave-to {
  opacity: 0;
  filter: blur(0.6em);
}
.row-move,
.row-enter-active,
.row-leave-active {
  transition:
    transform 0.6s cubic-bezier(0.2, 0.8, 0.2, 1),
    opacity 0.4s ease;
}
.row-enter-from,
.row-leave-to {
  opacity: 0;
  transform: translateY(1.2em);
}
.row-leave-active {
  position: absolute;
}
.toast-enter-active {
  transition:
    transform 0.6s cubic-bezier(0.2, 0.9, 0.25, 1.15),
    opacity 0.3s ease;
}
.toast-leave-active {
  transition:
    transform 0.4s ease-in,
    opacity 0.4s ease-in;
}
.toast-enter-from {
  transform: translateX(calc(100% + 2em));
}
.toast-leave-to {
  transform: translateX(calc(100% + 2em));
  opacity: 0;
}
.paused .eq i,
.paused .line i {
  animation-play-state: paused;
}

/* Below a laptop-sized screen, show only the right of the desktop, larger:
   the menu bar, its open menu and the notification. */
@container (max-width: 1000px) {
  .scene {
    font-size: calc(100cqi / 55);
    height: 40em;
    margin-left: -75em;
  }
  .window,
  .dock {
    display: none;
  }
}

@media (max-width: 640px) {
  .scene-frame {
    padding: 6px;
    border-radius: 18px;
  }
  .scene-wrap {
    border-radius: 12px;
  }
}
@media (prefers-reduced-motion: reduce) {
  .scene-frame,
  .scene * {
    animation: none !important;
    transition: none !important;
  }
  .line i {
    transform: scaleX(0.36);
  }
}
</style>
