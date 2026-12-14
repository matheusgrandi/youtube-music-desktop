import { computed, reactive } from "vue";

// Made-up tracks for the illustrations. Each cover is drawn in CSS from its
// palette, so the page ships no artwork and shows no real albums.
export type Cover = "moon" | "sun" | "waves" | "orbs";

export interface Track {
  title: string;
  artist: string;
  album: string;
  length: string;
  cover: Cover;
  colors: [string, string, string];
}

export const tracks: Track[] = [
  {
    title: "Midnight Static",
    artist: "The Paper Lanterns",
    album: "Low Light Hours",
    length: "3:51",
    cover: "moon",
    colors: ["#6d5bff", "#ff7ab6", "#1a1033"],
  },
  {
    title: "Sodium Lights",
    artist: "Harbor FM",
    album: "Night Shift",
    length: "4:12",
    cover: "sun",
    colors: ["#ff8a3d", "#ffd166", "#2a0e05"],
  },
  {
    title: "Low Tide Radio",
    artist: "Pale Coast",
    album: "Salt & Signal",
    length: "3:28",
    cover: "waves",
    colors: ["#00c2a8", "#2e86ff", "#04131a"],
  },
  {
    title: "Afterglow Avenue",
    artist: "Nadia Vale",
    album: "Neon Weather",
    length: "3:05",
    cover: "orbs",
    colors: ["#ff5f6d", "#9b5cff", "#12060a"],
  },
];

// One shared player for the whole page: the media keys below the hero drive
// the desktop scene in it. `changes` counts track changes made after load, so
// the scene only shows a notification for a real change.
export const player = reactive({ index: 0, playing: true, changes: 0 });

export const current = computed(() => tracks[player.index]);

export function upNext(count: number): Track[] {
  return Array.from(
    { length: count },
    (_, i) => tracks[(player.index + 1 + i) % tracks.length],
  );
}

export function next() {
  player.index = (player.index + 1) % tracks.length;
  player.playing = true;
  player.changes++;
}

export function previous() {
  player.index = (player.index - 1 + tracks.length) % tracks.length;
  player.playing = true;
  player.changes++;
}

export function togglePlay() {
  player.playing = !player.playing;
}
