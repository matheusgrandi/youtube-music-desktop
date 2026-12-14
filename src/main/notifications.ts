import { Notification, nativeImage, net } from "electron";
import type { PlayerState } from "../shared/player";

function sameTrack(a: PlayerState, b: PlayerState): boolean {
  return a.title === b.title && a.artist === b.artist && a.album === b.album;
}

/** True when `next` is a different track from `previous`; pure so it can be tested. */
export function isTrackChange(
  previous: PlayerState | null,
  next: PlayerState | null,
): boolean {
  if (!next) return false;
  return !previous || !sameTrack(previous, next);
}

async function loadArtwork(url: string | null) {
  if (!url) return undefined;
  try {
    const response = await net.fetch(url);
    if (!response.ok) return undefined;
    const image = nativeImage.createFromBuffer(
      Buffer.from(await response.arrayBuffer()),
    );
    return image.isEmpty() ? undefined : image;
  } catch {
    return undefined;
  }
}

/**
 * Shows a native notification on each real track change. `isEnabled` is the
 * single switch, read on every change so the settings can flip it live.
 */
export function createTrackNotifier(
  isEnabled: () => boolean = () => true,
): (state: PlayerState | null) => void {
  let previous: PlayerState | null = null;
  return (state) => {
    const changed = isTrackChange(previous, state);
    previous = state;
    if (!state || !changed || !isEnabled()) return;
    void loadArtwork(state.artwork).then((icon) => {
      if (!Notification.isSupported()) return;
      new Notification({
        title: state.title,
        body: state.artist,
        icon,
        silent: true,
      }).show();
    });
  };
}
