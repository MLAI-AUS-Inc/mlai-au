import { data, useLoaderData } from "react-router";
import type { Route } from "./+types/kindness.app.briefs";
import { ResourceCard, kindnessAppMeta, kindnessHeaders } from "~/components/kindness-app/ui";
import { requireUser, responseHeaders } from "~/lib/kindness-app/backend.server";
import { getResources, type KindnessResource } from "~/lib/kindness-app/teams.server";

export const headers: Route.HeadersFunction = kindnessHeaders;
export const meta: Route.MetaFunction = () => kindnessAppMeta("Briefs");

const INFO_CATEGORIES = new Set(["schedule", "judging"]);

export async function loader({ request }: Route.LoaderArgs) {
  const { ctx } = await requireUser(request);
  let failed = false;
  const resources = await getResources(ctx).catch((): KindnessResource[] => {
    failed = true;
    return [];
  });
  const briefs = resources.filter(item => !INFO_CATEGORIES.has((item.category || "").toLowerCase()));
  return data({ briefs, failed }, { headers: responseHeaders(ctx) });
}

export default function KindnessAppBriefs() {
  const { briefs, failed } = useLoaderData<typeof loader>();
  return (
    <>
      <div>
        <h1 className="ka-title">The briefs</h1>
        <p className="ka-lede">
          Each brief comes from a for-purpose business with a real problem. New briefs and videos appear here as soon as
          they're released.
        </p>
      </div>
      {failed ? (
        <div className="ka-card">
          <p>We couldn't load the briefs just now. Refresh the page to try again.</p>
        </div>
      ) : briefs.length ? (
        <div className="ka-section">
          {briefs.map(item => <ResourceCard key={item.id} resource={item} />)}
        </div>
      ) : (
        <div className="ka-card">
          <h2>Not released yet</h2>
          <p>Challenges are revealed at the end of team formation on Friday night. Refresh this page then.</p>
        </div>
      )}
    </>
  );
}
