import { expect, test } from "bun:test";
import {
  formatPoints,
  isJudgeLinkToken,
  judgeLinkUrl,
  parseCriteriaRows,
  parseRoomIds,
  parseScoreCard,
} from "../app/lib/kindness-app/judging";

function form(entries: Record<string, string | string[]>) {
  const data = new FormData();
  for (const [key, value] of Object.entries(entries)) {
    for (const item of Array.isArray(value) ? value : [value]) data.append(key, item);
  }
  return data;
}

const criteria = [
  { key: "1", label: "Innovation", min: 0, max: 5 },
  { key: "2", label: "Usefulness", min: 0, max: 5 },
];

test("criteria rows keep ids, skip blank rows and need a name and points", () => {
  const parsed = parseCriteriaRows(form({
    crit_id_0: "7", crit_label_0: " Innovation ", crit_help_0: "New?", crit_points_0: "5",
    crit_label_1: "", crit_help_1: "", crit_points_1: "",
    crit_label_2: "Kindness", crit_points_2: "10",
  }));
  expect(parsed).toEqual({ criteria: [
    { id: 7, label: "Innovation", help: "New?", points: 5 },
    { label: "Kindness", help: "", points: 10 },
  ] });
  expect(parseCriteriaRows(form({}))).toEqual({ error: "Add at least one criterion." });
  expect(parseCriteriaRows(form({ crit_help_0: "x", crit_points_0: "5" }))).toEqual({ error: "Give criterion 1 a name." });
  for (const points of ["0", "101", "2.5", "x"]) {
    expect("error" in parseCriteriaRows(form({ crit_label_0: "A", crit_points_0: points }))).toBe(true);
  }
  expect(parseCriteriaRows(form({ crit_label_0: "A", crit_points_0: "5", crit_label_1: "a", crit_points_1: "5" })))
    .toEqual({ error: "Two criteria are called a. Give each a different name." });
});

test("a score card needs every criterion from 0 to 5, unless recused", () => {
  expect(parseScoreCard(form({ score_1: "0", score_2: "5", comment: " Good " }), criteria))
    .toEqual({ card: { scores: { "1": 0, "2": 5 }, comment: "Good", recused: false } });
  expect(parseScoreCard(form({ score_1: "3" }), criteria)).toEqual({ error: "Score Usefulness from 0 to 5." });
  expect(parseScoreCard(form({ score_1: "6", score_2: "1" }), criteria)).toEqual({ error: "Score Innovation from 0 to 5." });
  expect(parseScoreCard(form({ score_1: "2.5", score_2: "1" }), criteria)).toEqual({ error: "Score Innovation from 0 to 5." });
  expect(parseScoreCard(form({ recused: "yes", comment: "My cousin's team" }), criteria))
    .toEqual({ card: { scores: {}, comment: "My cousin's team", recused: true } });
  expect("error" in parseScoreCard(form({ score_1: "1", score_2: "1", comment: "x".repeat(2001) }), criteria)).toBe(true);
});

test("room ids and points formatting", () => {
  expect(parseRoomIds(form({ room_ids: ["3", "1", "3", "x", "-2"] }))).toEqual([3, 1]);
  expect(formatPoints(null)).toBe("–");
  expect(formatPoints(42)).toBe("42");
  expect(formatPoints(41.666)).toBe("41.7");
});

test("judging-link secrets are checked before use", () => {
  expect(isJudgeLinkToken("Abc_def-123456789012345678901234567890")).toBe(true);
  for (const bad of [undefined, "", "short", "has space in it 12345678901", "../../etc/passwd/aaaaaaaaaaaa", "x".repeat(201)]) {
    expect(isJudgeLinkToken(bad)).toBe(false);
  }
  expect(judgeLinkUrl("https://mlai.au", "tok_en")).toBe("https://mlai.au/kindness/judge/tok_en");
});
