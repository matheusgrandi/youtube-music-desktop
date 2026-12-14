import { describe, expect, it, vi } from "vitest";

vi.mock("electron", () => ({}));

import { isTrackChange } from "../src/main/notifications";
import type { PlayerState } from "../src/shared/player";

const song: PlayerState = {
  title: "Song",
  artist: "Artist",
  album: "Album",
  artwork: "https://example.com/a.jpg",
  playing: true,
};

describe("isTrackChange", () => {
  it("is a change when the first track appears", () => {
    expect(isTrackChange(null, song)).toBe(true);
  });

  it("is a change when the title differs", () => {
    expect(isTrackChange(song, { ...song, title: "Other" })).toBe(true);
  });

  it("is a change when only the artist differs", () => {
    expect(isTrackChange(song, { ...song, artist: "Other" })).toBe(true);
  });

  it("is not a change on pause or resume", () => {
    expect(isTrackChange(song, { ...song, playing: false })).toBe(false);
    expect(
      isTrackChange({ ...song, playing: false }, { ...song, playing: true }),
    ).toBe(false);
  });

  it("is not a change when only the artwork updates", () => {
    expect(isTrackChange(song, { ...song, artwork: null })).toBe(false);
  });

  it("is not a change when the player goes away", () => {
    expect(isTrackChange(song, null)).toBe(false);
  });
});
