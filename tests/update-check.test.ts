import { describe, expect, it } from "vitest";
import {
  checkForUpdate,
  isNewer,
  parseRelease,
} from "../src/main/update-check";

const fixture = {
  tag_name: "v1.2.0",
  html_url:
    "https://github.com/matheusgrandi/youtube-music-desktop/releases/tag/v1.2.0",
  prerelease: false,
  draft: false,
};

const respond = (body: unknown, status = 200) =>
  (async () =>
    new Response(JSON.stringify(body), { status })) as unknown as typeof fetch;

describe("isNewer", () => {
  it("compares numerically, not lexically", () => {
    expect(isNewer("1.10.0", "1.9.0")).toBe(true);
    expect(isNewer("v2.0.0", "1.99.99")).toBe(true);
    expect(isNewer("1.0.1", "1.0.0")).toBe(true);
  });

  it("is false for same, older or unparsable versions", () => {
    expect(isNewer("1.0.0", "1.0.0")).toBe(false);
    expect(isNewer("0.9.9", "1.0.0")).toBe(false);
    expect(isNewer("latest", "1.0.0")).toBe(false);
    expect(isNewer("1.0.0", "x")).toBe(false);
  });
});

describe("parseRelease", () => {
  it("reads version and url", () => {
    expect(parseRelease(fixture)).toEqual({
      version: "1.2.0",
      url: fixture.html_url,
    });
  });

  it("rejects malformed, pre-release and foreign-url responses", () => {
    expect(parseRelease(null)).toBeNull();
    expect(parseRelease({ message: "Not Found" })).toBeNull();
    expect(parseRelease({ ...fixture, prerelease: true })).toBeNull();
    expect(
      parseRelease({ ...fixture, html_url: "http://evil.example" }),
    ).toBeNull();
  });
});

describe("checkForUpdate", () => {
  it("returns the release when newer", async () => {
    expect(await checkForUpdate("1.1.0", respond(fixture))).toEqual({
      version: "1.2.0",
      url: fixture.html_url,
    });
  });

  it("returns null for same or older version", async () => {
    expect(await checkForUpdate("1.2.0", respond(fixture))).toBeNull();
    expect(await checkForUpdate("2.0.0", respond(fixture))).toBeNull();
  });

  it("returns null on HTTP errors and network failures", async () => {
    expect(
      await checkForUpdate("1.0.0", respond({ message: "rate limited" }, 403)),
    ).toBeNull();
    const failing = (async () => {
      throw new TypeError("fetch failed");
    }) as unknown as typeof fetch;
    expect(await checkForUpdate("1.0.0", failing)).toBeNull();
  });
});
