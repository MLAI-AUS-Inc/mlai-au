import { data, Form, redirect, useActionData, useLoaderData, useNavigation } from "react-router";
import type { Route } from "./+types/kindness.app.judging";
import { Button, Notice, PortalHero, kindnessAppMeta, kindnessHeaders, releaseFormat } from "~/components/kindness-app/ui";
import { BackendError, backendMessage, requireUser, responseHeaders } from "~/lib/kindness-app/backend.server";
import { formatPoints, parseScoreCard } from "~/lib/kindness-app/judging";
import { locationLabel } from "~/lib/kindness-app/organisers";
import { getJudging, saveScoreCard, type KindnessCriterion, type KindnessJudging } from "~/lib/kindness-app/teams.server";

export const headers: Route.HeadersFunction = kindnessHeaders;
export const meta: Route.MetaFunction = () => kindnessAppMeta("Judging");

export async function loader({ request }: Route.LoaderArgs) {
  const { ctx } = await requireUser(request);
  let judging: KindnessJudging | null;
  let failed = false;
  try {
    judging = await getJudging(ctx);
    if (!judging) throw redirect("/kindness/app", { headers: responseHeaders(ctx) });
  } catch (error) {
    if (error instanceof Response) throw error;
    console.warn("Kindness judging load failed", error instanceof BackendError ? error.status : error);
    judging = null;
    failed = true;
  }
  return data({ judging, failed }, { headers: responseHeaders(ctx) });
}

export async function action({ request }: Route.ActionArgs) {
  const { ctx } = await requireUser(request);
  const form = await request.formData();
  const teamId = Number(form.get("team_id"));
  const teamName = String(form.get("team_name") || "that team");
  let result: { ok: string; teamId: number } | { error: string; teamId: number };
  try {
    const judging = await getJudging(ctx);
    if (!judging) throw redirect("/kindness/app", { headers: responseHeaders(ctx) });
    const parsed = parseScoreCard(form, judging.criteria);
    if ("error" in parsed) throw new Error(parsed.error);
    await saveScoreCard(ctx, teamId, parsed.card);
    result = { ok: parsed.card.recused ? `Recorded that you're recused from ${teamName}.` : `Saved your scores for ${teamName}.`, teamId };
  } catch (error) {
    if (error instanceof Response) throw error;
    if (error instanceof BackendError) console.warn("Kindness score save failed", error.status);
    const message =
      error instanceof BackendError ? backendMessage(error.data) : error instanceof Error ? error.message : null;
    result = { error: message || "That didn't save. Try again.", teamId };
  }
  return data(result, { headers: responseHeaders(ctx) });
}

type JudgingTeam = KindnessJudging["rooms"][number]["teams"][number];

function cardTotal(team: JudgingTeam, criteria: KindnessCriterion[]) {
  const card = team.score;
  if (!card || card.recused) return null;
  return criteria.reduce((sum, c) => sum + ((card.scores[c.key] ?? 0) * c.points) / c.max, 0);
}

function ScoreForm({ team, criteria, maxTotal }: { team: JudgingTeam; criteria: KindnessCriterion[]; maxTotal: number }) {
  const navigation = useNavigation();
  const busy = navigation.state !== "idle" && navigation.formData?.get("team_id") === String(team.id);
  const result = useActionData<typeof action>();
  const mine = result && result.teamId === team.id ? result : null;
  const card = team.score;
  const total = cardTotal(team, criteria);
  const status = !card
    ? "Not scored yet"
    : card.recused
      ? "Recused"
      : card.complete
        ? `Scored ${formatPoints(total)} / ${maxTotal}`
        : "Needs scores for new criteria";
  return (
    <Form method="post" className="ka-form ka-score-card" key={card?.updated_at ?? "new"}>
      <input type="hidden" name="team_id" value={team.id} />
      <input type="hidden" name="team_name" value={team.team_name} />
      <p className={card && (card.complete || card.recused) ? "ka-status ka-status--live" : "ka-status"}>{status}</p>
      {criteria.map(criterion => (
        <label key={criterion.key} className="ka-field ka-score-field">
          <span>
            <strong>{criterion.label}</strong> <small>({criterion.points} points)</small>
            {criterion.help ? <span className="ka-hint"> {criterion.help}</span> : null}
          </span>
          <select name={`score_${criterion.key}`} defaultValue={card?.scores[criterion.key] ?? ""}>
            <option value="">Choose {criterion.min}–{criterion.max}</option>
            {Array.from({ length: criterion.max - criterion.min + 1 }, (_, i) => criterion.min + i).map(value => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </label>
      ))}
      <label className="ka-field">
        Comments (only organisers see these)
        <textarea name="comment" rows={3} maxLength={2000} defaultValue={card?.comment ?? ""} />
      </label>
      <label className="ka-row">
        <input type="checkbox" name="recused" value="yes" defaultChecked={card?.recused ?? false} /> I have a conflict of
        interest with this team and won't score it
      </label>
      <Button disabled={busy}>{busy ? "Saving…" : card ? "Update scores" : "Save scores"}</Button>
      {mine && "error" in mine ? <Notice tone="error">{mine.error}</Notice> : null}
      {mine && "ok" in mine ? <Notice tone="ok">{mine.ok}</Notice> : null}
    </Form>
  );
}

export default function KindnessAppJudging() {
  const { judging, failed } = useLoaderData<typeof loader>();
  if (failed || !judging) {
    return (
      <>
        <PortalHero art="submit" title="Judging">
          <p>We couldn't load your judging sheet just now. Refresh the page to try again.</p>
        </PortalHero>
      </>
    );
  }
  const teams = judging.rooms.flatMap(room => room.teams);
  const done = teams.filter(team => team.score && (team.score.complete || team.score.recused)).length;
  return (
    <>
      <PortalHero art="submit" title="Judging">
        <p>
          Score each team in your {judging.rooms.length === 1 ? "room" : "rooms"} from 0 to 5 on every criterion. Each
          criterion is weighted to its points, for a total out of {judging.max_total}. Your scores save as soon as you
          press Save, and you can change them later. Only organisers see the scores.
        </p>
      </PortalHero>
      {!judging.rooms.length ? (
        <div className="ka-card">
          <p>Organisers haven't given you a room yet. Check back closer to the pitches.</p>
        </div>
      ) : (
        <p className="ka-lede">
          {done} of {teams.length} {teams.length === 1 ? "team" : "teams"} scored.
        </p>
      )}
      {judging.rooms.map(room => (
        <section key={room.id} className="ka-card ka-organiser" aria-labelledby={`room-${room.id}`}>
          <p className="ka-eyebrow">{locationLabel(room.location)}</p>
          <h2 id={`room-${room.id}`}>{room.name}</h2>
          <p>
            <a className="rk-btn rk-btn--small" href={room.url} target="_blank" rel="noopener noreferrer">
              <span className="rk-btn__label">Join Zoom</span>
            </a>
          </p>
          <p className="ka-hint">
            Or copy this link:{" "}
            <a className="ka-link ka-wrap" href={room.url} target="_blank" rel="noopener noreferrer">
              {room.url}
            </a>
          </p>
          {!room.teams.length ? <p className="ka-hint">No teams in this room yet.</p> : null}
          <ol className="ka-judge-list">
            {room.teams.map(team => (
              <li key={team.id} className="ka-judge-team">
                <h3>
                  {team.order ? `${team.order}. ` : ""}
                  {team.team_name}
                  {team.pitch_at ? <small> · {releaseFormat.format(new Date(team.pitch_at))}</small> : null}
                </h3>
                {team.members.length ? <p className="ka-hint">{team.members.join(", ")}</p> : null}
                <ScoreForm team={team} criteria={judging.criteria} maxTotal={judging.max_total} />
              </li>
            ))}
          </ol>
        </section>
      ))}
    </>
  );
}
