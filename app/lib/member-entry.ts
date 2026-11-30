/** Public entry links select fixed member routes; they never transfer credentials. */
export type MemberJoinIntent = "explore" | "learn" | "volunteer" | "startup";

const destinations: Record<MemberJoinIntent, { path: string; intent: string }> = {
  explore: { path: "/home", intent: "explore" },
  learn: { path: "/home", intent: "learn" },
  // Volunteer is a destination, not a new backend admission category.
  volunteer: { path: "/volunteer", intent: "explore" },
  startup: { path: "/my-startup", intent: "startup" },
};

export function normalizeMemberJoinIntent(value: unknown): MemberJoinIntent {
  return typeof value === "string" && Object.hasOwn(destinations, value)
    ? (value as MemberJoinIntent)
    : "explore";
}

function memberOrigin(configured = import.meta.env.VITE_MLAI_CHAT_WEB_URL || "https://chat.mlai.au/"): string {
  const url = new URL(configured);
  const loopback = ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
  if (
    (url.protocol !== "https:" && !(url.protocol === "http:" && loopback)) ||
    url.username || url.password || url.pathname !== "/" || url.search || url.hash
  ) {
    throw new Error("Configure the member app with an HTTPS origin or a local loopback origin.");
  }
  return url.origin;
}

export function memberJoinUrl(value: unknown = "explore", configuredOrigin?: string): string {
  const destination = destinations[normalizeMemberJoinIntent(value)];
  const url = new URL(destination.path, memberOrigin(configuredOrigin));
  url.searchParams.set("intent", destination.intent);
  return url.href;
}

export function memberSignInUrl(configuredOrigin?: string): string {
  return new URL("/home", memberOrigin(configuredOrigin)).href;
}

/** Strip unrecognised query inputs before rendering/analytics, with a local redirect. */
export function canonicalJoinPath(value: unknown): string {
  const intent = normalizeMemberJoinIntent(value);
  return intent === "explore" ? "/join" : `/join?intent=${intent}`;
}

/** Independent rollout control; presentation never replaces backend admission. */
export function founderMemberEntryEnabled(value = import.meta.env.VITE_MY_STARTUP_MEMBER_ENTRY_ENABLED): boolean {
  return value === "true";
}
