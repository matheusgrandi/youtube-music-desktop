import { type BrowserWindow, ipcMain } from "electron";
import {
  PLAYER_COMMAND_CHANNEL,
  PLAYER_STATE_CHANNEL,
  type PlayerCommand,
  type PlayerState,
} from "../shared/player";

export interface PlayerController {
  getState(): PlayerState | null;
  send(command: PlayerCommand): void;
  onState(listener: (state: PlayerState | null) => void): void;
}

/** Receives state from the window's preload and sends it commands. */
export function connectPlayer(win: BrowserWindow): PlayerController {
  let state: PlayerState | null = null;
  const listeners: Array<(state: PlayerState | null) => void> = [];

  ipcMain.on(PLAYER_STATE_CHANNEL, (event, next: PlayerState | null) => {
    if (event.sender !== win.webContents) return;
    state = next;
    for (const listener of listeners) listener(state);
  });

  return {
    getState: () => state,
    send: (command) => win.webContents.send(PLAYER_COMMAND_CHANNEL, command),
    onState: (listener) => {
      listeners.push(listener);
    },
  };
}
