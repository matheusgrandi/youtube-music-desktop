import { describe, expect, it, vi } from "vitest";

vi.mock("electron", () => ({}));

import { buildTrayTemplate } from "../src/main/tray";
import type { PlayerState } from "../src/shared/player";

const state: PlayerState = {
  title: "Song",
  artist: "Artist",
  album: "Album",
  artwork: null,
  playing: true,
};

function actions() {
  return { command: vi.fn(), showWindow: vi.fn(), quit: vi.fn() };
}

function labels(t: ReturnType<typeof buildTrayTemplate>) {
  return t.filter((i) => i.type !== "separator").map((i) => i.label);
}

describe("buildTrayTemplate", () => {
  it("shows Nothing playing without state", () => {
    const t = buildTrayTemplate(null, actions());
    expect(labels(t)[0]).toBe("Nothing playing");
    expect(labels(t)).toContain("Play");
  });

  it("shows track, artist and Pause while playing", () => {
    const t = buildTrayTemplate(state, actions());
    expect(labels(t)).toEqual([
      "Song – Artist",
      "Pause",
      "Next",
      "Previous",
      "Show window",
      "Quit",
    ]);
  });

  it("wires items to actions", () => {
    const a = actions();
    const click = (label: string) => {
      const item = buildTrayTemplate(state, a).find((i) => i.label === label);
      (item?.click as unknown as (() => void) | undefined)?.();
    };
    click("Pause");
    click("Next");
    click("Previous");
    click("Show window");
    click("Quit");
    expect(a.command.mock.calls).toEqual([["pause"], ["next"], ["previous"]]);
    expect(a.showWindow).toHaveBeenCalled();
    expect(a.quit).toHaveBeenCalled();
    const b = actions();
    (
      buildTrayTemplate({ ...state, playing: false }, b)[2].click as () => void
    )();
    expect(b.command).toHaveBeenCalledWith("play");
  });
});
