export type PlayerCommand = "play" | "pause" | "next" | "previous";

export interface PlayerState {
  title: string;
  artist: string;
  album: string;
  artwork: string | null;
  playing: boolean;
}

/** Renderer to main: the player state changed. */
export const PLAYER_STATE_CHANNEL = "player:state";
/** Main to renderer: run a player command. */
export const PLAYER_COMMAND_CHANNEL = "player:command";

export const PLAYER_COMMANDS: readonly PlayerCommand[] = [
  "play",
  "pause",
  "next",
  "previous",
];
