import type { MenuItem } from "electron";
import { describe, expect, it, vi } from "vitest";

vi.mock("electron", () => ({}));

import {
  buildAppMenuTemplate,
  buildSettingsItems,
} from "../src/main/settings-menu";
import { buildTrayTemplate } from "../src/main/tray";

const values = { closeToTray: true, launchAtLogin: false, notifications: true };

function clickWith(item: { click?: unknown }, checked: boolean) {
  (item.click as (i: MenuItem) => void)({ checked } as MenuItem);
}

describe("buildSettingsItems", () => {
  it("builds one checkbox per setting with the current value", () => {
    const items = buildSettingsItems(values, vi.fn());
    expect(items.map((i) => [i.label, i.type, i.checked])).toEqual([
      ["Close to tray", "checkbox", true],
      ["Launch at login", "checkbox", false],
      ["Track change notifications", "checkbox", true],
    ]);
  });

  it("reports the new value when toggled", () => {
    const onToggle = vi.fn();
    const items = buildSettingsItems(values, onToggle);
    clickWith(items[1], true);
    clickWith(items[2], false);
    expect(onToggle.mock.calls).toEqual([
      ["launchAtLogin", true],
      ["notifications", false],
    ]);
  });
});

describe("buildAppMenuTemplate", () => {
  const items = buildSettingsItems(values, vi.fn());

  it("includes the Settings submenu", () => {
    const t = buildAppMenuTemplate(items, "linux");
    expect(t.find((i) => i.label === "Settings")?.submenu).toBe(items);
  });

  it("adds the app menu only on macOS", () => {
    expect(buildAppMenuTemplate(items, "darwin")[0].role).toBe("appMenu");
    expect(buildAppMenuTemplate(items, "win32")[0].role).not.toBe("appMenu");
  });
});

describe("buildTrayTemplate settings", () => {
  const actions = { command: vi.fn(), showWindow: vi.fn(), quit: vi.fn() };

  it("shows a Settings submenu when items are given", () => {
    const items = buildSettingsItems(values, vi.fn());
    const t = buildTrayTemplate(null, actions, items);
    expect(t.find((i) => i.label === "Settings")?.submenu).toBe(items);
  });

  it("omits Settings without items", () => {
    expect(
      buildTrayTemplate(null, actions).some((i) => i.label === "Settings"),
    ).toBe(false);
  });
});
