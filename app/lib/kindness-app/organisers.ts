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

export const DEADLINE_SHIFTS = [-30, -15, 15, 30, 60] as const;

export function shiftDeadline(iso: string, minutes: number): string {
  return new Date(Date.parse(iso) + minutes * 60000).toISOString();
}

export function shiftLabel(minutes: number): string {
  return `${minutes > 0 ? "+" : "−"}${Math.abs(minutes)} min`;
}
