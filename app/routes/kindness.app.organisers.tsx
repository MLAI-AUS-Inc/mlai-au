import { data, Form, redirect, useActionData, useLoaderData, useNavigation } from "react-router";
import type { Route } from "./+types/kindness.app.organisers";
import { Button, Notice, kindnessAppMeta, kindnessHeaders, releaseFormat } from "~/components/kindness-app/ui";
import { BackendError, backendMessage, requireUser, responseHeaders } from "~/lib/kindness-app/backend.server";
import {
  DEADLINE_SHIFTS,
  LOCATIONS,
  isoToSydneyLocal,
  locationLabel,
  shiftDeadline,
  shiftLabel,
  sydneyLocalToIso,
} from "~/lib/kindness-app/organisers";
import { SUBMISSION_DEADLINE, isSubmissionOpen } from "~/lib/kindness-app/submissions";
import {
  getAllTeams,
  getHackathon,
  getSubmissionDeadline,
  setSubmissionDeadline,
  type KindnessStaffTeams,
} from "~/lib/kindness-app/teams.server";

export const headers: Route.HeadersFunction = kindnessHeaders;
export const meta: Route.MetaFunction = () => kindnessAppMeta("Organisers");

async function requireStaff(request: Request) {
  const session = await requireUser(request);
  if (!session.user.is_staff) throw redirect("/kindness/app", { headers: responseHeaders(session.ctx) });
  return session;
}

export async function loader({ request }: Route.LoaderArgs) {
  const { ctx } = await requireStaff(request);
  const [hackathon, teams] = await Promise.all([
    getHackathon(ctx).catch(() => null),
    getAllTeams(ctx).then(
      (value): KindnessStaffTeams | null => value,
      (error: unknown) => {
        console.warn("Kindness organisers: teams load failed", error instanceof BackendError ? error.status : error);
        return null;
      },
    ),
  ]);
  const deadline = hackathon?.submission_deadline || SUBMISSION_DEADLINE;
  return data(
    {
      deadline,
      deadlineFromAdmin: Boolean(hackathon?.submission_deadline),
      open: isSubmissionOpen(deadline),
      teams,
    },
    { headers: responseHeaders(ctx) },
  );
}

export async function action({ request }: Route.ActionArgs) {
  const { ctx } = await requireStaff(request);
  const form = await request.formData();
  const intent = String(form.get("intent") || "");
  let result: { ok: string } | { error: string };
  try {
    const current = await getSubmissionDeadline(ctx);
    let next: string | null;
    if (intent === "shift") {
      const minutes = Number(form.get("minutes"));
      if (!DEADLINE_SHIFTS.includes(minutes as (typeof DEADLINE_SHIFTS)[number])) throw new Error("Pick one of the buttons.");
      next = shiftDeadline(current, minutes);
    } else if (intent === "close_now") {
      if (form.get("confirm") !== "yes") throw new Error("Tick the box to confirm closing submissions now.");
      next = new Date().toISOString();
    } else if (intent === "set") {
      next = sydneyLocalToIso(String(form.get("deadline") || ""));
      if (!next) throw new Error("Enter a date and time.");
    } else if (intent === "reset") {
      next = SUBMISSION_DEADLINE;
    } else {
      throw new Error("Unknown action.");
    }
    const saved = await setSubmissionDeadline(ctx, next);
    const label = releaseFormat.format(new Date(saved.submission_deadline || next));
    result = { ok: `Deadline is now ${label}.` };
  } catch (error) {
    if (error instanceof BackendError) console.warn("Kindness deadline change failed", error.status);
    const message =
      error instanceof BackendError ? backendMessage(error.data) : error instanceof Error ? error.message : null;
    result = { error: message || "Couldn't change the deadline. Try again." };
  }
  return data(result, { headers: responseHeaders(ctx) });
}

function DeadlinePanel({ deadline, deadlineFromAdmin, open }: { deadline: string; deadlineFromAdmin: boolean; open: boolean }) {
  const busy = useNavigation().state !== "idle";
  return (
    <section className="ka-card ka-organiser" aria-labelledby="deadline">
      <p className="ka-eyebrow">Submission deadline</p>
      <h2 id="deadline">
        <time dateTime={deadline}>{releaseFormat.format(new Date(deadline))}</time>
      </h2>
      <p>
        {open ? "Submissions are open." : "Submissions are closed."}{" "}
        {deadlineFromAdmin ? "" : "Not set by an organiser yet, so this is the default (3pm Saturday)."} Changes apply
        straight away for everyone. Organisers can still submit after the deadline.
      </p>
      <Form method="post" className="ka-row ka-wrap">
        <input type="hidden" name="intent" value="shift" />
        {DEADLINE_SHIFTS.map(minutes => (
          <button key={minutes} type="submit" name="minutes" value={minutes} className="rk-btn rk-btn--small" disabled={busy}>
            <span className="rk-btn__label">{shiftLabel(minutes)}</span>
          </button>
        ))}
      </Form>
      <Form method="post" className="ka-form">
        <label className="ka-field">
          Set an exact time (Sydney and Melbourne time)
          <input type="datetime-local" name="deadline" defaultValue={isoToSydneyLocal(deadline)} key={deadline} required />
        </label>
        <Button value="set" disabled={busy}>Set deadline</Button>
      </Form>
      <div className="ka-row ka-wrap">
        <Form method="post" className="ka-form ka-danger">
          <label className="ka-row">
            <input type="checkbox" name="confirm" value="yes" required /> Yes, close submissions now
          </label>
          <Button value="close_now" disabled={busy}>Close now</Button>
        </Form>
        <Form method="post">
          <Button value="reset" disabled={busy}>Reset to 3pm Saturday</Button>
        </Form>
      </div>
    </section>
  );
}

function TeamsPanel({ teams }: { teams: KindnessStaffTeams | null }) {
  if (!teams) {
    return (
      <section className="ka-card">
        <h2>Teams</h2>
        <p>We couldn't load the teams just now. Refresh the page to try again.</p>
      </section>
    );
  }
  const people = teams.teams.reduce((total, team) => total + team.member_count, 0);
  return (
    <section className="ka-section" aria-labelledby="teams">
      <div className="ka-card">
        <p className="ka-eyebrow">Registered</p>
        <h2 id="teams">
          {teams.teams.length} {teams.teams.length === 1 ? "team" : "teams"}, {people} {people === 1 ? "person" : "people"}
        </h2>
        <p>
          Locations chosen:{" "}
          {LOCATIONS.map(option => `${option.label} ${teams.participants.by_location[option.value] ?? 0}`).join(" · ")}.{" "}
          {teams.participants.without_team} signed in without a team yet.
        </p>
        <a className="ka-link" href="/kindness/app/organisers/teams.csv" download>
          Download as a spreadsheet (CSV)
        </a>
      </div>
      {teams.teams.map(team => (
        <article key={team.id} className="ka-card">
          <p className="ka-eyebrow">
            Code <span className="ka-code-inline">{team.code}</span> · {team.member_count}/6
            {team.pending_requests ? ` · ${team.pending_requests} waiting to join` : ""}
          </p>
          <h3>{team.team_name}</h3>
          <ul className="ka-list">
            {team.members.map(member => (
              <li key={member.id}>
                <span className="ka-person">
                  <span>
                    {member.full_name || member.email}
                    {member.role === "leader" ? " (leader)" : ""}
                  </span>
                  <small>
                    {member.email} · {locationLabel(member.location)}
                  </small>
                </span>
              </li>
            ))}
          </ul>
        </article>
      ))}
    </section>
  );
}

export default function KindnessAppOrganisers() {
  const { deadline, deadlineFromAdmin, open, teams } = useLoaderData<typeof loader>();
  const result = useActionData<typeof action>();
  return (
    <>
      <div>
        <h1 className="ka-title">Organisers</h1>
        <p className="ka-lede">Only staff can see this page.</p>
      </div>
      {result && "error" in result ? <Notice tone="error">{result.error}</Notice> : null}
      {result && "ok" in result ? <Notice tone="ok">{result.ok}</Notice> : null}
      <DeadlinePanel deadline={deadline} deadlineFromAdmin={deadlineFromAdmin} open={open} />
      <TeamsPanel teams={teams} />
    </>
  );
}
