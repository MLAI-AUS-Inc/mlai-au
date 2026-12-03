import type { Route } from "./+types/kindness.app.organisers.teams-csv";
import { requireUser, responseHeaders } from "~/lib/kindness-app/backend.server";
import { locationLabel } from "~/lib/kindness-app/organisers";
import { getAllTeams, type KindnessStaffTeams } from "~/lib/kindness-app/teams.server";

function cell(value: unknown) {
  let text = String(value ?? "");
  // Stop spreadsheet apps treating a name like "=SUM(...)" as a formula.
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

export function teamsCsv(teams: KindnessStaffTeams) {
  const rows = [["Team", "Code", "Name", "Email", "Role", "Location"]];
  for (const team of teams.teams) {
    for (const member of team.members) {
      rows.push([team.team_name, team.code ?? "", member.full_name, member.email ?? "", member.role, locationLabel(member.location)]);
    }
  }
  return rows.map(row => row.map(cell).join(",")).join("\r\n") + "\r\n";
}

export async function loader({ request }: Route.LoaderArgs) {
  const { ctx, user } = await requireUser(request);
  const headers = responseHeaders(ctx);
  if (!user.is_staff) return new Response("Not found", { status: 404, headers });
  const teams = await getAllTeams(ctx);
  headers.set("Content-Type", "text/csv; charset=utf-8");
  headers.set("Content-Disposition", 'attachment; filename="kindness-teams.csv"');
  return new Response(teamsCsv(teams), { headers });
}
