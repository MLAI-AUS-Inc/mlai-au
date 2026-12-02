// Video submissions for Hacks of Kindness. Teams paste a link (YouTube,
// Google Drive, Loom...) rather than uploading a file: phone videos are far
// bigger than the backend's 20MB attachment limit.

/**
 * Fallback deadline: 3pm Saturday 5 Dec 2026, Sydney and Melbourne time
 * (AEDT, UTC+11). Organisers override it with the Hackathon's
 * "Submission deadline" in Django admin, which the backend also enforces.
 */
export const SUBMISSION_DEADLINE = "2026-12-05T15:00:00+11:00";

/** The admin-set deadline when there is a valid one, else the fallback. */
export function effectiveDeadline(fromBackend: string | null | undefined): string {
  return fromBackend && !Number.isNaN(Date.parse(fromBackend)) ? fromBackend : SUBMISSION_DEADLINE;
}

/** The backend stores links in a 200-character URLField and titles in 180. */
export const MAX_LINK_LENGTH = 200;
export const MAX_TITLE_LENGTH = 180;

/** What the backend's required summary gets when a team leaves it blank. */
export const DEFAULT_SUMMARY = "Video submission";

export function isSubmissionOpen(deadline: string = SUBMISSION_DEADLINE, now = Date.now()) {
  return now < Date.parse(deadline);
}

/** Returns a clean http(s) link, or null if it isn't one we can store. */
export function normaliseVideoLink(raw: string | null | undefined): string | null {
  const value = (raw || "").trim();
  if (!value || value.length > MAX_LINK_LENGTH) return null;
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return null;
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") return null;
  if (!url.hostname.includes(".")) return null;
  return url.toString().length > MAX_LINK_LENGTH ? null : url.toString();
}
