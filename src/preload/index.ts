import { ipcRenderer } from "electron";
import {
  PLAYER_COMMAND_CHANNEL,
  PLAYER_COMMANDS,
  PLAYER_STATE_CHANNEL,
  type PlayerCommand,
} from "../shared/player";
import { createPlayerBridge } from "./player-bridge";

const bridge = createPlayerBridge({
  doc: document,
  mediaSession: navigator.mediaSession,
  onChange: (state) => ipcRenderer.send(PLAYER_STATE_CHANNEL, state),
});

ipcRenderer.on(PLAYER_COMMAND_CHANNEL, (_event, command: PlayerCommand) => {
  if (PLAYER_COMMANDS.includes(command)) bridge.send(command);
});

// Nothing is exposed to the page: state flows to main over IPC only.
window.addEventListener("DOMContentLoaded", () => bridge.start());
