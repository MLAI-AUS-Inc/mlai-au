import { Form, useNavigation } from "react-router";
import { Button, Notice, releaseFormat } from "~/components/kindness-app/ui";
import { formatPoints } from "~/lib/kindness-app/judging";
import { locationLabel } from "~/lib/kindness-app/organisers";
import type { KindnessCriterion, KindnessJudging } from "~/lib/kindness-app/teams.server";

/** What a score-card action returns, tied to the team it was for. */
export type ScoreResult = { ok: string; teamId: number } | { error: string; teamId: number };

type JudgingTeam = KindnessJudging["rooms"][number]["teams"][number];

function cardTotal(team: JudgingTeam, criteria: KindnessCriterion[]) {
  const card = team.score;
  if (!card || card.recused) return null;
  return criteria.reduce((sum, c) => sum + ((card.scores[c.key] ?? 0) * c.points) / c.max, 0);
}

function ScoreForm({
  team,
  criteria,
  maxTotal,
  result,
}: {
  team: JudgingTeam;
  criteria: KindnessCriterion[];
  maxTotal: number;
  result: ScoreResult | undefined;
}) {
  const navigation = useNavigation();
  const busy = navigation.state !== "idle" && navigation.formData?.get("team_id") === String(team.id);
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
            <option value="">
              Choose {criterion.min}–{criterion.max}
            </option>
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

/** Intro for a judge: how scoring works. */
export function judgingIntro(judging: KindnessJudging) {
  return `Score each team in your ${judging.rooms.length === 1 ? "room" : "rooms"} from 0 to 5 on every criterion. Each criterion is weighted to its points, for a total out of ${judging.max_total}. Your scores save as soon as you press Save, and you can change them later. Only organisers see the scores.`;
}

/** A judge's rooms, Zoom links, running order and score cards. */
export function JudgingSheet({ judging, result }: { judging: KindnessJudging; result: ScoreResult | undefined }) {
  const teams = judging.rooms.flatMap(room => room.teams);
  const done = teams.filter(team => team.score && (team.score.complete || team.score.recused)).length;
  return (
    <>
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
                <ScoreForm team={team} criteria={judging.criteria} maxTotal={judging.max_total} result={result} />
              </li>
            ))}
          </ol>
        </section>
      ))}
    </>
  );
}

/** Turn a submitted card form into a save, shared by the signed-in and link pages. */
export function scoreMessage(teamName: string, recused: boolean) {
  return recused ? `Recorded that you're recused from ${teamName}.` : `Saved your scores for ${teamName}.`;
}
