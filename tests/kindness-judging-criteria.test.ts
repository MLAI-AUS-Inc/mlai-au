import { expect, test } from "bun:test";
import { JUDGING_CRITERIA, JUDGING_TOTAL } from "../app/lib/kindness-app/judging-criteria";

test("participant rubric matches the semi-final sheet: six criteria out of 50", () => {
  expect(JUDGING_CRITERIA.map(c => [c.label, c.points])).toEqual([
    ["Innovation", 5], ["Usefulness", 10], ["Viability", 10], ["Technical", 10], ["Business", 10], ["Sustainability", 5],
  ]);
  expect(JUDGING_TOTAL).toBe(50);
});
