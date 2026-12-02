import type { CaptureResult } from "posthog-js";
import { canCaptureDocument } from "./policy";

/** Keep the SDK's structural click selector and the identifiers needed to open its replay. */
export function publicEvent(event: CaptureResult): CaptureResult | null {
  if (!canCaptureDocument()) return null;
  const p = event.properties;
  const properties: CaptureResult["properties"] = {
    token: p.token,
    distinct_id: p.distinct_id,
    $session_id: p.$session_id,
    $window_id: p.$window_id,
    $process_person_profile: false,
    $geoip_disable: true,
    surface: "website",
    public_path: location.pathname,
    $current_url: location.origin + location.pathname,
  };

  switch (event.event) {
    case "$pageview":
    case "portal_link_clicked":
      break;
    case "$autocapture":
      if (p.$event_type !== "click" || !p.$elements_chain) return null;
      properties.$event_type = "click";
      properties.$elements_chain = p.$elements_chain;
      properties.$ce_version = p.$ce_version;
      break;
    case "$snapshot":
      properties.$snapshot_data = p.$snapshot_data;
      properties.$snapshot_bytes = p.$snapshot_bytes;
      properties.$snapshot_host = location.hostname;
      properties.$lib = p.$lib;
      properties.$lib_version = p.$lib_version;
      break;
    default:
      return null;
  }

  return { uuid: event.uuid, timestamp: event.timestamp, event: event.event, properties };
}
