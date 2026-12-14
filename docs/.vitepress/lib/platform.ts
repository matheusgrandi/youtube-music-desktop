export type Platform = "mac" | "win" | "linux" | "unknown";

// Accepts the value of `navigator.userAgentData.platform` or, as a fallback,
// `navigator.userAgent`. Phones and tablets count as unknown: the desktop
// installers do not run there.
export function detectPlatform(
  platform: string | undefined,
  userAgent: string | undefined,
): Platform {
  const source = (platform || userAgent || "").toLowerCase();
  if (/android|iphone|ipad|ipod|cros|chrome os/.test(source)) return "unknown";
  if (/mac/.test(source)) return "mac";
  if (/win/.test(source)) return "win";
  if (/linux|x11/.test(source)) return "linux";
  return "unknown";
}

export const REPO = "https://github.com/matheusgrandi/youtube-music-desktop";
// Set to null to hide every donation link on the site.
export const SPONSOR: string | null =
  "https://github.com/sponsors/matheusgrandi";

export const RELEASES =
  "https://github.com/matheusgrandi/youtube-music-desktop/releases/latest";
export const API =
  "https://api.github.com/repos/matheusgrandi/youtube-music-desktop/releases/latest";

export const installers = [
  { key: "mac", label: "macOS (.dmg)", match: /\.dmg$/ },
  { key: "win", label: "Windows (.exe installer)", match: /\.exe$/ },
  { key: "appimage", label: "Linux (.AppImage)", match: /\.AppImage$/ },
  { key: "deb", label: "Linux (.deb)", match: /\.deb$/ },
] as const;

export type InstallerKey = (typeof installers)[number]["key"];

export const platformInstaller: Record<Platform, InstallerKey | null> = {
  mac: "mac",
  win: "win",
  linux: "appimage",
  unknown: null,
};

export const platformLabel: Record<Platform, string> = {
  mac: "macOS",
  win: "Windows",
  linux: "Linux",
  unknown: "",
};
