import type { Event } from "./events";
import { getCachedValue } from "./server-cache";

type CalendarBindings = Partial<Pick<Env, "LUMA_AUSTRALIAN_AI_API_KEY" | "LUMA_API_KEY">>;

interface LumaListing {
  id: string;
  platform: string;
  access: string;
  visibility: string;
  name: string;
  start_at: string;
  end_at?: string;
  timezone?: string;
  url: string;
  cover_url?: string;
  location_visibility?: string;
  geo_address_json?: {
    full_address?: string;
    address?: string;
    city?: string;
    region?: string;
    country?: string;
  } | null;
}

const CACHE_TTL_MS = 10 * 60 * 1000;
const MAX_PAGES = 10;

function address(event: LumaListing): string {
  const geo = event.geo_address_json;
  if (!geo) return "";
  const city = [geo.city, geo.region, geo.country].filter(Boolean).join(", ");
  // The managing key sees the full address even when it is for guests only.
  if (event.location_visibility !== "public") return city;
  return geo.full_address || [geo.address, city].filter(Boolean).join(", ");
}

// Both API keys can read confidential fields. Only cache public card fields.
function publicCard(event: LumaListing): Event | null {
  if (
    event.visibility !== "public" ||
    (event.access !== "manage" && event.access !== "view") ||
    typeof event.name !== "string" || !event.name.trim() ||
    !Number.isFinite(Date.parse(event.start_at)) ||
    !URL.canParse(event.url)
  ) return null;
  const url = new URL(event.url);
  if (
    url.protocol !== "https:" ||
    !["luma.com", "lu.ma"].includes(url.host) ||
    url.username || url.password || url.pathname === "/"
  ) return null;

  return {
    _id: event.id,
    name: event.name,
    startDate: event.start_at,
    timezone: event.timezone,
    endDate: event.end_at,
    bannerImage: event.cover_url ? { url: event.cover_url } : undefined,
    eventLocation: { address: address(event) },
    slug: url.pathname.slice(1),
    published: true,
    source: "luma",
    url: url.origin + url.pathname,
  };
}

type Calendar = Map<string, Event | null>;

// Only our own error messages are safe to log. JSON errors can quote private fields.
class CalendarError extends Error {}

async function readCalendar(apiKey: string): Promise<Calendar> {
  const result: Calendar = new Map();
  const url = new URL("https://public-api.luma.com/v1/calendars/events/list");
  url.searchParams.set("after", new Date().toISOString());
  url.searchParams.set("status", "approved");
  url.searchParams.set("platforms", "luma");
  url.searchParams.append("access", "manage");
  url.searchParams.append("access", "view");
  url.searchParams.set("sort_column", "start_at");
  url.searchParams.set("sort_direction", "asc");
  url.searchParams.set("pagination_limit", "100");

  // One budget covers every page and response body for this calendar.
  const signal = AbortSignal.timeout(8000);
  const cursors = new Set<string>();
  for (let page = 0; page < MAX_PAGES; page++) {
    const response = await fetch(url.toString(), {
      signal,
      headers: { "x-luma-api-key": apiKey },
    });
    if (!response.ok) throw new CalendarError(`Luma returned HTTP ${response.status}`);
    const data = await response.json() as {
      entries: LumaListing[];
      has_more: boolean;
      next_cursor?: string;
    };
    if (!Array.isArray(data?.entries) || typeof data.has_more !== "boolean") {
      throw new CalendarError("Invalid Luma calendar response");
    }
    for (const event of data.entries) {
      if (event?.platform !== "luma" || typeof event.id !== "string" || !event.id.trim()) continue;
      if (result.get(event.id) !== null) result.set(event.id, publicCard(event));
    }
    if (!data.has_more) return result;
    if (!data.next_cursor || cursors.has(data.next_cursor)) {
      throw new CalendarError("Invalid Luma pagination cursor");
    }
    cursors.add(data.next_cursor);
    url.searchParams.set("pagination_cursor", data.next_cursor);
  }
  throw new CalendarError("Incomplete Luma calendar after page limit");
}

async function cachedCalendar(source: string, key?: string): Promise<Calendar> {
  const apiKey = key?.trim();
  if (!apiKey) return new Map();
  return getCachedValue<Calendar>(
    `luma-events:${source}`,
    CACHE_TTL_MS,
    () => readCalendar(apiKey),
    new Map(),
    (error) => console.error(`Unable to load ${source} events`,
      error instanceof CalendarError ? error.message : "Luma request failed"),
  );
}

/** Combine simultaneous reads, keeping one public card per native event ID. */
export async function fetchEvents(env: CalendarBindings): Promise<Event[]> {
  const [primary, legacy] = await Promise.all([
    cachedCalendar("australian-ai", env.LUMA_AUSTRALIAN_AI_API_KEY),
    cachedCalendar("mlai", env.LUMA_API_KEY),
  ]);
  const events: Event[] = [];
  const now = Date.now();
  for (const id of new Set([...primary.keys(), ...legacy.keys()])) {
    // A non-public listing on either calendar must suppress a stale public copy.
    if (primary.get(id) === null || legacy.get(id) === null) continue;
    const event = primary.get(id) ?? legacy.get(id);
    if (event && Date.parse(event.startDate) >= now) events.push(event);
  }
  return events.sort((a, b) => Date.parse(a.startDate) - Date.parse(b.startDate));
}
