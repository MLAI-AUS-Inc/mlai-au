// Form parsing and display helpers for judging. Pure, so they're unit-tested.

export const MAX_CRITERIA = 10;
export const MAX_CRITERION_POINTS = 100;

export interface CriterionRow {
  id?: number;
  label: string;
  help: string;
  points: number;
}

/** Rows named crit_label_N, crit_help_N, crit_points_N, crit_id_N. Blank rows are skipped. */
export function parseCriteriaRows(form: FormData): { criteria: CriterionRow[] } | { error: string } {
  const criteria: CriterionRow[] = [];
  const seen = new Set<string>();
  for (let index = 0; index < MAX_CRITERIA; index++) {
    const label = String(form.get(`crit_label_${index}`) || "").trim();
    const help = String(form.get(`crit_help_${index}`) || "").trim();
    const pointsText = String(form.get(`crit_points_${index}`) || "").trim();
    if (!label && !help && !pointsText) continue;
    const n = index + 1;
    if (!label) return { error: `Give criterion ${n} a name.` };
    if (label.length > 80) return { error: `Keep criterion ${n}'s name to 80 characters.` };
    if (help.length > 300) return { error: `Keep criterion ${n}'s description to 300 characters.` };
    const points = Number(pointsText);
    if (!/^\d+$/.test(pointsText) || points < 1 || points > MAX_CRITERION_POINTS) {
      return { error: `Give criterion ${n} between 1 and ${MAX_CRITERION_POINTS} points.` };
    }
    if (seen.has(label.toLowerCase())) return { error: `Two criteria are called ${label}. Give each a different name.` };
    seen.add(label.toLowerCase());
    const id = Number(form.get(`crit_id_${index}`));
    const row = { label, help, points };
    criteria.push(Number.isInteger(id) && id > 0 ? { id, ...row } : row);
  }
  if (!criteria.length) return { error: "Add at least one criterion." };
  return { criteria };
}

interface ScoredCriterion {
  key: string;
  label: string;
  min: number;
  max: number;
}

/** A judge's card from the form: score_<key> per criterion, comment, recused. */
export function parseScoreCard(
  form: FormData,
  criteria: ScoredCriterion[],
): { card: { scores: Record<string, number>; comment: string; recused: boolean } } | { error: string } {
  const comment = String(form.get("comment") || "").trim();
  if (comment.length > 2000) return { error: "Keep the comment under 2,000 characters." };
  if (form.get("recused") === "yes") return { card: { scores: {}, comment, recused: true } };
  const scores: Record<string, number> = {};
  for (const criterion of criteria) {
    const text = String(form.get(`score_${criterion.key}`) ?? "").trim();
    const value = Number(text);
    if (text === "" || !Number.isInteger(value) || value < criterion.min || value > criterion.max) {
      return { error: `Score ${criterion.label} from ${criterion.min} to ${criterion.max}.` };
    }
    scores[criterion.key] = value;
  }
  return { card: { scores, comment, recused: false } };
}

/** "42.5" or "40": totals rounded to at most one decimal place. */
export function formatPoints(value: number | null | undefined) {
  if (value === null || value === undefined) return "–";
  return String(Math.round(value * 10) / 10);
}

/** Ids of the ticked room checkboxes (each named room_ids). */
export function parseRoomIds(form: FormData) {
  return [...new Set(form.getAll("room_ids").map(Number).filter(id => Number.isInteger(id) && id > 0))];
}

/** Shape of a judging-link secret (URL-safe base64), checked before it's sent anywhere. */
export function isJudgeLinkToken(value: string | undefined): value is string {
  return typeof value === "string" && /^[A-Za-z0-9_-]{20,200}$/.test(value);
}

export const JUDGE_LINK_PATH = "/kindness/judge/";

export function judgeLinkUrl(origin: string, token: string) {
  return `${origin}${JUDGE_LINK_PATH}${token}`;
}
