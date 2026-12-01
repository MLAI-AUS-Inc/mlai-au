import type { KindnessResource } from "./teams.server";

/** Participants only ever receive released items; staff also receive sealed ones. */
export function isReleased(resource: Pick<KindnessResource, "release_at">, now = Date.now()): boolean {
  return !resource.release_at || Date.parse(resource.release_at) <= now;
}

export const INFO_CATEGORIES = new Set(["schedule", "judging"]);

export function isInfo(resource: Pick<KindnessResource, "category">): boolean {
  return INFO_CATEGORIES.has((resource.category || "").toLowerCase());
}

/** A link to a PDF, including private storage links that keep `.pdf` in the encoded path. */
export function isPdfLink(link: string | null | undefined): boolean {
  if (!link) return false;
  try {
    const url = new URL(link);
    return decodeURIComponent(url.pathname).toLowerCase().endsWith(".pdf");
  } catch {
    return false;
  }
}
