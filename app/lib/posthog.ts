import type { CaptureResult } from "posthog-js";
import { canStartMarketingAnalytics } from "./analytics-privacy";
import { memberSignInUrl } from "./member-entry";

function permitted() {
  return navigator.doNotTrack !== "1" &&
    !(navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl &&
    canStartMarketingAnalytics(window.location.href, document.referrer) &&
    !document.querySelector<HTMLMetaElement>('meta[name="robots"]')?.content?.toLowerCase().includes("noindex");
}

function publicEvent(event: CaptureResult): CaptureResult | null {
  if (!permitted() || (event.event !== "$pageview" && event.event !== "portal_link_clicked")) return null;
  return {
    uuid: event.uuid, timestamp: event.timestamp, event: event.event,
    properties: {
      token: event.properties.token,
      distinct_id: event.properties.distinct_id,
      $process_person_profile: false,
      $geoip_disable: true,
      surface: "website",
      public_path: location.pathname,
    },
  };
}

async function loadClient(token: string) {
  const { default: posthog } = await import("posthog-js/dist/module.slim.no-external");
  if (!permitted()) return;
  return posthog.init(token, {
    api_host: "https://us.i.posthog.com",
    persistence: "memory",
    cross_subdomain_cookie: false,
    person_profiles: "never",
    autocapture: false,
    capture_pageview: false,
    capture_pageleave: false,
    capture_dead_clicks: false,
    capture_exceptions: false,
    disable_session_recording: true,
    disable_external_dependency_loading: true,
    advanced_disable_flags: true,
    capture_performance: false,
    request_batching: false,
    respect_dnt: true,
    before_send: publicEvent,
  });
}

let client: ReturnType<typeof loadClient> | undefined;
let viewedPath: string | undefined;

/** Called only after the root establishes the public marketing document boundary. */
export function trackPublicDocument(token: string | undefined) {
  if (!token || !permitted()) return;
  const path = location.pathname;
  client ??= loadClient(token).catch(() => undefined);
  void client.then((sdk) => {
    if (sdk && permitted() && location.pathname === path && viewedPath !== path) {
      sdk.capture("$pageview");
      viewedPath = path;
    }
  });
  const portalUrl = memberSignInUrl();
  const onClick = (event: MouseEvent) => {
    const anchor = event.target instanceof Element ? event.target.closest("a") : null;
    if (anchor?.href !== portalUrl || !permitted()) return;
    void client?.then((sdk) => {
      if (location.pathname === path && permitted()) sdk?.capture("portal_link_clicked", {}, { transport: "sendBeacon" });
    });
  };
  document.addEventListener("click", onClick, true);
  return () => document.removeEventListener("click", onClick, true);
}
