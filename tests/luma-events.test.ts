import { afterEach, beforeEach, expect, setSystemTime, spyOn, test } from "bun:test";
import { fetchEvents } from "../app/lib/events.server";
import { PUBLIC_CALENDAR_URL } from "../app/lib/events";
import { PK_SOCIAL } from "../app/data/press-kit";

const both = { LUMA_AUSTRALIAN_AI_API_KEY: "new-key", LUMA_API_KEY: "old-key" };
const originalFetch = globalThis.fetch;
let now = Date.parse("2031-01-01T00:00:00Z");
const calls: { url: URL; key: string | null; signal?: AbortSignal | null }[] = [];
let respond: (key: string | null, url: URL) => Response;

beforeEach(() => {
  // Expire previous test cards and both completed Worker caches.
  now += 86_400_000;
  setSystemTime(now);
  calls.length = 0;
  globalThis.fetch = (async (input, options) => {
    const url = new URL(String(input));
    const key = new Headers(options?.headers).get("x-luma-api-key");
    calls.push({ url, key, signal: options?.signal });
    return respond(key, url);
  }) as typeof fetch;
});

afterEach(() => {
  globalThis.fetch = originalFetch;
  setSystemTime();
});

function event(id: string, override = {}) {
  return {
    id, name: "Co-working", platform: "luma", visibility: "public", access: "manage",
    url: `https://luma.com/${id}`, start_at: new Date(now + 300_000).toISOString(),
    timezone: "Australia/Melbourne", ...override,
  };
}

function page(entries: unknown[], next?: string) {
  return Response.json({ entries, has_more: !!next, next_cursor: next });
}

test("Australian AI is the public destination and wins shared IDs across all listing pages", async () => {
  expect(PUBLIC_CALENDAR_URL).toBe("https://luma.com/australian-ai");
  expect(PK_SOCIAL.find(({ label }) => label === "Luma")).toMatchObject({
    href: PUBLIC_CALENDAR_URL, handle: "luma.com/australian-ai",
  });
  respond = (key, url) => {
    if (key === "old-key") return page([event("shared"), event("legacy-only")]);
    if (url.searchParams.has("pagination_cursor")) return page([event("shared", { name: "Primary title", access: "view" })]);
    return page([event("primary-only", { start_at: new Date(now + 600_000).toISOString() })], "page-two");
  };
  const cards = await fetchEvents(both);
  expect(cards.map(e => e._id)).toEqual(["shared", "legacy-only", "primary-only"]);
  expect(cards[0].name).toBe("Primary title");
  expect(calls).toHaveLength(3);
  for (const { url } of calls) {
    expect(url.origin + url.pathname).toBe("https://public-api.luma.com/v1/calendars/events/list");
    expect(url.searchParams.getAll("access")).toEqual(["manage", "view"]);
    expect(url.searchParams.get("status")).toBe("approved");
    expect(url.searchParams.get("platforms")).toBe("luma");
    expect(url.searchParams.has("after")).toBe(true);
  }
  const primary = calls.filter(c => c.key === "new-key");
  expect(primary[1].url.searchParams.get("pagination_cursor")).toBe("page-two");
  expect(primary[1].signal).toBe(primary[0].signal);

  // A missing credential must never return the other source's cached rows.
  expect((await fetchEvents({ LUMA_API_KEY: "old-key" })).map(e => e._id)).toEqual(["shared", "legacy-only"]);
  expect((await fetchEvents({ LUMA_AUSTRALIAN_AI_API_KEY: "new-key" })).map(e => e._id)).toEqual(["shared", "primary-only"]);
  expect(await fetchEvents({})).toEqual([]);
  expect(calls).toHaveLength(3);
  setSystemTime(now + 301_000);
  expect((await fetchEvents(both)).map(e => e._id)).toEqual(["primary-only"]);
  expect(calls).toHaveLength(3);
});

test("only safe public fields survive merging with privileged and confidential listings", async () => {
  respond = key => key === "new-key" ? page([
    event("private", { visibility: "private" }),
    event("members", { visibility: "members-only" }),
    event("unknown", { visibility: undefined }),
    event("hidden-on-legacy"),
    event("past", { start_at: new Date(now - 1000).toISOString() }),
    event("unsafe", { url: "javascript:void(0)" }),
    event("guest", { location_visibility: "guests-only", geo_address_json: {
      city: "Sydney", full_address: "hidden-secret", address: "hidden-secret",
    }, meeting_url: "hidden-secret", submitted_by: { email: "hidden-secret" },
      url: "https://luma.com/guest?token=hidden-secret" }),
    event("venue", { location_visibility: "public", geo_address_json: { full_address: "Town Hall" } }),
  ]) : page([event("private"), event("hidden-on-legacy", { visibility: "private" })]);
  const cards = await fetchEvents(both);
  expect(cards.map(e => e._id)).toEqual(["guest", "venue"]);
  expect(cards.map(e => e.eventLocation.address)).toEqual(["Sydney", "Town Hall"]);
  expect(JSON.stringify(cards)).not.toContain("hidden-secret");
});

test("failed pages are discarded independently and retried without losing the other calendar", async () => {
  const error = spyOn(console, "error").mockImplementation(() => {});
  try {
    respond = key => key === "new-key"
      ? page([event("partial")], "repeated")
      : page([event("legacy")]);
    expect((await fetchEvents(both)).map(e => e._id)).toEqual(["legacy"]);
    expect(calls).toHaveLength(3);
    respond = () => new Response("private-provider-response", { status: 429 });
    expect((await fetchEvents(both)).map(e => e._id)).toEqual(["legacy"]);
    expect(JSON.stringify(error.mock.calls)).not.toContain("private-provider-response");
    respond = () => page([event("recovered")]);
    expect((await fetchEvents(both)).map(e => e._id)).toEqual(["recovered", "legacy"]);
    expect(calls.filter(c => c.key === "old-key")).toHaveLength(1);
    setSystemTime(now + 700_000);
    respond = key => key === "new-key" ? page([event("fresh", { start_at: new Date(now + 800_000).toISOString() })])
      : new Response("not authorised", { status: 403 });
    expect((await fetchEvents(both)).map(e => e._id)).toEqual(["fresh"]);
  } finally {
    error.mockRestore();
  }
});
