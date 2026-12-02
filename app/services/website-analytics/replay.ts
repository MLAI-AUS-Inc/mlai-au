import type { PostHogConfig } from "posthog-js";
import { canStartMarketingAnalytics } from "../../lib/analytics-privacy";
import { privateElements } from "./policy";

// The recorder serializes absolute URLs. Only replay public stylesheets and images
// served by this site. Links, signed URLs, DOM IDs and custom attributes stay out.
function renderingAttribute(name: string, value: string, element?: Element): string {
  if (["class", "width", "height", "viewBox", "viewbox", "d", "stroke-width", "rel"].includes(name)) return value;
  if (name === "fill" || name === "stroke") return /^(?:none|currentColor|#[0-9a-f]{3,8})$/i.test(value) ? value : "";
  const image = name === "src" && element?.tagName === "IMG";
  const stylesheet = name === "href" && element instanceof HTMLLinkElement && element.relList.contains("stylesheet");
  if (!image && !stylesheet) return "";
  try {
    const url = new URL(value, location.href);
    if (url.origin !== location.origin || url.username || url.password || url.search || url.hash) return "";
    if (stylesheet && /^\/assets\/[\w.-]+\.css$/.test(url.pathname)) return url.href;
    if (image && /^\/(?:(?:assets|authors|healthhack|kindness|mlai-studio|press-kit|sponsor-logos|vibe-raising|volunteers)\/[\w./-]+|[\w.-]+)\.(?:avif|gif|jpe?g|png|svg|webp)$/i.test(url.pathname)) return url.href;
  } catch {
    // Ignore non-URL attribute values.
  }
  return "";
}

export const websiteReplay: PostHogConfig["session_recording"] = {
  maskAllInputs: true,
  maskTextSelector: ".ph-mask, [data-ph-mask]",
  maskAllElementAttributes: false,
  maskAttributeFn: renderingAttribute,
  inlineStylesheet: false,
  blockSelector: privateElements.join(", "),
  slimDOMOptions: "all",
  recordCrossOriginIframes: false,
  captureJsonLd: false,
  recordHeaders: false,
  recordBody: false,
  maskCapturedNetworkRequestFn(request) {
    // The recorder uses this hook for its page URL as well as network entries.
    if (request.entryType || request.name !== location.href || !canStartMarketingAnalytics(request.name)) return null;
    return { ...request, name: location.origin + location.pathname };
  },
};
