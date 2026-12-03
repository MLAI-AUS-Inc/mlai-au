import { data, Form, Link, useActionData, useLoaderData, useNavigation } from "react-router";
import type { Route } from "./+types/kindness.app.organisers.judging";
import { Button, Notice, kindnessAppMeta, kindnessHeaders } from "~/components/kindness-app/ui";
import { BackendError, backendMessage, responseHeaders } from "~/lib/kindness-app/backend.server";
import { MAX_CRITERIA, formatPoints, parseCriteriaRows, parseRoomIds } from "~/lib/kindness-app/judging";
import { locationLabel } from "~/lib/kindness-app/organisers";
import { requireStaff } from "~/lib/kindness-app/staff.server";
import {
  addJudge,
  getJudges,
  getScores,
  removeJudge,
  saveCriteria,
  setJudgeRooms,
  type KindnessJudge,
} from "~/lib/kindness-app/teams.server";

export const headers: Route.HeadersFunction = kindnessHeaders;
export const meta: Route.MetaFunction = () => kindnessAppMeta("Judging");

function quietly(label: string) {
  return (error: unknown) => {
    console.warn(`Kindness judging admin: ${label} load failed`, error instanceof BackendError ? error.status : error);
    return null;
  };
}

export async function loader({ request }: Route.LoaderArgs) {
  const { ctx } = await requireStaff(request);
  const [judges, results] = await Promise.all([
    getJudges(ctx).catch(quietly("judges")),
    getScores(ctx).catch(quietly("scores")),
  ]);
  return data({ judges, results }, { headers: responseHeaders(ctx) });
}

export async function action({ request }: Route.ActionArgs) {
  const { ctx } = await requireStaff(request);
  const form = await request.formData();
  const intent = String(form.get("intent") || "");
  let result: { ok: string } | { error: string };
  try {
    if (intent === "add_judge") {
      const email = String(form.get("email") || "").trim();
      if (!email) throw new Error("Enter their email.");
      const added = await addJudge(ctx, email);
      result = {
        ok: added.created
          ? `${added.judge.full_name} is now a judge. Choose their rooms below.`
          : `${added.judge.full_name} is already a judge.`,
      };
    } else if (intent === "judge_rooms") {
      await setJudgeRooms(ctx, Number(form.get("user_id")), parseRoomIds(form));
      result = { ok: "Rooms saved." };
    } else if (intent === "remove_judge") {
      if (form.get("confirm") !== "yes") throw new Error("Tick the box to stop them judging.");
      await removeJudge(ctx, Number(form.get("user_id")));
      result = { ok: "They're no longer a judge. Scores they already gave are kept." };
    } else if (intent === "save_criteria") {
      const parsed = parseCriteriaRows(form);
      if ("error" in parsed) throw new Error(parsed.error);
      const saved = await saveCriteria(ctx, parsed.criteria);
      result = { ok: `Saved ${saved.criteria.length} criteria. Totals are now out of ${saved.max_total}.` };
    } else {
      throw new Error("Unknown action.");
    }
  } catch (error) {
    if (error instanceof BackendError) console.warn("Kindness judging admin action failed", intent, error.status);
    const message =
      error instanceof BackendError ? backendMessage(error.data) : error instanceof Error ? error.message : null;
    result = { error: message || "That didn't work. Try again." };
  }
  return data(result, { headers: responseHeaders(ctx) });
}

type Loaded = ReturnType<typeof useLoaderData<typeof loader>>;
type Rooms = NonNullable<Loaded["judges"]>["rooms"];
type Results = NonNullable<Loaded["results"]>;

function JudgeRow({ judge, rooms, busy }: { judge: KindnessJudge; rooms: Rooms; busy: boolean }) {
  return (
    <li className="ka-card ka-judge">
      <h3>
        {judge.full_name} <small>{judge.email}</small>
      </h3>
      <Form method="post" className="ka-form" key={judge.room_ids.join("-")}>
        <input type="hidden" name="user_id" value={judge.user_id} />
        <fieldset className="ka-checks">
          <legend>Rooms they judge</legend>
          {rooms.length ? (
            rooms.map(room => (
              <label key={room.id} className="ka-row">
                <input type="checkbox" name="room_ids" value={room.id} defaultChecked={judge.room_ids.includes(room.id)} />{" "}
                {room.name} ({locationLabel(room.location)})
              </label>
            ))
          ) : (
            <p className="ka-hint">Add Zoom rooms on the Organisers page first.</p>
          )}
        </fieldset>
        <Button value="judge_rooms" disabled={busy || !rooms.length}>Save rooms</Button>
      </Form>
      <details>
        <summary>Stop them judging</summary>
        <Form method="post" className="ka-form ka-danger">
          <input type="hidden" name="user_id" value={judge.user_id} />
          <label className="ka-row">
            <input type="checkbox" name="confirm" value="yes" required /> Yes, remove {judge.full_name} as a judge
          </label>
          <Button value="remove_judge" disabled={busy}>Remove judge</Button>
        </Form>
      </details>
    </li>
  );
}

function JudgesPanel({ judges, busy }: { judges: Loaded["judges"]; busy: boolean }) {
  if (!judges) {
    return (
      <section className="ka-card">
        <h2>Judges</h2>
        <p>We couldn't load the judges just now. Refresh the page to try again.</p>
      </section>
    );
  }
  const unassigned = judges.judges.filter(judge => !judge.room_ids.length).length;
  return (
    <section className="ka-section" aria-labelledby="judges">
      <div className="ka-card">
        <p className="ka-eyebrow">Judges</p>
        <h2 id="judges">
          {judges.judges.length} {judges.judges.length === 1 ? "judge" : "judges"}
        </h2>
        {unassigned ? <p className="ka-status">{unassigned} without a room yet.</p> : null}
        <Form method="post" className="ka-form">
          <label className="ka-field">
            Make someone a judge (their email)
            <input type="email" name="email" autoComplete="off" required />
          </label>
          <p className="ka-hint">
            They need to have signed in to the portal once. They'll see a Judging tab with their rooms and score cards.
          </p>
          <Button value="add_judge" disabled={busy}>Make judge</Button>
        </Form>
      </div>
      {judges.judges.length ? (
        <ul className="ka-judge-list">
          {judges.judges.map(judge => (
            <JudgeRow key={judge.user_id} judge={judge} rooms={judges.rooms} busy={busy} />
          ))}
        </ul>
      ) : null}
    </section>
  );
}

function CriteriaPanel({ results, busy }: { results: Results; busy: boolean }) {
  const { criteria } = results;
  const rows = Math.min(MAX_CRITERIA, criteria.length + 2);
  return (
    <section className="ka-card ka-organiser" aria-labelledby="criteria">
      <p className="ka-eyebrow">Rubric</p>
      <h2 id="criteria">Judging criteria</h2>
      <p className="ka-hint">
        Judges score every criterion from 0 to 5, then each is weighted to its points. Totals are currently out of{" "}
        {results.max_total}. Leave a row blank to remove it. Changing the points re-weights scores already given; adding a
        criterion asks judges to score it on cards they've saved.
      </p>
      <Form method="post" className="ka-form" key={criteria.map(c => `${c.id}:${c.label}:${c.points}`).join("|")}>
        {Array.from({ length: rows }, (_, index) => {
          const criterion = criteria[index];
          return (
            <div key={index} className="ka-crit-row">
              {criterion ? <input type="hidden" name={`crit_id_${index}`} value={criterion.id} /> : null}
              <label className="ka-field">
                Criterion
                <input type="text" name={`crit_label_${index}`} defaultValue={criterion?.label ?? ""} maxLength={80} autoComplete="off" />
              </label>
              <label className="ka-field">
                What to assess
                <input type="text" name={`crit_help_${index}`} defaultValue={criterion?.help ?? ""} maxLength={300} autoComplete="off" />
              </label>
              <label className="ka-field">
                Points
                <input type="number" name={`crit_points_${index}`} min={1} max={100} defaultValue={criterion?.points ?? ""} />
              </label>
            </div>
          );
        })}
        <Button value="save_criteria" disabled={busy}>Save criteria</Button>
      </Form>
    </section>
  );
}

function ResultsPanel({ results }: { results: Results }) {
  const { criteria, teams, max_total: maxTotal } = results;
  const scored = teams.filter(team => team.average_total !== null).length;
  return (
    <section className="ka-card ka-organiser" aria-labelledby="results">
      <p className="ka-eyebrow">Only organisers see this</p>
      <h2 id="results">Results</h2>
      <p>
        {scored} of {teams.length} teams scored. Ranked by the weighted average of their judges' cards, out of {maxTotal}.
        Recused cards don't count. Refresh for the latest scores.
      </p>
      <div className="ka-table-scroll">
        <table className="ka-table">
          <thead>
            <tr>
              <th scope="col">Rank</th>
              <th scope="col">Team</th>
              <th scope="col">Room</th>
              <th scope="col">Judges</th>
              <th scope="col">Total / {maxTotal}</th>
              {criteria.map(c => (
                <th key={c.key} scope="col" title={`Average out of ${c.max}, worth ${c.points} points`}>
                  {c.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {teams.map(team => (
              <tr key={team.id}>
                <td>{team.rank ?? "–"}</td>
                <th scope="row">{team.team_name}</th>
                <td>{team.room_name ?? "–"}</td>
                <td>
                  {team.judge_count}
                  {team.recused_count ? ` (+${team.recused_count} recused)` : ""}
                </td>
                <td>
                  <strong>{formatPoints(team.average_total)}</strong>
                </td>
                {criteria.map(c => (
                  <td key={c.key}>{formatPoints(team.averages[c.key])}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="ka-hint">Criterion columns show the average raw score out of 5.</p>
      <h3>Every score card</h3>
      {teams.filter(team => team.scores.length).length ? null : <p className="ka-hint">No cards yet.</p>}
      {teams
        .filter(team => team.scores.length)
        .map(team => (
          <details key={team.id} className="ka-details">
            <summary>
              {team.team_name}: {team.scores.length} {team.scores.length === 1 ? "card" : "cards"}
            </summary>
            <ul className="ka-judge-list">
              {team.scores.map(card => (
                <li key={card.judge_id} className="ka-card-line">
                  <strong>{card.judge_name}</strong>
                  {card.still_judge ? "" : " (no longer a judge)"}:{" "}
                  {card.recused
                    ? "recused"
                    : `${formatPoints(card.total)} / ${maxTotal}${card.complete ? "" : " (missing newer criteria)"} · ` +
                      criteria.map(c => `${c.label} ${card.scores[c.key] ?? "–"}`).join(", ")}
                  {card.comment ? <p className="ka-hint">“{card.comment}”</p> : null}
                </li>
              ))}
            </ul>
          </details>
        ))}
    </section>
  );
}

export default function KindnessAppOrganisersJudging() {
  const { judges, results } = useLoaderData<typeof loader>();
  const result = useActionData<typeof action>();
  const busy = useNavigation().state !== "idle";
  return (
    <>
      <div>
        <p>
          <Link className="ka-link" to="/kindness/app/organisers">
            ← Organisers
          </Link>
        </p>
        <h1 className="ka-title">Judging</h1>
        <p className="ka-lede">Make judges, give them rooms, set the criteria and see the results. Only staff can see this page.</p>
      </div>
      {result && "error" in result ? <Notice tone="error">{result.error}</Notice> : null}
      {result && "ok" in result ? <Notice tone="ok">{result.ok}</Notice> : null}
      {results ? <ResultsPanel results={results} /> : null}
      <JudgesPanel judges={judges} busy={busy} />
      {results ? (
        <CriteriaPanel results={results} busy={busy} />
      ) : (
        <section className="ka-card">
          <h2>Results and criteria</h2>
          <p>We couldn't load the scores just now. Refresh the page to try again.</p>
        </section>
      )}
    </>
  );
}
