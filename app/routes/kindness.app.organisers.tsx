import { data, Form, Link, useActionData, useLoaderData, useNavigation } from "react-router";
import { judgeList, roomJudges } from "~/lib/kindness-app/room-judges";
import type { Route } from "./+types/kindness.app.organisers";
import { Button, Notice, kindnessAppMeta, kindnessHeaders, releaseFormat } from "~/components/kindness-app/ui";
import { ScheduleTable } from "~/components/kindness-app/schedule-grid";
import { scheduleGrid } from "~/lib/kindness-app/schedule-grid";
import { BackendError, backendMessage, responseHeaders } from "~/lib/kindness-app/backend.server";
import { requireStaff } from "~/lib/kindness-app/staff.server";
import {
  breakMoves,
  LOCATIONS,
  MAX_PITCH_ROOMS,
  roomName,
  isLocation,
  isoToSydneyLocal,
  locationLabel,
  parseRoomRows,
  sydneyLocalToIso,
} from "~/lib/kindness-app/organisers";
import {
  getAllTeams,
  getPitchSchedule,
  publishPitches,
  savePitchRooms,
  setTeamPitch,
  shufflePitches,
  staffAddMember,
  staffCreateTeam,
  staffDisbandTeam,
  staffRemoveMember,
  staffSetLocation,
  staffUpdateTeam,
  type KindnessPitchSchedule,
  type KindnessStaffTeams,
} from "~/lib/kindness-app/teams.server";

export const headers: Route.HeadersFunction = kindnessHeaders;
export const meta: Route.MetaFunction = () => kindnessAppMeta("Organisers");

/** Default first pitch: 1pm Saturday 5 Dec, Sydney time. */
const DEFAULT_FIRST_PITCH = "2026-12-05T13:00";
const DEFAULT_MINUTES = 8;

function quietly<T>(label: string) {
  return (error: unknown): T | null => {
    console.warn(`Kindness organisers: ${label} load failed`, error instanceof BackendError ? error.status : error);
    return null;
  };
}

export async function loader({ request }: Route.LoaderArgs) {
  const { ctx } = await requireStaff(request);
  const [schedule, teams] = await Promise.all([
    getPitchSchedule(ctx).catch(quietly<KindnessPitchSchedule>("pitch schedule")),
    getAllTeams(ctx).catch(quietly<KindnessStaffTeams>("teams")),
  ]);
  return data({ schedule, teams }, { headers: responseHeaders(ctx) });
}

export async function action({ request }: Route.ActionArgs) {
  const { ctx } = await requireStaff(request);
  const form = await request.formData();
  const intent = String(form.get("intent") || "");
  let result: { ok: string } | { error: string };
  try {
    if (intent === "save_rooms") {
      const parsed = parseRoomRows(form);
      if ("error" in parsed) throw new Error(parsed.error);
      await savePitchRooms(ctx, parsed.rooms);
      result = { ok: `Saved ${parsed.rooms.length} ${parsed.rooms.length === 1 ? "room" : "rooms"}.` };
    } else if (intent === "shuffle") {
      if (form.get("has_schedule") === "yes" && form.get("confirm") !== "yes") {
        throw new Error("Tick the box to replace the current running order.");
      }
      const startAt = sydneyLocalToIso(String(form.get("start_at") || ""));
      if (!startAt) throw new Error("Enter the first pitch time.");
      const minutes = Number(form.get("minutes"));
      if (!Number.isInteger(minutes) || minutes < 1 || minutes > 60) throw new Error("Minutes per team must be 1 to 60.");
      await shufflePitches(ctx, startAt, minutes);
      result = { ok: "Teams shuffled and assigned. Check the running order, then publish it." };
    } else if (intent === "add_break") {
      if (form.get("confirm") !== "yes") throw new Error("Tick the box to add the break.");
      const afterSlot = Number(form.get("after_slot"));
      const breakMinutes = Number(form.get("break_minutes"));
      if (!Number.isInteger(afterSlot) || afterSlot < 1 || afterSlot > 30) throw new Error("Choose which team the break comes after.");
      if (!Number.isInteger(breakMinutes) || breakMinutes < 1 || breakMinutes > 60) throw new Error("Break length must be 1 to 60 minutes.");
      const current = await getPitchSchedule(ctx);
      const moves = breakMoves(current.teams, afterSlot, breakMinutes);
      for (const [teamId, roomId, pitchAt] of moves) await setTeamPitch(ctx, teamId, roomId, pitchAt);
      result = { ok: `Added a ${breakMinutes}-minute break after team ${afterSlot} in every room (${moves.length} teams moved later).` };
    } else if (intent === "move_team") {
      const teamId = Number(form.get("team_id"));
      const roomId = String(form.get("room_id") || "");
      if (!roomId) {
        await setTeamPitch(ctx, teamId, null, null);
        result = { ok: "Slot cleared." };
      } else {
        const pitchAt = sydneyLocalToIso(String(form.get("pitch_at") || ""));
        if (!pitchAt) throw new Error("Enter a pitch time for that team.");
        await setTeamPitch(ctx, teamId, Number(roomId), pitchAt);
        result = { ok: "Slot updated." };
      }
    } else if (intent === "publish" || intent === "unpublish") {
      if (form.get("confirm") !== "yes") throw new Error(`Tick the box to ${intent} the running order.`);
      await publishPitches(ctx, intent === "publish");
      result = {
        ok: intent === "publish" ? "Published. Teams can now see their room, time and Zoom link." : "Hidden from teams.",
      };
    } else if (intent === "create_team") {
      const name = String(form.get("team_name") || "").trim();
      if (!name) throw new Error("Give the team a name.");
      const team = await staffCreateTeam(ctx, name);
      result = { ok: `Created ${team.team_name} (code ${team.code}). Add people to it below.` };
    } else if (intent === "rename_team") {
      const name = String(form.get("team_name") || "").trim();
      if (!name) throw new Error("Give the team a name.");
      await staffUpdateTeam(ctx, Number(form.get("team_id")), { team_name: name });
      result = { ok: `Renamed to ${name}.` };
    } else if (intent === "make_leader") {
      await staffUpdateTeam(ctx, Number(form.get("team_id")), { leader_id: Number(form.get("user_id")) });
      result = { ok: "Leader changed." };
    } else if (intent === "add_member") {
      const email = String(form.get("email") || "").trim();
      if (!email) throw new Error("Enter their email.");
      const added = await staffAddMember(ctx, Number(form.get("team_id")), email);
      result = { ok: added.moved_from.length ? `Moved ${email} from ${added.moved_from.join(", ")}.` : `Added ${email}.` };
    } else if (intent === "remove_member") {
      await staffRemoveMember(ctx, Number(form.get("team_id")), Number(form.get("user_id")));
      result = { ok: "Removed from the team." };
    } else if (intent === "set_location") {
      const location = String(form.get("location") || "");
      if (!isLocation(location)) throw new Error("Choose Sydney, Melbourne or Virtual.");
      await staffSetLocation(ctx, Number(form.get("user_id")), location);
      result = { ok: `Location set to ${locationLabel(location)}.` };
    } else if (intent === "disband_team") {
      if (form.get("confirm") !== "yes") throw new Error("Tick the box to disband the team.");
      await staffDisbandTeam(ctx, Number(form.get("team_id")));
      result = { ok: "Team disbanded. Everyone on it is free to join another team." };
    } else {
      throw new Error("Unknown action.");
    }
  } catch (error) {
    if (error instanceof BackendError) console.warn("Kindness organiser action failed", intent, error.status);
    const message =
      error instanceof BackendError ? backendMessage(error.data) : error instanceof Error ? error.message : null;
    result = { error: message || "That didn't work. Try again." };
  }
  return data(result, { headers: responseHeaders(ctx) });
}

function RoomsForm({ rooms }: { rooms: KindnessPitchSchedule["rooms"] }) {
  const busy = useNavigation().state !== "idle";
  return (
    <Form method="post" className="ka-form" key={rooms.map(room => `${room.id}:${room.url}`).join("-")}>
      <h3>Zoom rooms</h3>
      <p className="ka-hint">
        Paste one Zoom link per room, up to {MAX_PITCH_ROOMS}. Rooms are named automatically in order (Room A, Room B,
        Room C…). Set "Teams from" to the city of that room's judges: the shuffle puts Sydney teams in Sydney rooms and
        Melbourne teams in Melbourne rooms where it can, and keeps every room the same size. Leave a box empty to skip
        it; clearing a saved link removes that room and its teams lose their slots.
      </p>
      {Array.from({ length: MAX_PITCH_ROOMS }, (_, index) => {
        const room = rooms[index];
        return (
          <div key={index} className="ka-room-row">
            {room ? <input type="hidden" name={`room_id_${index}`} value={room.id} /> : null}
            <label className="ka-field">
              <span className="ka-room-code">{room ? room.name : roomName(index + 1)}</span>
              <input type="url" name={`room_url_${index}`} defaultValue={room?.url ?? ""} placeholder="https://zoom.us/j/..." autoComplete="off" />
            </label>
            <label className="ka-field">
              Teams from
              <select name={`room_location_${index}`} defaultValue={room?.location ?? "virtual"}>
                {LOCATIONS.map(option => (
                  <option key={option.value} value={option.value}>
                    {option.value === "virtual" ? "Online / anywhere" : option.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
        );
      })}
      <Button value="save_rooms" disabled={busy}>Save rooms</Button>
    </Form>
  );
}

function PitchPanel({ schedule }: { schedule: KindnessPitchSchedule | null }) {
  const busy = useNavigation().state !== "idle";
  if (!schedule) {
    return (
      <section className="ka-card ka-organiser">
        <p className="ka-eyebrow">Live pitches</p>
        <h2>Pitch schedule</h2>
        <p>We couldn't load the pitch schedule just now. Refresh the page to try again.</p>
      </section>
    );
  }
  const scheduled = schedule.teams.filter(team => team.pitch);
  const unscheduled = schedule.teams.filter(team => !team.pitch);
  const firstPitch = scheduled.reduce<string | null>(
    (first, team) => (team.pitch?.pitch_at && (!first || team.pitch.pitch_at < first) ? team.pitch.pitch_at : first),
    null,
  );
  return (
    <section className="ka-card ka-organiser" aria-labelledby="pitches">
      <p className="ka-eyebrow">Live pitches</p>
      <h2 id="pitches">Pitch schedule</h2>
      <p className={schedule.published ? "ka-status ka-status--live" : "ka-status"}>
        {schedule.published
          ? "Published: teams can see their room, time and Zoom link."
          : "Hidden from teams. Publish when the running order is right."}
      </p>

      <div className="ka-running-order">
        <h3>Schedule at a glance</h3>
        <ScheduleTable grid={scheduleGrid(schedule)} />
        {scheduled.length ? (
          <p>
            <Link className="ka-link" to="/kindness/app/organisers/schedule">
              Open the schedule on its own page (for a big screen or printing)
            </Link>
          </p>
        ) : null}
      </div>

      <RoomsForm rooms={schedule.rooms} />

      <Form method="post" className="ka-form">
        <h3>Shuffle and assign</h3>
        <p className="ka-hint">
          Puts every team in a random order and spreads them evenly across the rooms, matching each team to a room for its city where it can. Rooms run at the same
          time. This hides the schedule from teams until you publish again.
        </p>
        <input type="hidden" name="has_schedule" value={scheduled.length ? "yes" : "no"} />
        <label className="ka-field">
          First pitch (Sydney and Melbourne time)
          <input type="datetime-local" name="start_at" defaultValue={firstPitch ? isoToSydneyLocal(firstPitch) : DEFAULT_FIRST_PITCH} required />
        </label>
        <label className="ka-field">
          Minutes per team, including questions
          <input type="number" name="minutes" min={1} max={60} defaultValue={schedule.minutes ?? DEFAULT_MINUTES} required />
        </label>
        {scheduled.length ? (
          <label className="ka-row">
            <input type="checkbox" name="confirm" value="yes" /> Yes, replace the current running order
          </label>
        ) : null}
        <Button value="shuffle" disabled={busy || !schedule.rooms.length}>Shuffle and assign</Button>
        {!schedule.rooms.length ? <p className="ka-hint">Save at least one room first.</p> : null}
      </Form>

      {scheduled.length ? (
        <Form method="post" className="ka-form">
          <h3>Add a break</h3>
          <p className="ka-hint">
            Moves every team after the chosen slot later, in every room at once. Do this after the final shuffle (shuffling
            again removes the break), and press it only once.
          </p>
          <label className="ka-field">
            Break after team number
            <input
              type="number"
              name="after_slot"
              min={1}
              max={30}
              defaultValue={Math.max(1, Math.ceil(Math.max(0, ...scheduled.map(team => team.pitch?.order ?? 0)) / 2))}
              required
            />
          </label>
          <label className="ka-field">
            Break length (minutes)
            <input type="number" name="break_minutes" min={1} max={60} defaultValue={10} required />
          </label>
          <label className="ka-row">
            <input type="checkbox" name="confirm" value="yes" required /> Yes, move the later teams
          </label>
          <Button value="add_break" disabled={busy}>Add break</Button>
        </Form>
      ) : null}

      {schedule.rooms.map(room => {
        const teams = scheduled
          .filter(team => team.pitch?.room_id === room.id)
          .sort((a, b) => (a.pitch?.order ?? 0) - (b.pitch?.order ?? 0));
        return (
          <div key={room.id} className="ka-running-order">
            <h3>
              {room.name}{" "}
              <small>
                ({locationLabel(room.location)} · {teams.length}{" "}
                {teams.length === 1 ? "team" : "teams"})
              </small>
            </h3>
            {roomJudges(room.name).length ? <p className="ka-hint">Judges: {judgeList(roomJudges(room.name))}</p> : null}
            {teams.length ? (
              <ol className="ka-list">
                {teams.map(team => (
                  <li key={team.id}>
                    <TeamSlot team={team} rooms={schedule.rooms} busy={busy} />
                  </li>
                ))}
              </ol>
            ) : (
              <p className="ka-hint">No teams yet.</p>
            )}
          </div>
        );
      })}

      {unscheduled.length ? (
        <div className="ka-running-order">
          <h3>Not scheduled ({unscheduled.length})</h3>
          <p className="ka-hint">Teams registered after the shuffle, or taken out. Give each a room and time.</p>
          <ul className="ka-list">
            {unscheduled.map(team => (
              <li key={team.id}>
                <TeamSlot team={team} rooms={schedule.rooms} busy={busy} />
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <Form method="post" className="ka-form ka-danger">
        <input type="hidden" name="intent" value={schedule.published ? "unpublish" : "publish"} />
        <label className="ka-row">
          <input type="checkbox" name="confirm" value="yes" required />{" "}
          {schedule.published ? "Yes, hide the running order from teams" : "Yes, show every team its room, time and Zoom link"}
        </label>
        <button type="submit" className="rk-btn rk-btn--small" disabled={busy || (!schedule.published && !scheduled.length)}>
          <span className="rk-btn__label">{schedule.published ? "Unpublish" : "Publish"}</span>
        </button>
      </Form>
    </section>
  );
}

function TeamSlot({
  team,
  rooms,
  busy,
}: {
  team: KindnessPitchSchedule["teams"][number];
  rooms: KindnessPitchSchedule["rooms"];
  busy: boolean;
}) {
  const at = team.pitch?.pitch_at;
  return (
    <Form method="post" className="ka-slot">
      <input type="hidden" name="team_id" value={team.id} />
      <span className="ka-person">
        <span>
          {team.pitch?.order ? `${team.pitch.order}. ` : ""}
          {team.team_name}
        </span>
        <small>
          {at ? releaseFormat.format(new Date(at)) : "No slot"} · {locationLabel(team.location)} · {team.member_count}{" "}
          {team.member_count === 1 ? "person" : "people"}
        </small>
      </span>
      <span className="ka-slot-edit">
        <select name="room_id" defaultValue={team.pitch?.room_id ?? ""} aria-label={`Room for ${team.team_name}`}>
          <option value="">No slot</option>
          {rooms.map(room => (
            <option key={room.id} value={room.id}>
              {room.name}
            </option>
          ))}
        </select>
        <input
          type="datetime-local"
          name="pitch_at"
          defaultValue={at ? isoToSydneyLocal(at) : ""}
          aria-label={`Pitch time for ${team.team_name}`}
        />
        <Button value="move_team" disabled={busy}>Save</Button>
      </span>
    </Form>
  );
}

function TeamEditor({ team, busy }: { team: KindnessStaffTeams["teams"][number]; busy: boolean }) {
  return (
    <article className="ka-card ka-team-edit">
      <p className="ka-eyebrow">
        Code <span className="ka-code-inline">{team.code}</span> · {team.member_count}/6
        {team.pending_requests ? ` · ${team.pending_requests} waiting to join` : ""}
        {team.pitch?.pitch_at ? ` · pitches ${releaseFormat.format(new Date(team.pitch.pitch_at))} in ${team.pitch.room_name}` : ""}
      </p>
      <Form method="post" className="ka-inline-form" key={team.team_name}>
        <input type="hidden" name="team_id" value={team.id} />
        <label className="ka-field ka-grow">
          <span className="rk-sr">Team name</span>
          <input type="text" name="team_name" defaultValue={team.team_name} maxLength={120} required className="ka-team-name" />
        </label>
        <Button value="rename_team" disabled={busy}>Rename</Button>
      </Form>
      {team.members.length ? (
        <ul className="ka-list">
          {team.members.map(member => (
            <li key={member.id} className="ka-member-edit">
              <span className="ka-person">
                <span>
                  {member.full_name || member.email}
                  {member.role === "leader" ? " (leader)" : ""}
                </span>
                <small>
                  {member.email} · {locationLabel(member.location)}
                </small>
              </span>
              <span className="ka-member-actions">
                <Form method="post" className="ka-inline-form">
                  <input type="hidden" name="user_id" value={member.id} />
                  <select name="location" defaultValue={member.location ?? ""} aria-label={`Location for ${member.full_name || member.email}`} required>
                    <option value="" disabled>
                      Location
                    </option>
                    {LOCATIONS.map(option => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                  <Button value="set_location" disabled={busy}>Set</Button>
                </Form>
                {member.role !== "leader" ? (
                  <Form method="post">
                    <input type="hidden" name="team_id" value={team.id} />
                    <input type="hidden" name="user_id" value={member.id} />
                    <Button value="make_leader" disabled={busy}>Make leader</Button>
                  </Form>
                ) : null}
                <Form method="post">
                  <input type="hidden" name="team_id" value={team.id} />
                  <input type="hidden" name="user_id" value={member.id} />
                  <Button value="remove_member" disabled={busy}>Remove</Button>
                </Form>
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="ka-hint">No one on this team.</p>
      )}
      <Form method="post" className="ka-inline-form" key={`add-${team.member_count}`}>
        <input type="hidden" name="team_id" value={team.id} />
        <label className="ka-field ka-grow">
          Add or move someone here (their email)
          <input type="email" name="email" placeholder="name@example.com" autoComplete="off" required />
        </label>
        <Button value="add_member" disabled={busy}>Add</Button>
      </Form>
      <p className="ka-hint">Adding someone already on another team moves them here. They need to have signed in once.</p>
      {team.member_count ? (
        <Form method="post" className="ka-inline-form ka-danger">
          <input type="hidden" name="team_id" value={team.id} />
          <label className="ka-row">
            <input type="checkbox" name="confirm" value="yes" required /> Disband {team.team_name}
          </label>
          <Button value="disband_team" disabled={busy}>Disband</Button>
        </Form>
      ) : null}
    </article>
  );
}

function TeamsPanel({ teams }: { teams: KindnessStaffTeams | null }) {
  const busy = useNavigation().state !== "idle";
  if (!teams) {
    return (
      <section className="ka-card">
        <h2>Teams</h2>
        <p>We couldn't load the teams just now. Refresh the page to try again.</p>
      </section>
    );
  }
  const people = teams.teams.reduce((total, team) => total + team.member_count, 0);
  return (
    <section className="ka-section" aria-labelledby="teams">
      <div className="ka-card">
        <p className="ka-eyebrow">Registered</p>
        <h2 id="teams">
          {teams.teams.length} {teams.teams.length === 1 ? "team" : "teams"}, {people} {people === 1 ? "person" : "people"}
        </h2>
        <p>
          Locations chosen:{" "}
          {LOCATIONS.map(option => `${option.label} ${teams.participants.by_location[option.value] ?? 0}`).join(" · ")}.{" "}
          {teams.participants.without_team} signed in without a team yet.
        </p>
        <a className="ka-link" href="/kindness/app/organisers/teams.csv" download>
          Download as a spreadsheet (CSV)
        </a>
      </div>
      <Form method="post" className="ka-card ka-form">
        <h3>Create a team</h3>
        <p className="ka-hint">Makes an empty team. Then add people to it by email.</p>
        <label className="ka-field">
          Team name
          <input type="text" name="team_name" maxLength={120} autoComplete="off" required />
        </label>
        <Button value="create_team" disabled={busy}>Create team</Button>
      </Form>
      {teams.teams.map(team => (
        <TeamEditor key={team.id} team={team} busy={busy} />
      ))}
    </section>
  );
}

export default function KindnessAppOrganisers() {
  const { schedule, teams } = useLoaderData<typeof loader>();
  const result = useActionData<typeof action>();
  return (
    <>
      <div>
        <h1 className="ka-title">Organisers</h1>
        <p className="ka-lede">Only staff can see this page.</p>
        <p>
          <Link className="ka-link" to="/kindness/app/organisers/judging">
            Judging: make judges, set the criteria and see the results →
          </Link>
        </p>
      </div>
      {result && "error" in result ? <Notice tone="error">{result.error}</Notice> : null}
      {result && "ok" in result ? <Notice tone="ok">{result.ok}</Notice> : null}
      <PitchPanel schedule={schedule} />
      <TeamsPanel teams={teams} />
    </>
  );
}
