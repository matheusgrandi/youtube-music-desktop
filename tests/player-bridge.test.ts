import { describe, expect, it, vi } from "vitest";
import {
  createPlayerBridge,
  type DocumentLike,
  parseByline,
  parseMediaSession,
  readPlayerState,
  runCommand,
  SELECTORS,
} from "../src/preload/player-bridge";

const session = {
  metadata: {
    title: "Song",
    artist: "Artist",
    album: "Album",
    artwork: [
      { src: "small.jpg", sizes: "96x96" },
      { src: "big.jpg", sizes: "512x512" },
    ],
  },
  playbackState: "playing",
};

function fakeDoc(
  els: Record<
    string,
    { text?: string; src?: string; label?: string; paused?: boolean }
  >,
) {
  const clicks: string[] = [];
  const doc: DocumentLike = {
    querySelector(selector) {
      const e = els[selector];
      if (!e) return null;
      return {
        textContent: e.text ?? null,
        src: e.src,
        paused: e.paused,
        getAttribute: (n) =>
          n === "aria-label" ? (e.label ?? null) : (e.src ?? null),
        click: () => clicks.push(selector),
      };
    },
  };
  return { doc, clicks };
}

const pageMarkup = {
  [SELECTORS.title]: { text: " Page Song " },
  [SELECTORS.byline]: { text: "Page Artist • Page Album • 2020" },
  [SELECTORS.artwork]: { src: "page.jpg" },
  [SELECTORS.playPause]: { label: "Pause" },
};

describe("Media Session (primary path)", () => {
  it("reads track, largest artwork and playing state", () => {
    expect(parseMediaSession(session)).toEqual({
      title: "Song",
      artist: "Artist",
      album: "Album",
      artwork: "big.jpg",
      playing: true,
    });
  });

  it("reports paused and returns null without metadata", () => {
    expect(
      parseMediaSession({ ...session, playbackState: "paused" })?.playing,
    ).toBe(false);
    expect(parseMediaSession({ metadata: null })).toBeNull();
    expect(parseMediaSession(undefined)).toBeNull();
  });

  it("is preferred over the page", () => {
    const { doc } = fakeDoc(pageMarkup);
    expect(readPlayerState(doc, session)?.title).toBe("Song");
  });
});

describe("page markup (fallback path)", () => {
  it("parses the byline", () => {
    expect(parseByline("A • B • 2020")).toEqual({ artist: "A", album: "B" });
    expect(parseByline(null)).toEqual({ artist: "", album: "" });
  });

  it("is used when Media Session data is absent", () => {
    const { doc } = fakeDoc(pageMarkup);
    expect(readPlayerState(doc, { metadata: null })).toEqual({
      title: "Page Song",
      artist: "Page Artist",
      album: "Page Album",
      artwork: "page.jpg",
      playing: true,
    });
  });

  it("reads paused from the button label and the video element", () => {
    const paused = fakeDoc({
      ...pageMarkup,
      [SELECTORS.playPause]: { label: "Play" },
    });
    expect(readPlayerState(paused.doc, undefined)?.playing).toBe(false);
    const video = fakeDoc({
      ...pageMarkup,
      [SELECTORS.video]: { paused: true },
    });
    expect(readPlayerState(video.doc, undefined)?.playing).toBe(false);
  });

  it("fills fields missing from Media Session", () => {
    const { doc } = fakeDoc({
      ...pageMarkup,
      [SELECTORS.title]: { text: "Song" },
    });
    const partial = { metadata: { title: "Song" }, playbackState: "paused" };
    expect(readPlayerState(doc, partial)).toMatchObject({
      title: "Song",
      artist: "Page Artist",
      album: "Page Album",
      artwork: "page.jpg",
      playing: false,
    });
  });

  it("returns null when nothing is playing", () => {
    expect(readPlayerState(fakeDoc({}).doc, undefined)).toBeNull();
  });
});

describe("commands", () => {
  it("next and previous click their buttons", () => {
    const { doc, clicks } = fakeDoc({
      [SELECTORS.next]: {},
      [SELECTORS.previous]: {},
    });
    expect(runCommand(doc, "next")).toBe(true);
    expect(runCommand(doc, "previous")).toBe(true);
    expect(clicks).toEqual([SELECTORS.next, SELECTORS.previous]);
  });

  it("pause clicks play/pause only while playing", () => {
    const playing = fakeDoc(pageMarkup);
    runCommand(playing.doc, "pause");
    expect(playing.clicks).toEqual([SELECTORS.playPause]);
    runCommand(playing.doc, "play");
    expect(playing.clicks).toHaveLength(1);
  });

  it("play clicks play/pause while paused", () => {
    const paused = fakeDoc({
      ...pageMarkup,
      [SELECTORS.playPause]: { label: "Play" },
    });
    runCommand(paused.doc, "play");
    expect(paused.clicks).toEqual([SELECTORS.playPause]);
  });

  it("returns false when the control is missing", () => {
    expect(runCommand(fakeDoc({}).doc, "next")).toBe(false);
  });
});

describe("change reporting", () => {
  it("notifies only when the state changes", () => {
    const onChange = vi.fn();
    const live = { ...session, metadata: { ...session.metadata } };
    const bridge = createPlayerBridge({
      doc: fakeDoc({}).doc,
      mediaSession: live,
      onChange,
    });
    bridge.poll();
    bridge.poll();
    expect(onChange).toHaveBeenCalledTimes(1);
    live.playbackState = "paused";
    bridge.poll();
    expect(onChange).toHaveBeenCalledTimes(2);
    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ playing: false }),
    );
    live.metadata.title = "Next Song";
    bridge.poll();
    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ title: "Next Song" }),
    );
  });

  it("polls on an interval after start", () => {
    vi.useFakeTimers();
    const onChange = vi.fn();
    const live = { ...session };
    const bridge = createPlayerBridge({
      doc: fakeDoc({}).doc,
      mediaSession: live,
      onChange,
    });
    bridge.start();
    live.playbackState = "paused";
    vi.advanceTimersByTime(1000);
    bridge.stop();
    expect(onChange).toHaveBeenCalledTimes(2);
    vi.useRealTimers();
  });
});
