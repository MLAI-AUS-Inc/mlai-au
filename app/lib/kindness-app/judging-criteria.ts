// The semi-final judging rubric shown to participants. Source: the Hacks of Kindness
// semi-final judging sheet. Judges score each criterion 0–5; it is then weighted to its points.

export const JUDGING_SCALE_MAX = 5;

export const JUDGING_CRITERIA = [
  { label: "Innovation", look: "Does the approach meaningfully improve on current alternatives?", points: 5 },
  { label: "Usefulness", look: "Does it address a real user need and a material problem?", points: 10 },
  { label: "Viability", look: "Is it scalable, cost-effective and easy to adopt?", points: 10 },
  { label: "Technical", look: "What has been built, and is the technical vision feasible?", points: 10 },
  { label: "Business", look: "Could it be implemented and attract support or funding?", points: 10 },
  { label: "Sustainability", look: "Will it create lasting environmental or social impact, and will it endure?", points: 5 },
] as const;

export const JUDGING_TOTAL = JUDGING_CRITERIA.reduce((sum, c) => sum + c.points, 0);
