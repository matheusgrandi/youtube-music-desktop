import { describe, expect, it } from "vitest";
import {
  isVisibleOnAnyDisplay,
  resolveWindowBounds,
} from "../src/main/window-bounds";

const main = { x: 0, y: 0, width: 1920, height: 1080 };
const second = { x: 1920, y: 0, width: 1280, height: 720 };
const defaults = { width: 1200, height: 800 };

describe("resolveWindowBounds", () => {
  it("restores bounds that are on a screen", () => {
    const saved = { x: 100, y: 50, width: 900, height: 600 };
    expect(resolveWindowBounds(saved, [main], defaults)).toEqual(saved);
  });

  it("restores bounds on a second screen", () => {
    const saved = { x: 2000, y: 100, width: 800, height: 500 };
    expect(resolveWindowBounds(saved, [main, second], defaults)).toEqual(saved);
  });

  it("falls back to the default size when the screen is gone", () => {
    const saved = { x: 2000, y: 100, width: 800, height: 500 };
    expect(resolveWindowBounds(saved, [main], defaults)).toEqual(defaults);
  });

  it("falls back when nothing is saved", () => {
    expect(resolveWindowBounds(null, [main], defaults)).toEqual(defaults);
  });

  it("falls back when the size is not positive", () => {
    const saved = { x: 0, y: 0, width: 0, height: 500 };
    expect(resolveWindowBounds(saved, [main], defaults)).toEqual(defaults);
  });

  it("falls back when only a sliver is on screen", () => {
    const saved = { x: 1900, y: 0, width: 800, height: 500 };
    expect(resolveWindowBounds(saved, [main], defaults)).toEqual(defaults);
  });
});

describe("isVisibleOnAnyDisplay", () => {
  it("is false with no displays", () => {
    expect(isVisibleOnAnyDisplay(main, [])).toBe(false);
  });

  it("is true when partly off screen but enough is visible", () => {
    const b = { x: -400, y: -10, width: 800, height: 600 };
    expect(isVisibleOnAnyDisplay(b, [main])).toBe(true);
  });
});
