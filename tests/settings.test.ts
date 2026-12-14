import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  defaultSettings,
  SettingsStore,
  settingsPath,
} from "../src/main/settings";

let dir: string;
let file: string;

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), "ytm-settings-"));
  file = settingsPath(dir);
});
afterEach(() => rmSync(dir, { recursive: true, force: true }));

describe("SettingsStore", () => {
  it("returns the defaults on a fresh install", () => {
    const store = new SettingsStore(file);
    expect(store.getAll()).toEqual(defaultSettings);
    expect(store.get("notifications")).toBe(true);
    expect(store.get("closeToTray")).toBe(false);
    expect(store.get("launchAtLogin")).toBe(false);
    expect(store.get("windowBounds")).toBeNull();
  });

  it("reads a saved value back in the next run", () => {
    const bounds = { x: 10, y: 20, width: 900, height: 700 };
    const first = new SettingsStore(file);
    first.set("closeToTray", true);
    first.set("notifications", false);
    first.set("windowBounds", bounds);
    const second = new SettingsStore(file);
    expect(second.get("closeToTray")).toBe(true);
    expect(second.get("notifications")).toBe(false);
    expect(second.get("windowBounds")).toEqual(bounds);
    expect(second.get("launchAtLogin")).toBe(false);
  });

  it("notifies listeners of a change, with the previous value", () => {
    const store = new SettingsStore(file);
    const listener = vi.fn();
    const off = store.onChange("closeToTray", listener);
    store.set("closeToTray", true);
    expect(listener).toHaveBeenCalledWith(true, false);
    store.set("closeToTray", true);
    expect(listener).toHaveBeenCalledTimes(1);
    off();
    store.set("closeToTray", false);
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it("does not notify listeners of other keys", () => {
    const store = new SettingsStore(file);
    const listener = vi.fn();
    store.onChange("launchAtLogin", listener);
    store.set("closeToTray", true);
    expect(listener).not.toHaveBeenCalled();
  });

  it("falls back to defaults for a corrupted file", () => {
    writeFileSync(file, "{not json");
    const store = new SettingsStore(file);
    expect(store.getAll()).toEqual(defaultSettings);
    store.set("closeToTray", true);
    expect(JSON.parse(readFileSync(file, "utf8")).closeToTray).toBe(true);
  });

  it("ignores wrong-typed values in the file", () => {
    writeFileSync(
      file,
      JSON.stringify({
        closeToTray: "yes",
        notifications: false,
        windowBounds: { x: 1 },
      }),
    );
    const store = new SettingsStore(file);
    expect(store.get("closeToTray")).toBe(false);
    expect(store.get("notifications")).toBe(false);
    expect(store.get("windowBounds")).toBeNull();
  });
});
