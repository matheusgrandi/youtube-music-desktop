import { describe, expect, it } from "vitest";
import { MUSIC_URL, windowOptions } from "../src/main/window";

describe("window options", () => {
  it("loads YouTube Music", () => {
    expect(MUSIC_URL).toBe("https://music.youtube.com");
  });

  it("keeps the renderer isolated", () => {
    expect(windowOptions.webPreferences.contextIsolation).toBe(true);
    expect(windowOptions.webPreferences.nodeIntegration).toBe(false);
  });
});
