import type { KindnessPitchSchedule } from "./teams.server";

export type GridTeam = KindnessPitchSchedule["teams"][number];

export interface ScheduleGrid {
  rooms: KindnessPitchSchedule["rooms"];
  /** One row per start time, earliest first; one cell per room (null when free). */
  rows: { at: string; cells: (GridTeam | null)[] }[];
}

/** The running order as a time-by-room table, for organisers to read at a glance. */
export function scheduleGrid(schedule: KindnessPitchSchedule): ScheduleGrid {
  const times = [...new Set(schedule.teams.flatMap(team => (team.pitch?.pitch_at ? [team.pitch.pitch_at] : [])))].sort(
    (a, b) => Date.parse(a) - Date.parse(b),
  );
  const rows = times.map(at => ({
    at,
    cells: schedule.rooms.map(
      room => schedule.teams.find(team => team.pitch?.room_id === room.id && team.pitch.pitch_at === at) ?? null,
    ),
  }));
  return { rooms: schedule.rooms, rows };
}
