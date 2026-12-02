import type { PostHogConfig } from "posthog-js";
import { canStartMarketingAnalytics } from "../../lib/analytics-privacy";
import { privateElements } from "./policy";

export const websiteReplay: PostHogConfig["session_recording"] = {
  maskAllInputs: true,
  maskTextSelector: "*",
  maskAllElementAttributes: true,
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
