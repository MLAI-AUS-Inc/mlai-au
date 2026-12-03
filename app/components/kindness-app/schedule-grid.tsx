import { releaseFormat } from "./ui";
import { locationLabel } from "~/lib/kindness-app/organisers";
import type { ScheduleGrid } from "~/lib/kindness-app/schedule-grid";

const timeOnly = new Intl.DateTimeFormat("en-AU", {
  timeZone: "Australia/Sydney",
  hour: "numeric",
  minute: "2-digit",
});

export function ScheduleTable({ grid }: { grid: ScheduleGrid }) {
  if (!grid.rows.length) return <p className="ka-hint">No running order yet. Shuffle and assign to make one.</p>;
  const day = releaseFormat.format(new Date(grid.rows[0].at)).split(",").slice(0, 2).join(",");
  return (
    <>
    <p className="ka-grid-caption">{day} · Sydney and Melbourne time</p>
    <div className="ka-grid-wrap" tabIndex={0} role="region" aria-label="Pitch schedule by room">
      <table className="ka-grid">
        <thead>
          <tr>
            <th scope="col">Time</th>
            {grid.rooms.map(room => (
              <th scope="col" key={room.id}>
                {room.name}
                <small>{room.location ? locationLabel(room.location) : "Any location"}</small>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {grid.rows.map(row => (
            <tr key={row.at}>
              <th scope="row">
                <time dateTime={row.at}>{timeOnly.format(new Date(row.at))}</time>
              </th>
              {row.cells.map((team, index) => (
                <td key={grid.rooms[index].id}>
                  {team ? (
                    <>
                      <strong>{team.team_name}</strong>
                      <ul>
                        {team.members.map(member => (
                          <li key={member.id}>
                            {member.full_name}
                            {member.leader ? " (leader)" : ""}
                          </li>
                        ))}
                      </ul>
                    </>
                  ) : (
                    <span className="ka-grid-free">Free</span>
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
    </>
  );
}
