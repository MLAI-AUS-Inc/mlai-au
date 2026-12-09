// Optional public calendar data for a prerendered article. A failed refresh must
// never replace the article itself with the router's error document.
import type { Route } from "./+types/article-events";
import { getEnv } from "~/lib/env.server";
import { fetchEvents } from "~/lib/events";

export async function loader({ context }: Route.LoaderArgs) {
  const events = await fetchEvents({ lumaApiKey: (getEnv(context) as { LUMA_API_KEY?: string }).LUMA_API_KEY });
  return Response.json(events, {
    headers: { "X-Robots-Tag": "noindex", "Cache-Control": "public, max-age=300" },
  });
}
