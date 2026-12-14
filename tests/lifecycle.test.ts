import { describe, expect, it } from "vitest";
import {
  loginItemSettings,
  shouldHideOnClose,
  shouldQuitOnWindowClosed,
} from "../src/main/lifecycle";

describe("shouldHideOnClose", () => {
  it("hides when close to tray is on", () => {
    expect(shouldHideOnClose({ closeToTray: true, quitting: false })).toBe(
      true,
    );
  });

  it("closes when close to tray is off", () => {
    expect(shouldHideOnClose({ closeToTray: false, quitting: false })).toBe(
      false,
    );
  });

  it("closes while quitting, even with close to tray on", () => {
    expect(shouldHideOnClose({ closeToTray: true, quitting: true })).toBe(
      false,
    );
  });
});

describe("shouldQuitOnWindowClosed", () => {
  it("quits only when close to tray is off", () => {
    expect(shouldQuitOnWindowClosed(false)).toBe(true);
    expect(shouldQuitOnWindowClosed(true)).toBe(false);
  });
});

describe("loginItemSettings", () => {
  it("maps the setting to openAtLogin", () => {
    expect(loginItemSettings(true)).toEqual({ openAtLogin: true });
    expect(loginItemSettings(false)).toEqual({ openAtLogin: false });
  });
});
