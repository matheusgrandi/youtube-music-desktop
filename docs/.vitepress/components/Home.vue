<script setup lang="ts">
import { withBase } from "vitepress";
import { onMounted } from "vue";
import DownloadButton from "./DownloadButton.vue";

const GITHUB = "https://github.com/matheusgrandi/youtube-music-desktop";

const features = [
  {
    title: "Media keys and Now Playing",
    text: "Play, pause and skip from your keyboard, and see the track in the system Now Playing controls.",
    icon: "M9 18V5l12-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm12-2a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z",
  },
  {
    title: "Menu bar and tray",
    text: "A small menu with the current track and playback controls, always one click away.",
    icon: "M3 4h18v4H3zM7 12h10M9 16h6M11 20h2",
  },
  {
    title: "Notifications",
    text: "A quiet notification when the track changes, so you know what is playing.",
    icon: "M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9ZM10.3 21a1.9 1.9 0 0 0 3.4 0",
  },
  {
    title: "Close to tray, launch at login",
    text: "Close the window and the music keeps playing. Start with your computer if you want.",
    icon: "M12 2v10M18.4 6.6a9 9 0 1 1-12.8 0",
  },
  {
    title: "Update notices",
    text: "The app checks GitHub Releases and tells you when a newer version is out.",
    icon: "M21 12a9 9 0 1 1-3-6.7M21 4v5h-5",
  },
];

onMounted(() => {
  const els = document.querySelectorAll<HTMLElement>(".reveal");
  if (
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
    !("IntersectionObserver" in window)
  ) {
    for (const el of els) el.classList.add("in");
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          io.unobserve(e.target);
        }
      }
    },
    { threshold: 0.12 },
  );
  for (const el of els) io.observe(el);
});
</script>

<template>
  <div class="home">
    <header class="topbar">
      <a class="brand" :href="withBase('/')">
        <img :src="withBase('/icon.png')" alt="" width="28" height="28" />
        <span>YouTube Music Desktop</span>
      </a>
      <nav aria-label="Main">
        <a :href="withBase('/download')">Download</a>
        <a :href="withBase('/install')">Install</a>
        <a :href="withBase('/faq')">FAQ</a>
        <a :href="GITHUB">GitHub</a>
      </nav>
    </header>

    <main>
      <section class="hero">
        <div class="glow" aria-hidden="true"></div>
        <h1>Your music,<br />in its own window.</h1>
        <p class="sub">A desktop app for YouTube Music with media keys, a tray menu and track notifications.</p>
        <DownloadButton />
      </section>

      <section class="stage reveal" aria-label="App preview">
        <div class="window" role="img" aria-label="Mockup of the app window playing a track">
          <div class="chrome"><i></i><i></i><i></i></div>
          <div class="win-body">
            <div class="side">
              <b>Home</b><span>Explore</span><span>Library</span>
            </div>
            <div class="main">
              <div class="art"></div>
              <div class="trk">
                <strong>Midnight Static</strong>
                <span>The Paper Lanterns</span>
              </div>
              <div class="queue">
                <div v-for="n in 3" :key="n" class="row"><em></em><u></u></div>
              </div>
            </div>
          </div>
          <div class="bar">
            <div class="mini"></div>
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M6 5v14l12-7z" fill="currentColor"/></svg>
            <div class="prog"><div></div></div>
            <small>1:24 / 3:51</small>
          </div>
        </div>
        <div class="minis">
          <div class="menu" role="img" aria-label="Mockup of the menu bar dropdown with track and controls">
            <small>Now playing</small>
            <strong>Midnight Static</strong>
            <span>The Paper Lanterns</span>
            <div class="ctl" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="16" height="16"><path d="M6 5v14M18 5v14l-10-7z" fill="none" stroke="currentColor" stroke-width="2"/></svg>
              <svg viewBox="0 0 24 24" width="20" height="20"><path d="M6 5v14l12-7z" fill="currentColor"/></svg>
              <svg viewBox="0 0 24 24" width="16" height="16"><path d="M18 5v14M6 5v14l10-7z" fill="none" stroke="currentColor" stroke-width="2"/></svg>
            </div>
          </div>
          <div class="toast" role="img" aria-label="Mockup of a track change notification">
            <div class="mini"></div>
            <div>
              <strong>Slow Orbit</strong>
              <span>Hollow Coast</span>
            </div>
          </div>
        </div>
      </section>

      <section class="features">
        <h2 class="reveal">Small things, done properly</h2>
        <div class="grid">
          <article v-for="f in features" :key="f.title" class="card reveal">
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path :d="f.icon" /></svg>
            <h3>{{ f.title }}</h3>
            <p>{{ f.text }}</p>
          </article>
        </div>
      </section>

      <section class="callout reveal">
        <p><strong>Heads up:</strong> the builds are not code-signed, so your system may warn you the first time you open them. The <a :href="withBase('/install')">install notes</a> show what to do.</p>
      </section>
    </main>

    <footer>
      <p>MIT license · Not affiliated with Google or YouTube · <a :href="GITHUB">GitHub</a></p>
    </footer>
  </div>
</template>
