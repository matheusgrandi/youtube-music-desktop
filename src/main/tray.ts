import { join } from "node:path";
import {
  app,
  type BrowserWindow,
  Menu,
  type MenuItemConstructorOptions,
  nativeImage,
  Tray,
} from "electron";
import type { PlayerCommand, PlayerState } from "../shared/player";

export interface TrayActions {
  command(command: PlayerCommand): void;
  showWindow(): void;
  quit(): void;
}

/** Builds the tray menu from the player state; pure so it can be tested. */
export function buildTrayTemplate(
  state: PlayerState | null,
  actions: TrayActions,
  settingsItems: MenuItemConstructorOptions[] = [],
): MenuItemConstructorOptions[] {
  const track: MenuItemConstructorOptions = state
    ? { label: `${state.title} – ${state.artist}`, enabled: false }
    : { label: "Nothing playing", enabled: false };
  return [
    track,
    { type: "separator" },
    {
      label: state?.playing ? "Pause" : "Play",
      click: () => actions.command(state?.playing ? "pause" : "play"),
    },
    { label: "Next", click: () => actions.command("next") },
    { label: "Previous", click: () => actions.command("previous") },
    { type: "separator" },
    ...(settingsItems.length
      ? [
          { label: "Settings", submenu: settingsItems },
          { type: "separator" as const },
        ]
      : []),
    { label: "Show window", click: () => actions.showWindow() },
    { label: "Quit", click: () => actions.quit() },
  ];
}

function iconPath(): string {
  const dir = app.isPackaged
    ? join(process.resourcesPath, "resources")
    : join(app.getAppPath(), "resources");
  if (process.platform === "darwin") return join(dir, "trayTemplate.png");
  return join(dir, "tray.png");
}

export interface TrayHandle {
  update(state: PlayerState | null): void;
  /** Rebuilds the menu with the latest settings. */
  refresh(): void;
  destroy(): void;
}

export function createTray(
  win: BrowserWindow,
  send: (command: PlayerCommand) => void,
  getSettingsItems: () => MenuItemConstructorOptions[] = () => [],
): TrayHandle {
  const image = nativeImage.createFromPath(iconPath());
  if (process.platform === "darwin") image.setTemplateImage(true);
  const tray = new Tray(image);
  const actions: TrayActions = {
    command: send,
    showWindow: () => {
      if (win.isDestroyed()) return;
      if (win.isMinimized()) win.restore();
      win.show();
      win.focus();
    },
    quit: () => app.quit(),
  };
  let current: PlayerState | null = null;
  const update = (state: PlayerState | null): void => {
    current = state;
    tray.setToolTip(
      state ? `${state.title} – ${state.artist}` : "Nothing playing",
    );
    tray.setContextMenu(
      Menu.buildFromTemplate(
        buildTrayTemplate(state, actions, getSettingsItems()),
      ),
    );
  };
  tray.on("click", actions.showWindow);
  update(null);
  return {
    update,
    refresh: () => update(current),
    destroy: () => tray.destroy(),
  };
}
