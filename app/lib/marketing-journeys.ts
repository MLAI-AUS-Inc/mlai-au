// Only these complete tuples may cross from a tagged landing into a clean document.
const campaigns = {
  newsletter: { campaign_source: "newsletter", campaign_medium: "email", campaign_name: "mlai_updates" },
  linkedin: { campaign_source: "linkedin", campaign_medium: "social", campaign_name: "mlai_updates" },
} as const;

export type Campaign = keyof typeof campaigns;
export const campaignFields = (key?: Campaign) => key ? campaigns[key] : {};
const landings = new Set(["/", "/kindness", "/mlai-studio"]);
const consentKey = "mlai:marketing-consent";
export const receiptMessages = {
  studio_project_brief_submitted: "Your brief is with MLAI Studio. The team will review the work and contact you about the next step.",
  studio_builder_application_submitted: "Your application is with MLAI Studio. The team will review your work and get in touch when there’s a project match.",
} as const;
export type StudioOutcome = keyof typeof receiptMessages;

export function campaignLanding(url: URL) {
  return landings.has(url.pathname) && url.origin === "https://mlai.au" && !url.username && !url.password;
}

export function campaignFor(url: URL): Campaign | undefined {
  if (!campaignLanding(url) || url.hash) return;
  const params = url.searchParams;
  if (params.size !== 3) return;
  for (const key of Object.keys(campaigns) as Campaign[]) {
    const campaign = campaigns[key];
    if (params.get("utm_source") === campaign.campaign_source &&
        params.get("utm_medium") === campaign.campaign_medium &&
        params.get("utm_campaign") === campaign.campaign_name) return key;
  }
}

export function privacySignal(target: Window) {
  const navigator = target.navigator as Navigator & { globalPrivacyControl?: boolean };
  return navigator?.doNotTrack === "1" || navigator?.globalPrivacyControl === true;
}

export function marketingChoice(target: Window): "granted" | "denied" | null {
  if (privacySignal(target)) return "denied";
  try {
    const choice = target.localStorage.getItem(consentKey);
    return choice === "granted" || choice === "denied" ? choice : null;
  } catch { return "denied"; }
}

export function saveMarketingChoice(target: Window, grant: boolean) {
  try { target.localStorage.setItem(consentKey, grant ? "granted" : "denied"); } catch { /* fail closed */ }
}

export function studioForm(url: URL): StudioOutcome | undefined {
  if (url.origin !== "https://mlai.au" || url.username || url.password || url.search) return;
  if (url.pathname === "/mlai-studio/start-project" && !url.hash) return "studio_project_brief_submitted";
  if (url.pathname === "/mlai-studio/build-with-us" && (!url.hash || url.hash === "#apply")) return "studio_builder_application_submitted";
}

const pendingJourney = "mlai:pending-marketing-journey";

// A router is free to replace history.state while a document unloads. A tab-local
// handoff survives that navigation and contains only the fixed label and its expiry.
export function openCleanLanding(target: Window, path: string, journey: Campaign | StudioOutcome) {
  if (marketingChoice(target) !== "granted" || !landings.has(path)) return;
  try {
    target.sessionStorage.setItem(pendingJourney, JSON.stringify({ path, journey, created: Date.now() }));
  } catch {
    // Preserve the form's inline confirmation if the receipt cannot be transferred.
    if (Object.hasOwn(receiptMessages, journey)) return;
  }
  target.location.replace(path);
}

export function takeJourney(target: Window): { campaign?: Campaign; outcome?: StudioOutcome } {
  try {
    const stored = target.sessionStorage.getItem(pendingJourney);
    if (!stored) return {};
    target.sessionStorage.removeItem(pendingJourney);
    if (marketingChoice(target) !== "granted") return {};
    const { journey, created, path } = JSON.parse(stored);
    const url = new URL(target.location.href);
    const age = Date.now() - created;
    if (typeof created !== "number" || age < 0 || age > 60000 || typeof journey !== "string" ||
        url.origin !== "https://mlai.au" || url.pathname !== path || !landings.has(path) || url.search || url.hash) return {};
    if (Object.hasOwn(campaigns, journey)) return { campaign: journey as Campaign };
    if (path === "/mlai-studio" && Object.hasOwn(receiptMessages, journey)) return { outcome: journey as StudioOutcome };
  } catch { /* unavailable storage or corrupt record */ }
  return {};
}

// Receipt text can stay mounted. Its analytics event belongs to the first clean
// Studio impression following this accepted submission.
export function consumeStudioOutcome(pending: { current?: StudioOutcome }, href: string) {
  if (href !== "https://mlai.au/mlai-studio") return;
  const outcome = pending.current;
  pending.current = undefined;
  return outcome;
}
