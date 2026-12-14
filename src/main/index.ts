import { join } from "node:path";
import { app, BrowserWindow, screen } from "electron";
import {
  loginItemSettings,
  shouldHideOnClose,
  shouldQuitOnWindowClosed,
} from "./lifecycle";
import { enableFeaturesValue } from "./media-session";
import { createTrackNotifier } from "./notifications";
import { connectPlayer } from "./player";
import { SettingsStore, settingsPath } from "./settings";
import { createTray } from "./tray";
import { showUpdateNoticeIfNewer } from "./update-notice";
import { MUSIC_URL, windowOptions } from "./window";
import { resolveWindowBounds } from "./window-bounds";

const SAVE_DELAY_MS = 500;

// Must run before the app is ready: lets the page's Media Session drive the
// system media keys and Now Playing controls.
app.commandLine.appendSwitch(
  "enable-features",
  enableFeaturesValue(app.commandLine.getSwitchValue("enable-features")),
);

// Set on before-quit so closing the window during a quit is never intercepted.
let quitting = false;
app.on("before-quit", () => {
  quitting = true;
});

let settingsStore: SettingsStore | undefined;
function getSettings(): SettingsStore {
  settingsStore ??= new SettingsStore(settingsPath(app.getPath("userData")));
  return settingsStore;
}

function applyLaunchAtLogin(launchAtLogin: boolean): void {
  app.setLoginItemSettings(loginItemSettings(launchAtLogin));
}

function createWindow(): void {
  const settings = getSettings();
  const bounds = resolveWindowBounds(
    settings.get("windowBounds"),
    screen.getAllDisplays().map((d) => d.workArea),
    windowOptions,
  );
  // No `partition` is set, so the default session is used. It is persisted
  // under the app's userData folder, which keeps the Google sign-in.
  const win = new BrowserWindow({
    ...windowOptions,
    ...bounds,
    webPreferences: {
      ...windowOptions.webPreferences,
      preload: join(__dirname, "../preload/index.js"),
    },
  });
  const player = connectPlayer(win);
  const tray = createTray(win, (command) => player.send(command));
  player.onState((state) => tray.update(state));
  player.onState(createTrackNotifier(() => settings.get("notifications")));
  if (settings.get("windowMaximized")) win.maximize();
  saveBoundsOnChange(win, settings);
  win.on("close", (event) => {
    if (
      shouldHideOnClose({
        closeToTray: settings.get("closeToTray"),
        quitting,
      })
    ) {
      event.preventDefault();
      win.hide();
    }
  });
  // The tray is bound to this window; drop it so a re-created window gets one.
  win.on("closed", () => tray.destroy());
  void win.loadURL(MUSIC_URL);
}

// Saves the normal (not maximized) bounds and the maximized flag, debounced
// while the user drags or resizes.
function saveBoundsOnChange(win: BrowserWindow, settings: SettingsStore): void {
  let timer: NodeJS.Timeout | undefined;
  const save = () => {
    clearTimeout(timer);
    if (win.isDestroyed() || win.isMinimized() || win.isFullScreen()) return;
    settings.set("windowMaximized", win.isMaximized());
    settings.set("windowBounds", win.getNormalBounds());
  };
  const schedule = () => {
    clearTimeout(timer);
    timer = setTimeout(save, SAVE_DELAY_MS);
  };
  win.on("resize", schedule);
  win.on("move", schedule);
  win.on("maximize", schedule);
  win.on("unmaximize", schedule);
  win.on("close", save);
}

app.whenReady().then(() => {
  const settings = getSettings();
  applyLaunchAtLogin(settings.get("launchAtLogin"));
  settings.onChange("launchAtLogin", applyLaunchAtLogin);
  createWindow();
  void showUpdateNoticeIfNewer().catch(() => {});
  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("window-all-closed", () => {
  if (
    shouldQuitOnWindowClosed(getSettings().get("closeToTray")) ||
    process.platform !== "darwin"
  )
    app.quit();
});
