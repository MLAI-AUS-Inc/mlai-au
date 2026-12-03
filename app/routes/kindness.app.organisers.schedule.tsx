import { data, Link, useLoaderData } from "react-router";
import type { Route } from "./+types/kindness.app.organisers.schedule";
import { kindnessAppMeta, kindnessHeaders } from "~/components/kindness-app/ui";
import { ScheduleTable } from "~/components/kindness-app/schedule-grid";
import { BackendError, responseHeaders } from "~/lib/kindness-app/backend.server";
import { scheduleGrid } from "~/lib/kindness-app/schedule-grid";
import { getPitchSchedule } from "~/lib/kindness-app/teams.server";
import { requireStaff } from "~/lib/kindness-app/staff.server";

export const headers: Route.HeadersFunction = kindnessHeaders;
export const meta: Route.MetaFunction = () => kindnessAppMeta("Pitch schedule");

export async function loader({ request }: Route.LoaderArgs) {
  const { ctx } = await requireStaff(request);
  const schedule = await getPitchSchedule(ctx).catch((error: unknown) => {
    console.warn("Kindness schedule load failed", error instanceof BackendError ? error.status : error);
    return null;
  });
  return data(
    { grid: schedule ? scheduleGrid(schedule) : null, published: schedule?.published ?? false },
    { headers: responseHeaders(ctx) },
  );
}

export default function KindnessOrganiserSchedule() {
  const { grid, published } = useLoaderData<typeof loader>();
  return (
    <section className="ka-schedule-page">
      <div className="ka-row ka-wrap ka-schedule-head">
        <h1 className="ka-title">Pitch schedule</h1>
        <p className={published ? "ka-status ka-status--live" : "ka-status"}>
          {published ? "Published to teams" : "Not published yet"}
        </p>
      </div>
      {grid ? <ScheduleTable grid={grid} /> : <p>We couldn't load the schedule just now. Refresh to try again.</p>}
      <p className="ka-no-print">
        <Link className="ka-link" to="/kindness/app/organisers">Back to the Organisers page</Link>
      </p>
    </section>
  );
}
