import { isInfo, isReleased, isPdfLink } from "./resources";
import { youtubeEmbedUrl } from "./youtube";
import type { KindnessResource } from "./teams.server";

/** Extract only HTTPS links from canonical resources, never from preview data. */
export function resourceLinks(resource: KindnessResource) {
  const candidates = [resource.url || "", ...(resource.body || "").matchAll(/https:\/\/[^\s<>"\]]+/g)].map(value => typeof value === "string" ? value : value[0].replace(/[).,;]+$/, ""));
  return [...new Set(candidates)].filter(value => {
    try { const url = new URL(value); return url.protocol === "https:" && !url.username && !url.password; } catch { return false; }
  });
}
const artwork = [
  { match: /homescore|la vie/i, art: "home", logo: "la-vie", label: "La Vie" },
  { match: /volunteer|mlai/i, art: "volunteer", logo: "mlai", label: "MLAI" },
  { match: /pausentry|scam/i, art: "scam", logo: "pausentry", label: "Pausentry" },
  { match: /rural|healthcare/i, art: "rural", logo: null, label: "" },
  { match: /stone.*chalk/i, art: "onboarding", logo: "stone-and-chalk", label: "Stone & Chalk" },
];
export function releasedChallenges(resources: KindnessResource[], now = Date.now()) {
  const groups = new Map<string, { id: number; title: string; summary: string; art: string | null; logo: string | null; logoLabel: string; links: { href: string; label: string; kind: string }[]; notes: string[] }>();
  for (const item of resources.filter(item => isReleased(item, now) && !isInfo(item))) {
    const title = item.title.replace(/\s*(?:[-–—:]\s*)?(?:brief|video|pdf)\s*$/i, "").trim() || item.title;
    const key = title.toLowerCase();
    const visual = artwork.find(entry => entry.match.test(title));
    const group = groups.get(key) || { id: item.id, title, summary: item.summary, art: visual?.art ?? null, logo: visual?.logo ?? null, logoLabel: visual?.label ?? "", links: [], notes: [] };
    for (const [index, url] of resourceLinks(item).entries()) {
      const video = Boolean(youtubeEmbedUrl(url)) || /vimeo\.com|video/i.test(url);
      const kind = video ? "video" : isPdfLink(url) ? "brief" : "resource";
      group.links.push({ href: `/kindness/app/resources/${item.id}/${index}`, label: video ? "Watch the video" : kind === "brief" ? "Read the brief (PDF)" : "Open resource", kind });
    }
    // Plain text only; do not render arbitrary stored HTML or raw link destinations.
    const note = (item.body || "").replace(/\[[^\]]*\]\(https:\/\/[^)]*\)/g, "").replace(/https:\/\/[^\s<>]+/g, "").trim();
    if (note) group.notes.push(note);
    groups.set(key, group);
  }
  return [...groups.values()];
}
