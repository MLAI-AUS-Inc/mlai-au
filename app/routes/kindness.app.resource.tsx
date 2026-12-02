import { redirect } from "react-router";
import type { Route } from "./+types/kindness.app.resource";
import { requireUser, responseHeaders } from "~/lib/kindness-app/backend.server";
import { getResources } from "~/lib/kindness-app/teams.server";
import { resourceLinks } from "~/lib/kindness-app/challenges.server";
import { isReleased } from "~/lib/kindness-app/resources";

/** A saved/guessed deep link must re-check the canonical embargo on every request. */
export async function loader({ request, params }: Route.LoaderArgs) {
  const { ctx } = await requireUser(request);
  const headers = responseHeaders(ctx);
  headers.set("X-Robots-Tag", "noindex, nofollow");
  headers.set("Referrer-Policy", "no-referrer");
  if (!/^\d+$/.test(params.resourceId || "") || !/^\d+$/.test(params.linkIndex || "")) throw new Response("Not found", { status: 404, headers });
  let resources;
  try { resources = await getResources(ctx); }
  catch { throw new Response("Resource unavailable", { status: 503, headers }); }
  const resource = resources.find(item => item.id === Number(params.resourceId) && isReleased(item));
  const target = resource && resourceLinks(resource)[Number(params.linkIndex)];
  if (!target) throw new Response("Not found", { status: 404, headers });
  return redirect(target, { headers });
}
