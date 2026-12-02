import { publicEvent } from "./events";
import { canCaptureDocument, privateElements } from "./policy";
import { websiteReplay } from "./replay";

export async function loadAnalyticsClient(token: string) {
  const [{ default: posthog }] = await Promise.all([
    import("posthog-js/dist/module.no-external"),
    import("posthog-js/dist/posthog-recorder"),
  ]);
  if (!canCaptureDocument()) return;
  return posthog.init(token, {
    api_host: "https://us.i.posthog.com",
    persistence: "sessionStorage",
    cross_subdomain_cookie: false,
    person_profiles: "never",
    autocapture: {
      dom_event_allowlist: ["click"],
      css_selector_ignorelist: [...privateElements, ".ph-no-autocapture", "[data-ph-no-autocapture]"],
    },
    mask_all_text: true,
    mask_all_element_attributes: true,
    capture_pageview: false,
    capture_pageleave: false,
    rageclick: false,
    capture_dead_clicks: false,
    capture_exceptions: false,
    capture_performance: false,
    capture_heatmaps: false,
    enable_recording_console_log: false,
    session_recording: websiteReplay,
    disable_capture_url_hashes: true,
    disable_external_dependency_loading: true,
    disable_surveys: true,
    disable_product_tours: true,
    advanced_disable_feature_flags: true,
    request_batching: false,
    respect_dnt: true,
    before_send: publicEvent,
  });
}
