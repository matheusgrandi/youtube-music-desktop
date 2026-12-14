export interface CloseContext {
  closeToTray: boolean;
  quitting: boolean;
}

/** Closing the window hides it only when close to tray is on and the app is not quitting. */
export function shouldHideOnClose({
  closeToTray,
  quitting,
}: CloseContext): boolean {
  return closeToTray && !quitting;
}

/** With close to tray off, closing the window quits the app on every platform. */
export function shouldQuitOnWindowClosed(closeToTray: boolean): boolean {
  return !closeToTray;
}

export function loginItemSettings(launchAtLogin: boolean): {
  openAtLogin: boolean;
} {
  return { openAtLogin: launchAtLogin };
}
