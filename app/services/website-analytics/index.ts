import { memberSignInUrl } from "../../lib/member-entry";
import { loadAnalyticsClient } from "./client";
import { canCaptureDocument } from "./policy";

let client: ReturnType<typeof loadAnalyticsClient> | undefined;
let viewedPath: string | undefined;

/** Called only after the root establishes the public marketing document boundary. */
export function trackPublicDocument(token: string | undefined) {
  if (!token || !canCaptureDocument()) return;
  const path = location.pathname;
  client ??= loadAnalyticsClient(token).catch(() => undefined);
  void client.then((sdk) => {
    if (sdk && canCaptureDocument() && location.pathname === path && viewedPath !== path) {
      sdk.capture("$pageview");
      viewedPath = path;
    }
  });
  const portalUrl = memberSignInUrl();
  const onClick = (event: MouseEvent) => {
    const anchor = event.target instanceof Element ? event.target.closest("a") : null;
    if (anchor?.href !== portalUrl || !canCaptureDocument()) return;
    void client?.then((sdk) => {
      if (location.pathname === path && canCaptureDocument()) sdk?.capture("portal_link_clicked", {}, { transport: "sendBeacon" });
    });
  };
  document.addEventListener("click", onClick, true);
  return () => document.removeEventListener("click", onClick, true);
}
