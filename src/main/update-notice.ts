import { app, dialog, shell } from "electron";
import { checkForUpdate } from "./update-check";

/** Checks GitHub Releases and, if a newer version exists, shows a notice. */
export async function showUpdateNoticeIfNewer(): Promise<void> {
  const release = await checkForUpdate(app.getVersion());
  if (!release) return;
  const { response } = await dialog.showMessageBox({
    type: "info",
    message: `Version ${release.version} is available`,
    detail: `You are running ${app.getVersion()}.`,
    buttons: ["Open release page", "Later"],
    defaultId: 0,
    cancelId: 1,
  });
  if (response === 0) await shell.openExternal(release.url);
}
