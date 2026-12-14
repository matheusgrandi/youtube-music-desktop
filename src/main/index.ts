import { join } from "node:path";
import { app, BrowserWindow } from "electron";
import { createTrackNotifier } from "./notifications";
import { connectPlayer } from "./player";
import { SettingsStore, settingsPath } from "./settings";
import { createTray } from "./tray";
import { showUpdateNoticeIfNewer } from "./update-notice";
import { MUSIC_URL, windowOptions } from "./window";

function createWindow(): void {
  // No `partition` is set, so the default session is used. It is persisted
  // under the app's userData folder, which keeps the Google sign-in.
  const win = new BrowserWindow({
    ...windowOptions,
    webPreferences: {
      ...windowOptions.webPreferences,
      preload: join(__dirname, "../preload/index.js"),
    },
  });
  const player = connectPlayer(win);
  const tray = createTray(win, (command) => player.send(command));
  player.onState((state) => tray.update(state));
  const settings = new SettingsStore(settingsPath(app.getPath("userData")));
  player.onState(createTrackNotifier(() => settings.get("notifications")));
  // The tray is bound to this window; drop it so a re-created window gets one.
  win.on("closed", () => tray.destroy());
  void win.loadURL(MUSIC_URL);
}

app.whenReady().then(() => {
  createWindow();
  void showUpdateNoticeIfNewer().catch(() => {});
  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
