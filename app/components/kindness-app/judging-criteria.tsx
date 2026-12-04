import { JUDGING_CRITERIA, JUDGING_SCALE_MAX, JUDGING_TOTAL } from "~/lib/kindness-app/judging-criteria";

/** How semi-final pitches are judged: the rubric table and the format, for every participant. */
export function JudgingCriteria({ headingId = "judging-criteria" }: { headingId?: string }) {
  return (
    <section className="ka-card ka-criteria" aria-labelledby={headingId}>
      <p className="ka-eyebrow">Semi-finals · Saturday</p>
      <h2 id={headingId}>How you're judged</h2>
      <p>
        Each team gives a 3-minute pitch on Zoom, followed by 4–5 minutes of questions. Judges score every criterion from
        0 to {JUDGING_SCALE_MAX}, weighted to the points below, for a total out of {JUDGING_TOTAL}. The organisers pick
        the top six teams across all rooms for the finals.
      </p>
      <div className="ka-criteria-scroll">
        <table className="ka-criteria-table">
          <thead>
            <tr>
              <th scope="col">Criterion</th>
              <th scope="col">What judges look for</th>
              <th scope="col">Points</th>
            </tr>
          </thead>
          <tbody>
            {JUDGING_CRITERIA.map(criterion => (
              <tr key={criterion.label}>
                <th scope="row">{criterion.label}</th>
                <td>{criterion.look}</td>
                <td>{criterion.points}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <th scope="row">Total</th>
              <td />
              <td>{JUDGING_TOTAL}</td>
            </tr>
          </tfoot>
        </table>
      </div>
    </section>
  );
}
