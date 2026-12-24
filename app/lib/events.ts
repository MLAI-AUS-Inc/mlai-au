export const PUBLIC_CALENDAR_URL = "https://luma.com/australian-ai";

export interface Event {
  _id: string;
  name: string;
  startDate: string;
  /** Organiser-provided IANA timezone, when available. */
  timezone?: string;
  endDate?: string;
  bannerImage?: { url: string };
  eventLocation: {
    address: string;
  };
  slug: string;
  published: boolean;
  source: "luma";
  /** External URL to the event page */
  url?: string;
}

export function getEventUrl(event: Event): string {
  return event.url || `https://lu.ma/${event.slug}`;
}
