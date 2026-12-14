import type { MenuItemConstructorOptions } from "electron";
import type { Settings } from "./settings";

export type MenuSettingKey = "closeToTray" | "launchAtLogin" | "notifications";

export const MENU_SETTING_KEYS: readonly MenuSettingKey[] = [
  "closeToTray",
  "launchAtLogin",
  "notifications",
];

const LABELS: Record<MenuSettingKey, string> = {
  closeToTray: "Close to tray",
  launchAtLogin: "Launch at login",
  notifications: "Track change notifications",
};

/** Checkbox items for the user-facing settings; shared by the app and tray menus. */
export function buildSettingsItems(
  settings: Pick<Settings, MenuSettingKey>,
  onToggle: (key: MenuSettingKey, value: boolean) => void,
): MenuItemConstructorOptions[] {
  return MENU_SETTING_KEYS.map((key) => ({
    label: LABELS[key],
    type: "checkbox" as const,
    checked: settings[key],
    click: (item) => onToggle(key, item.checked),
  }));
}

/** The application menu: standard roles plus a Settings submenu. */
export function buildAppMenuTemplate(
  settingsItems: MenuItemConstructorOptions[],
  platform: NodeJS.Platform,
): MenuItemConstructorOptions[] {
  const mac = platform === "darwin";
  return [
    ...(mac ? [{ role: "appMenu" } as const] : []),
    { role: "fileMenu" },
    { role: "editMenu" },
    { role: "viewMenu" },
    { label: "Settings", submenu: settingsItems },
    { role: "windowMenu" },
  ];
}
