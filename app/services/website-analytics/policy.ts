import { canStartMarketingAnalytics } from "../../lib/analytics-privacy";

// Share the exclusions between click capture and the replay DOM recorder.
export const privateElements = [
  "form", "input", "textarea", "select", '[role="textbox"]', "[contenteditable]", "iframe", "output",
  "[data-clarity-mask]",
  ".ph-no-capture", "[data-ph-no-capture]", ".ph-sensitive",
];

export function canCaptureDocument() {
  return navigator.doNotTrack !== "1" &&
    !(navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl &&
    canStartMarketingAnalytics(location.href, document.referrer) &&
    !document.querySelector('meta[name="robots"]')?.getAttribute("content")?.toLowerCase().includes("noindex");
}
