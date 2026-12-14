import { describe, expect, it } from "vitest";
import { detectPlatform } from "../docs/.vitepress/lib/platform";

describe("detectPlatform", () => {
  it("detects macOS", () => {
    expect(detectPlatform("macOS", undefined)).toBe("mac");
    expect(
      detectPlatform(undefined, "Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0)"),
    ).toBe("mac");
  });
  it("detects Windows", () => {
    expect(detectPlatform("Windows", undefined)).toBe("win");
    expect(
      detectPlatform(undefined, "Mozilla/5.0 (Windows NT 10.0; Win64)"),
    ).toBe("win");
  });
  it("detects Linux", () => {
    expect(detectPlatform("Linux", undefined)).toBe("linux");
    expect(
      detectPlatform(undefined, "Mozilla/5.0 (X11; Ubuntu; Linux x86_64)"),
    ).toBe("linux");
  });
  it("treats phones and unknown systems as unknown", () => {
    expect(detectPlatform("Android", undefined)).toBe("unknown");
    expect(
      detectPlatform(
        undefined,
        "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)",
      ),
    ).toBe("unknown");
    expect(detectPlatform(undefined, "Mozilla/5.0 (Linux; Android 14)")).toBe(
      "unknown",
    );
    expect(detectPlatform("", "")).toBe("unknown");
    expect(detectPlatform(undefined, undefined)).toBe("unknown");
  });
});
