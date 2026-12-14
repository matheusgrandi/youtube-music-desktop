import { describe, expect, it } from "vitest";
import { enableFeaturesValue, nowPlayingFrom } from "../src/main/media-session";
import type { PlayerState } from "../src/shared/player";

const song: PlayerState = {
  title: "Song",
  artist: "Artist",
  album: "Album",
  artwork: "https://example.com/a.jpg",
  playing: true,
};

describe("enableFeaturesValue", () => {
  it("lists the media features", () => {
    expect(enableFeaturesValue()).toBe(
      "HardwareMediaKeyHandling,MediaSessionService",
    );
  });

  it("keeps existing features without duplicating", () => {
    expect(enableFeaturesValue("Foo,MediaSessionService")).toBe(
      "Foo,MediaSessionService,HardwareMediaKeyHandling",
    );
  });
});

describe("nowPlayingFrom", () => {
  it("maps a playing track", () => {
    expect(nowPlayingFrom(song)).toEqual({
      title: "Song",
      artist: "Artist",
      album: "Album",
      artwork: [{ src: "https://example.com/a.jpg" }],
      playbackState: "playing",
    });
  });

  it("maps paused and missing artwork", () => {
    const n = nowPlayingFrom({ ...song, playing: false, artwork: null });
    expect(n.playbackState).toBe("paused");
    expect(n.artwork).toEqual([]);
  });

  it("maps no player to an empty session", () => {
    expect(nowPlayingFrom(null).playbackState).toBe("none");
    expect(nowPlayingFrom(null).title).toBe("");
  });
});
