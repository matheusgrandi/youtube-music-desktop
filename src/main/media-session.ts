import type { PlayerState } from "../shared/player";

/**
 * Chromium features that connect the page's own Media Session (which YouTube
 * Music fills in) to the operating system: hardware media keys everywhere,
 * Now Playing on macOS and Windows, and MPRIS on Linux.
 */
export const MEDIA_SESSION_FEATURES = [
  "HardwareMediaKeyHandling",
  "MediaSessionService",
] as const;

/** Value for the `enable-features` switch, keeping features set elsewhere. */
export function enableFeaturesValue(existing = ""): string {
  const features = existing.split(",").filter(Boolean);
  for (const feature of MEDIA_SESSION_FEATURES) {
    if (!features.includes(feature)) features.push(feature);
  }
  return features.join(",");
}

export interface NowPlaying {
  title: string;
  artist: string;
  album: string;
  artwork: Array<{ src: string }>;
  playbackState: "playing" | "paused" | "none";
}

/** Maps the bridge state to what the system Now Playing display shows. */
export function nowPlayingFrom(state: PlayerState | null): NowPlaying {
  if (!state) {
    return {
      title: "",
      artist: "",
      album: "",
      artwork: [],
      playbackState: "none",
    };
  }
  return {
    title: state.title,
    artist: state.artist,
    album: state.album,
    artwork: state.artwork ? [{ src: state.artwork }] : [],
    playbackState: state.playing ? "playing" : "paused",
  };
}
