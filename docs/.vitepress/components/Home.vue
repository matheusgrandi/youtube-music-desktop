<script setup lang="ts">
import { withBase } from "vitepress";
import { onBeforeUnmount, onMounted, ref } from "vue";
import { RELEASES, REPO, SPONSOR } from "../lib/platform";
import { loadRelease, version } from "../lib/release";
import DesktopScene from "./DesktopScene.vue";
import DownloadButton from "./DownloadButton.vue";
import DownloadLinks from "./DownloadLinks.vue";
import Icon from "./Icon.vue";
import MediaKeys from "./MediaKeys.vue";

const details = [
  {
    title: "Close to tray",
    text: "Closing the window keeps the music playing. Quit from the menu bar when you're done.",
  },
  {
    title: "Launch at login",
    text: "Starts with your computer if you want it to, ready before you reach for it.",
  },
  {
    title: "Notifications",
    text: "A short note when the song changes. Turn it off from the menu bar.",
  },
  {
    title: "Remembers your window",
    text: "Opens where you left it, at the size you left it.",
  },
  {
    title: "Stays signed in",
    text: "Sign in with Google once. The session stays on your computer.",
  },
  {
    title: "Update notices",
    text: "Tells you when a new version is on GitHub. Nothing installs itself.",
  },
];

// Sections fade in once as they scroll into view. Without JavaScript, or with
// reduced motion, they are simply there.
const root = ref<HTMLElement | null>(null);
const ready = ref(false);
let observer: IntersectionObserver | undefined;

onMounted(() => {
  loadRelease();
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  observer = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        e.target.classList.add("in");
        observer?.unobserve(e.target);
      }
    },
    { rootMargin: "0px 0px -12% 0px" },
  );
  for (const el of root.value?.querySelectorAll(".reveal") ?? [])
    observer.observe(el);
  ready.value = true;
});

onBeforeUnmount(() => observer?.disconnect());
</script>

<template>
  <div ref="root" class="home" :class="{ ready }">
    <div class="beam" aria-hidden="true" />

    <header class="hero wrap">
      <a class="pill" :href="RELEASES">
        <span class="dot" />
        {{ version ? `${version} is out` : "Latest release" }}
        <span class="pill-sep" />
        Release notes <Icon name="arrow-right" />
      </a>
      <h1>YouTube Music,<br /><em>at home</em> on your desktop.</h1>
      <p class="lede">
        Its own window, your keyboard's media keys, a player in the menu bar and
        a quiet note when the song changes. Sign in once and keep listening.
      </p>
      <DownloadButton />
    </header>

    <div class="scene-slot">
      <DesktopScene />
    </div>

    <section class="wrap controls reveal" aria-labelledby="controls-title">
      <div class="copy">
        <p class="eyebrow">Controls</p>
        <h2 id="controls-title">Play, pause and skip without looking.</h2>
        <p>
          The media keys on your keyboard reach the app even when its window is
          closed. The song shows up where your system puts music: Now Playing on
          macOS, the media controls on Windows, and any MPRIS player on Linux.
        </p>
        <p class="hint">These keys work here too.</p>
      </div>
      <MediaKeys />
    </section>

    <section class="wrap details reveal" aria-labelledby="details-title">
      <p class="eyebrow">Details</p>
      <h2 id="details-title">Built to stay out of your way.</h2>
      <dl>
        <div v-for="d in details" :key="d.title">
          <dt>{{ d.title }}</dt>
          <dd>{{ d.text }}</dd>
        </div>
      </dl>
    </section>

    <section id="get" class="wrap get reveal" aria-labelledby="get-title">
      <p class="eyebrow">Download</p>
      <h2 id="get-title">Get it for your computer.</h2>
      <DownloadLinks />
      <div v-if="SPONSOR" class="support">
        <p>
          <strong>Free and open source, made in spare time.</strong>
          If it earns a place on your desktop, you can help keep it going.
        </p>
        <a :href="SPONSOR" class="sponsor"><Icon name="heart" />Sponsor</a>
      </div>
    </section>

    <footer class="footer">
      <div class="wrap foot-top">
        <div class="brand">
          <img :src="withBase('/mark.svg')" alt="" width="28" height="28" />
          <span>YouTube Music Desktop</span>
        </div>
        <nav aria-label="Footer">
          <div>
            <p>App</p>
            <a :href="withBase('/download')">Download</a>
            <a :href="withBase('/install')">Install notes</a>
            <a :href="withBase('/faq')">FAQ</a>
            <a :href="RELEASES">Release notes</a>
          </div>
          <div>
            <p>Project</p>
            <a :href="REPO">Source code</a>
            <a :href="`${REPO}/issues`">Report a problem</a>
            <a :href="`${REPO}/blob/main/CONTRIBUTING.md`">Contribute</a>
            <a :href="`${REPO}/blob/main/LICENSE`">MIT license</a>
            <a v-if="SPONSOR" :href="SPONSOR">Sponsor</a>
          </div>
        </nav>
      </div>
      <p class="wrap legal">
        An independent, open source project. Not affiliated with or endorsed by
        Google or YouTube. YouTube Music is a trademark of Google LLC.
      </p>
    </footer>
  </div>
</template>

<style scoped>
.home {
  position: relative;
  overflow-x: clip;
  color: var(--paper);
}
.wrap {
  width: 100%;
  max-width: 1120px;
  margin-inline: auto;
  padding-inline: 24px;
}

/* A soft light falling from the top left, behind the headline. */
.beam {
  position: absolute;
  top: -260px;
  left: 50%;
  width: 1500px;
  height: 900px;
  margin-left: -980px;
  pointer-events: none;
  background:
    radial-gradient(closest-side, rgb(255 255 255 / 0.09), transparent),
    conic-gradient(from 200deg at 40% 20%, transparent 0deg, rgb(255 255 255 / 0.05) 25deg, transparent 50deg);
  filter: blur(30px);
}

/* Hero */
.hero {
  position: relative;
  padding-top: 112px;
}
.pill {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  height: 30px;
  padding: 0 12px;
  border-radius: 999px;
  font-size: 13px;
  color: var(--mist);
  background: rgb(255 255 255 / 0.03);
  box-shadow: inset 0 0 0 1px var(--line);
  transition: color 0.2s ease;
}
.pill:hover {
  color: var(--paper);
}
.pill .icon {
  width: 13px;
  height: 13px;
}
.dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #4ade80;
  box-shadow: 0 0 10px #4ade80;
}
.pill-sep {
  width: 1px;
  height: 12px;
  background: var(--line-2);
}
h1 {
  margin: 28px 0 0;
  font-family: var(--font-display);
  font-weight: 380;
  font-size: clamp(48px, 7.2vw, 100px);
  line-height: 1;
  letter-spacing: -0.03em;
  background: linear-gradient(180deg, #fff 35%, rgb(255 255 255 / 0.6));
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  padding-bottom: 0.08em;
}
h1 em {
  font-style: italic;
  letter-spacing: -0.02em;
}
.lede {
  max-width: 34rem;
  margin: 28px 0 36px;
  font-size: 18px;
  line-height: 29px;
  color: var(--mist);
}
/* The desktop spans the page, up to a 14-inch MacBook Pro screen (1512px)
   plus its bezel. */
.scene-slot {
  width: min(100% - 48px, 1532px);
  margin: 88px auto 0;
}

/* Shared section type */
section {
  padding-top: 168px;
}
.eyebrow {
  margin: 0 0 18px;
  font-family: var(--font-mono);
  font-size: 12px;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--dim);
}
h2 {
  margin: 0;
  font-family: var(--font-display);
  font-weight: 400;
  font-size: clamp(36px, 4.6vw, 56px);
  line-height: 1.05;
  letter-spacing: -0.025em;
  color: var(--paper);
}

/* Controls */
.controls {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: center;
  gap: 56px 72px;
}
.controls .copy p:not(.eyebrow) {
  max-width: 31rem;
  margin: 22px 0 0;
  font-size: 16px;
  line-height: 26px;
  color: var(--mist);
}
.controls .copy p.hint {
  margin-top: 14px;
  font-family: var(--font-mono);
  font-size: 12px;
  color: var(--dim);
}

/* Details */
.details dl {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0 48px;
  margin: 56px 0 0;
}
.details dl > div {
  padding: 22px 0 30px;
  border-top: 1px solid var(--line);
}
.details dt {
  font-size: 15px;
  font-weight: 500;
  color: var(--paper);
}
.details dd {
  margin: 8px 0 0;
  font-size: 14.5px;
  line-height: 23px;
  color: var(--mist);
}

/* Download */
.get h2 {
  margin-bottom: 44px;
}

/* Support */
.support {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px 32px;
  flex-wrap: wrap;
  margin-top: 56px;
  padding: 22px 24px;
  border-radius: 14px;
  box-shadow: inset 0 0 0 1px var(--line);
  background: radial-gradient(120% 160% at 0% 0%, rgb(255 255 255 / 0.04), transparent 60%);
}
.support p {
  margin: 0;
  max-width: 40rem;
  font-size: 14.5px;
  line-height: 23px;
  color: var(--mist);
}
.support strong {
  font-weight: 500;
  color: var(--paper);
}
.sponsor {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  height: 36px;
  padding: 0 16px 0 14px;
  border-radius: 999px;
  font-size: 13.5px;
  font-weight: 500;
  color: var(--paper);
  box-shadow: inset 0 0 0 1px var(--line-2);
  transition: background 0.2s ease;
}
.sponsor:hover {
  background: rgb(255 255 255 / 0.06);
}
.sponsor .icon {
  width: 15px;
  height: 15px;
  color: #f472b6;
}

/* Footer */
.footer {
  margin-top: 168px;
  padding: 56px 0 40px;
  border-top: 1px solid var(--line);
}
.foot-top {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 40px;
  flex-wrap: wrap;
}
.brand {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 15px;
  font-weight: 500;
}
.footer nav {
  display: flex;
  gap: 72px;
}
.footer nav div {
  display: grid;
  gap: 10px;
  align-content: start;
}
.footer nav p {
  margin: 0 0 4px;
  font-family: var(--font-mono);
  font-size: 11.5px;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--dim);
}
.footer nav a {
  font-size: 14px;
  color: var(--mist);
  transition: color 0.2s ease;
}
.footer nav a:hover {
  color: var(--paper);
}
.legal {
  margin-top: 56px;
  font-size: 12.5px;
  line-height: 20px;
  color: var(--dim);
}

/* Scroll reveal, only once JavaScript is running. */
.ready .reveal {
  opacity: 0;
  transform: translateY(24px);
  transition:
    opacity 0.9s ease,
    transform 0.9s cubic-bezier(0.2, 0.8, 0.2, 1);
}
.ready .reveal.in {
  opacity: 1;
  transform: none;
}

@media (max-width: 900px) {
  .controls {
    grid-template-columns: 1fr;
  }
  .details dl {
    grid-template-columns: 1fr 1fr;
  }
}
@media (max-width: 640px) {
  .hero {
    padding-top: 64px;
  }
  .lede {
    font-size: 17px;
    line-height: 27px;
  }
  .scene-slot {
    margin-top: 56px;
  }
  section {
    padding-top: 112px;
  }
  .details dl {
    grid-template-columns: 1fr;
  }
  .footer {
    margin-top: 112px;
  }
  .footer nav {
    gap: 48px;
  }
}
</style>
