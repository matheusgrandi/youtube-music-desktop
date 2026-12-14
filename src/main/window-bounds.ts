import type { WindowBounds } from "./settings";

export interface Size {
  width: number;
  height: number;
}

export interface PlacedBounds extends Size {
  x?: number;
  y?: number;
}

// How much of the window must be on a screen for the user to be able to grab it.
const MIN_VISIBLE_WIDTH = 100;
const MIN_VISIBLE_HEIGHT = 50;

function overlap(a: WindowBounds, b: WindowBounds): Size {
  return {
    width: Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x),
    height: Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y),
  };
}

export function isVisibleOnAnyDisplay(
  bounds: WindowBounds,
  displays: readonly WindowBounds[],
): boolean {
  return displays.some((display) => {
    const o = overlap(bounds, display);
    return o.width >= MIN_VISIBLE_WIDTH && o.height >= MIN_VISIBLE_HEIGHT;
  });
}

// Returns the saved bounds when they are usable and on a connected screen.
// Otherwise returns the default size without a position, so the system opens
// the window on the main screen.
export function resolveWindowBounds(
  saved: WindowBounds | null,
  displays: readonly WindowBounds[],
  defaults: Size,
): PlacedBounds {
  if (
    !saved ||
    saved.width <= 0 ||
    saved.height <= 0 ||
    !isVisibleOnAnyDisplay(saved, displays)
  ) {
    return { width: defaults.width, height: defaults.height };
  }
  return { ...saved };
}
