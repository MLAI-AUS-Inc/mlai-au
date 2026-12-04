// Participant locations and organiser deadline controls for Hacks of Kindness.

export const LOCATIONS = [
  { value: "sydney", label: "Sydney" },
  { value: "melbourne", label: "Melbourne" },
  { value: "virtual", label: "Virtual" },
] as const;

export type KindnessLocation = (typeof LOCATIONS)[number]["value"];

export function isLocation(value: unknown): value is KindnessLocation {
  return LOCATIONS.some(location => location.value === value);
}

export function locationLabel(value: string | null | undefined): string {
  return LOCATIONS.find(location => location.value === value)?.label ?? "Not chosen";
}

/** The page to set your location, coming back to `next` afterwards. */
export const LOCATION_PATH = "/kindness/app/location";

const EVENT_ZONE = "Australia/Sydney";

/** Minutes Sydney is ahead of UTC at this instant (660 in summer, 600 in winter). */
function sydneyOffsetMinutes(instant: number): number {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-AU", {
      timeZone: EVENT_ZONE,
      hourCycle: "h23",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    })
      .formatToParts(new Date(instant))
      .map(part => [part.type, part.value]),
  );
  const asUtc = Date.UTC(+parts.year, +parts.month - 1, +parts.day, +parts.hour, +parts.minute, +parts.second);
  return Math.round((asUtc - Math.floor(instant / 1000) * 1000) / 60000);
}

/** "2026-12-05T15:00" typed as Sydney time, to an exact ISO time. Null if it isn't a valid time. */
export function sydneyLocalToIso(value: string | null | undefined): string | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(String(value || "").trim());
  if (!match) return null;
  const [year, month, day, hour, minute] = match.slice(1).map(Number);
  const wallAsUtc = Date.UTC(year, month - 1, day, hour, minute);
  const check = new Date(wallAsUtc);
  if (check.getUTCMonth() !== month - 1 || check.getUTCDate() !== day || hour > 23 || minute > 59) return null;
  // Two passes settle the offset, including either side of a daylight-saving change.
  let instant = wallAsUtc - sydneyOffsetMinutes(wallAsUtc) * 60000;
  instant = wallAsUtc - sydneyOffsetMinutes(instant) * 60000;
  return new Date(instant).toISOString();
}

/** An exact time as "YYYY-MM-DDTHH:mm" in Sydney, for a datetime-local input. */
export function isoToSydneyLocal(iso: string): string {
  const instant = Date.parse(iso);
  const local = new Date(instant + sydneyOffsetMinutes(instant) * 60000);
  return local.toISOString().slice(0, 16);
}

export const MAX_PITCH_ROOMS = 12;

/** A link we'll show teams as a Zoom room: https only, no credentials. */
export function isMeetingLink(value: string): boolean {
  if (value.length > 500) return false;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && url.hostname.includes(".") && !url.username && !url.password;
  } catch {
    return false;
  }
}

/** Short room codes: rooms are named automatically, e.g. "SYD 1", "VRT 2". */
export const ROOM_PREFIX: Record<KindnessLocation, string> = { sydney: "SYD", melbourne: "MEL", virtual: "VRT" };
export const MAX_ROOMS_PER_LOCATION = 6;

export function roomName(location: KindnessLocation, n: number): string {
  return `${ROOM_PREFIX[location]} ${n}`;
}

/**
 * Rows from the rooms form: room_url_<location>_<i> (and room_id_<location>_<i>
 * for a saved room). Organisers only paste links; blank boxes are skipped and
 * each location's rooms are numbered 1..n in order.
 */
export type RoomRow = { id?: number; name: string; url: string; location: string };

export function parseRoomRows(form: FormData): { rooms: RoomRow[] } | { error: string } {
  const rooms: RoomRow[] = [];
  for (const { value: location } of LOCATIONS) {
    let n = 0;
    for (let index = 0; index < MAX_ROOMS_PER_LOCATION; index++) {
      const url = String(form.get(`room_url_${location}_${index}`) || "").trim();
      if (!url) continue;
      n += 1;
      const name = roomName(location, n);
      if (!isMeetingLink(url)) return { error: `${name} needs a full Zoom link starting with https://` };
      const id = Number(form.get(`room_id_${location}_${index}`));
      const row = { name, url, location };
      rooms.push(Number.isInteger(id) && id > 0 ? { id, ...row } : row);
    }
  }
  if (!rooms.length) return { error: "Add at least one Zoom link." };
  if (rooms.length > MAX_PITCH_ROOMS) return { error: `Up to ${MAX_PITCH_ROOMS} rooms in total.` };
  return { rooms };
}
