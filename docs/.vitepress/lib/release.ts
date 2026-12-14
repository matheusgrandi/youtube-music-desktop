import { reactive, ref } from "vue";
import { API, installers, RELEASES } from "./platform";

// Installer file names carry the version, so the exact file is looked up in the
// latest release once per page load. Until then (or if the lookup fails) each
// link opens the latest release page, which lists the same files.
export const links = reactive<Record<string, string>>(
  Object.fromEntries(installers.map((p) => [p.key, RELEASES])),
);
export const version = ref("");

let started = false;

export async function loadRelease() {
  if (started) return;
  started = true;
  try {
    const res = await fetch(API);
    if (!res.ok) return;
    const release: {
      tag_name?: string;
      assets: { name: string; browser_download_url: string }[];
    } = await res.json();
    if (release.tag_name) version.value = release.tag_name;
    for (const p of installers) {
      const asset = release.assets.find((a) => p.match.test(a.name));
      if (asset) links[p.key] = asset.browser_download_url;
    }
  } catch {
    // keep the release page links
  }
}
