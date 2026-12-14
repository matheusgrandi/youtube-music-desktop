import { mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

export interface WindowBounds {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface Settings {
  closeToTray: boolean;
  launchAtLogin: boolean;
  notifications: boolean;
  windowBounds: WindowBounds | null;
  windowMaximized: boolean;
}

export const defaultSettings: Readonly<Settings> = {
  closeToTray: false,
  launchAtLogin: false,
  notifications: true,
  windowBounds: null,
  windowMaximized: false,
};

export type SettingsListener<K extends keyof Settings> = (
  value: Settings[K],
  previous: Settings[K],
) => void;

export const SETTINGS_FILE_NAME = "settings.json";

export function settingsPath(userDataDir: string): string {
  return join(userDataDir, SETTINGS_FILE_NAME);
}

function isBounds(value: unknown): value is WindowBounds {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Record<string, unknown>;
  return ["x", "y", "width", "height"].every(
    (k) => typeof v[k] === "number" && Number.isFinite(v[k]),
  );
}

// Keeps only valid known keys, so a damaged or partial file never leaks
// wrong-typed values into the app.
function sanitize(raw: unknown): Settings {
  const result: Settings = { ...defaultSettings };
  if (typeof raw !== "object" || raw === null) return result;
  const r = raw as Record<string, unknown>;
  if (typeof r.closeToTray === "boolean") result.closeToTray = r.closeToTray;
  if (typeof r.launchAtLogin === "boolean")
    result.launchAtLogin = r.launchAtLogin;
  if (typeof r.notifications === "boolean")
    result.notifications = r.notifications;
  if (typeof r.windowMaximized === "boolean")
    result.windowMaximized = r.windowMaximized;
  if (isBounds(r.windowBounds)) {
    const { x, y, width, height } = r.windowBounds;
    result.windowBounds = { x, y, width, height };
  }
  return result;
}

export class SettingsStore {
  private values: Settings;
  private listeners = new Map<keyof Settings, Set<SettingsListener<never>>>();

  constructor(private readonly filePath: string) {
    this.values = this.load();
  }

  private load(): Settings {
    try {
      return sanitize(JSON.parse(readFileSync(this.filePath, "utf8")));
    } catch {
      return { ...defaultSettings };
    }
  }

  get<K extends keyof Settings>(key: K): Settings[K] {
    return this.values[key];
  }

  getAll(): Settings {
    return { ...this.values };
  }

  set<K extends keyof Settings>(key: K, value: Settings[K]): void {
    const previous = this.values[key];
    if (JSON.stringify(previous) === JSON.stringify(value)) return;
    this.values = sanitize({ ...this.values, [key]: value });
    this.save();
    for (const listener of this.listeners.get(key) ?? []) {
      (listener as SettingsListener<K>)(this.values[key], previous);
    }
  }

  // Returns a function that removes the listener.
  onChange<K extends keyof Settings>(
    key: K,
    listener: SettingsListener<K>,
  ): () => void {
    let set = this.listeners.get(key);
    if (!set) {
      set = new Set();
      this.listeners.set(key, set);
    }
    set.add(listener as SettingsListener<never>);
    return () => {
      set.delete(listener as SettingsListener<never>);
    };
  }

  // Writes to a temp file and renames, so a crash never leaves a half-written file.
  private save(): void {
    try {
      mkdirSync(dirname(this.filePath), { recursive: true });
      const tmp = `${this.filePath}.tmp`;
      writeFileSync(tmp, JSON.stringify(this.values, null, 2));
      renameSync(tmp, this.filePath);
    } catch (error) {
      console.error("Could not save settings", error);
    }
  }
}
