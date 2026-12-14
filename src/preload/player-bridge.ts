import type { PlayerCommand, PlayerState } from "../shared/player";

// Every page selector lives here, so a YouTube UI change is a one-place fix.
export const SELECTORS = {
  title: ".title.ytmusic-player-bar",
  byline: ".byline.ytmusic-player-bar",
  artwork: "img.image.ytmusic-player-bar, .middle-controls img",
  video: "video",
  playPause: "#play-pause-button",
  next: ".next-button",
  previous: ".previous-button",
} as const;

export interface MediaMetadataLike {
  title?: string;
  artist?: string;
  album?: string;
  artwork?: ReadonlyArray<{ src: string; sizes?: string }>;
}

export interface MediaSessionLike {
  metadata?: MediaMetadataLike | null;
  playbackState?: string;
}

interface ElementLike {
  textContent: string | null;
  getAttribute(name: string): string | null;
  click?(): void;
  src?: string;
  paused?: boolean;
  pause?(): void;
  play?(): unknown;
}

export interface DocumentLike {
  querySelector(selector: string): ElementLike | null;
}

function clean(text: string | null | undefined): string {
  return (text ?? "").replace(/\s+/g, " ").trim();
}

function pixelSize(sizes: string | undefined): number {
  const match = /^(\d+)x\d+/.exec(sizes ?? "");
  return match ? Number(match[1]) : 0;
}

/** Picks the largest artwork the page offers. */
export function pickArtwork(
  artwork: MediaMetadataLike["artwork"],
): string | null {
  if (!artwork || artwork.length === 0) return null;
  let best = artwork[0];
  for (const item of artwork) {
    if (pixelSize(item.sizes) > pixelSize(best.sizes)) best = item;
  }
  return best.src || null;
}

/** Primary path: the standard Media Session. Null when it has no title. */
export function parseMediaSession(
  session: MediaSessionLike | undefined,
): PlayerState | null {
  const meta = session?.metadata;
  if (!meta || !clean(meta.title)) return null;
  return {
    title: clean(meta.title),
    artist: clean(meta.artist),
    album: clean(meta.album),
    artwork: pickArtwork(meta.artwork),
    playing: session?.playbackState === "playing",
  };
}

/** The player bar byline reads "Artist • Album • Year". */
export function parseByline(text: string | null | undefined): {
  artist: string;
  album: string;
} {
  const [artist = "", album = ""] = clean(text)
    .split("•")
    .map((part) => part.trim());
  return { artist, album };
}

/** Fallback path: read the player bar markup. Null when no track is shown. */
export function parseDom(doc: DocumentLike): PlayerState | null {
  const title = clean(doc.querySelector(SELECTORS.title)?.textContent);
  if (!title) return null;
  const { artist, album } = parseByline(
    doc.querySelector(SELECTORS.byline)?.textContent,
  );
  const image = doc.querySelector(SELECTORS.artwork);
  const video = doc.querySelector(SELECTORS.video);
  const label =
    doc.querySelector(SELECTORS.playPause)?.getAttribute("aria-label") ?? "";
  // The button label names the action it will take, so "Pause" means playing.
  const playing = video ? video.paused === false : /pause/i.test(label);
  return {
    title,
    artist,
    album,
    artwork: image?.src || image?.getAttribute("src") || null,
    playing,
  };
}

export function readPlayerState(
  doc: DocumentLike,
  session: MediaSessionLike | undefined,
): PlayerState | null {
  const fromSession = parseMediaSession(session);
  if (!fromSession) return parseDom(doc);
  // Media Session sometimes lacks fields; fill the gaps from the page.
  if (fromSession.artist && fromSession.album && fromSession.artwork)
    return fromSession;
  const fromDom = parseDom(doc);
  if (!fromDom || fromDom.title !== fromSession.title) return fromSession;
  return {
    ...fromSession,
    artist: fromSession.artist || fromDom.artist,
    album: fromSession.album || fromDom.album,
    artwork: fromSession.artwork ?? fromDom.artwork,
  };
}

export function sameState(
  a: PlayerState | null,
  b: PlayerState | null,
): boolean {
  if (a === b) return true;
  if (!a || !b) return false;
  return (
    a.title === b.title &&
    a.artist === b.artist &&
    a.album === b.album &&
    a.artwork === b.artwork &&
    a.playing === b.playing
  );
}

/** Triggers the page action for a command. Returns false if the control is missing. */
export function runCommand(doc: DocumentLike, command: PlayerCommand): boolean {
  const selector =
    command === "next"
      ? SELECTORS.next
      : command === "previous"
        ? SELECTORS.previous
        : null;
  if (selector) {
    const button = doc.querySelector(selector);
    button?.click?.();
    return Boolean(button);
  }
  const state = readPlayerState(doc, undefined);
  const playing = state?.playing ?? false;
  if (playing === (command === "play")) return true; // already in the wanted state
  const button = doc.querySelector(SELECTORS.playPause);
  button?.click?.();
  return Boolean(button);
}

export interface PlayerBridge {
  getState(): PlayerState | null;
  send(command: PlayerCommand): boolean;
  /** Re-reads the page and reports when the state changed. */
  poll(): void;
  start(): void;
  stop(): void;
}

export interface BridgeOptions {
  doc: DocumentLike;
  mediaSession?: MediaSessionLike;
  onChange: (state: PlayerState | null) => void;
  pollMs?: number;
}

export function createPlayerBridge(options: BridgeOptions): PlayerBridge {
  const { doc, mediaSession, onChange, pollMs = 1000 } = options;
  let last: PlayerState | null = null;
  let timer: ReturnType<typeof setInterval> | undefined;

  const poll = () => {
    const next = readPlayerState(doc, mediaSession);
    if (sameState(last, next)) return;
    last = next;
    onChange(next);
  };

  return {
    getState: () => readPlayerState(doc, mediaSession),
    send: (command) => runCommand(doc, command),
    poll,
    start() {
      if (timer) return;
      poll();
      timer = setInterval(poll, pollMs);
    },
    stop() {
      if (timer) clearInterval(timer);
      timer = undefined;
    },
  };
}
