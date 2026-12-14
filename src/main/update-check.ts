export const LATEST_RELEASE_URL =
  "https://api.github.com/repos/matheusgrandi/youtube-music-desktop/releases/latest";

const TIMEOUT_MS = 5000;

export interface ReleaseInfo {
  version: string;
  url: string;
}

/** Parses "v1.2.3" or "1.2.3" into numbers; null when it is not plain semver. */
export function parseVersion(text: string): [number, number, number] | null {
  const match = /^v?(\d+)\.(\d+)\.(\d+)(?:\+[0-9A-Za-z.-]+)?$/.exec(
    text.trim(),
  );
  if (!match) return null;
  return [Number(match[1]), Number(match[2]), Number(match[3])];
}

/** True when `latest` is strictly newer than `current`; false if either is unparsable. */
export function isNewer(latest: string, current: string): boolean {
  const a = parseVersion(latest);
  const b = parseVersion(current);
  if (!a || !b) return false;
  for (let i = 0; i < 3; i++) {
    if (a[i] !== b[i]) return a[i] > b[i];
  }
  return false;
}

/** Extracts the release from a GitHub "latest release" response body, or null. */
export function parseRelease(body: unknown): ReleaseInfo | null {
  if (typeof body !== "object" || body === null) return null;
  const { tag_name, html_url, prerelease, draft } = body as Record<
    string,
    unknown
  >;
  if (typeof tag_name !== "string" || typeof html_url !== "string") return null;
  if (prerelease === true || draft === true) return null;
  if (!parseVersion(tag_name)) return null;
  if (!html_url.startsWith("https://github.com/")) return null;
  return { version: tag_name.replace(/^v/, ""), url: html_url };
}

/** Returns the newer release, or null when up to date or on any failure. */
export async function checkForUpdate(
  currentVersion: string,
  fetchImpl: typeof fetch = fetch,
): Promise<ReleaseInfo | null> {
  try {
    const res = await fetchImpl(LATEST_RELEASE_URL, {
      headers: { Accept: "application/vnd.github+json" },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!res.ok) return null;
    const release = parseRelease(await res.json());
    return release && isNewer(release.version, currentVersion) ? release : null;
  } catch {
    return null;
  }
}
