// Team and resource calls for Hacks of Kindness, against the shared generic
// hackathon API (mlai-backend/generic_hackathons) under the `kindness` slug.
import { BackendError, callBackend, KINDNESS_SLUG, type BackendContext } from "./backend.server";

export interface KindnessMember {
  id: number;
  /** Only shown to teammates and staff; null for anyone else. */
  email: string | null;
  full_name: string;
  role: string;
}

export interface KindnessTeam {
  id: number;
  team_id: number;
  /** Only teammates and staff see the join code; null for anyone else. */
  code: string | null;
  team_name: string;
  member_count: number;
  members: KindnessMember[];
  leader_id?: number | null;
}

export interface KindnessJoinRequest {
  id: number;
  user: { id: number; full_name: string; email: string };
  team_id: number;
  team_name: string;
  created_at: string;
}

export interface KindnessJoinRequests {
  incoming: KindnessJoinRequest[];
  outgoing: KindnessJoinRequest[];
}

export interface KindnessResource {
  id: number;
  title: string;
  summary: string;
  body?: string;
  url?: string | null;
  category?: string;
  order: number;
  release_at?: string | null;
}

function appPath(path: string) {
  return `/api/v1/hackathons/${KINDNESS_SLUG}/app/${path}`;
}

export async function getCurrentTeam(ctx: BackendContext): Promise<KindnessTeam | null> {
  return (await callBackend<KindnessTeam | null>(ctx, appPath("team/"))) ?? null;
}

export function getJoinRequests(ctx: BackendContext) {
  return callBackend<KindnessJoinRequests>(ctx, appPath("team/requests/"));
}

export function getResources(ctx: BackendContext) {
  return callBackend<KindnessResource[]>(ctx, appPath("resources/"));
}

export function createTeam(ctx: BackendContext, teamName: string) {
  return callBackend(ctx, appPath("teams/"), { method: "POST", body: { team_name: teamName } });
}

export function requestToJoin(ctx: BackendContext, code: string) {
  return callBackend(ctx, appPath("teams/join/"), { method: "POST", body: { code } });
}

export function answerJoinRequest(ctx: BackendContext, requestId: number, answer: "accept" | "reject" | "cancel") {
  return callBackend(ctx, appPath(`team/requests/${requestId}/${answer}/`), { method: "POST", body: {} });
}

export function leaveTeam(ctx: BackendContext) {
  return callBackend(ctx, appPath("team/leave/"), { method: "POST", body: {} });
}

export function transferLead(ctx: BackendContext, memberId: number) {
  return callBackend(ctx, appPath("team/transfer-lead/"), { method: "POST", body: { member_id: memberId } });
}

export function disbandTeam(ctx: BackendContext) {
  return callBackend(ctx, appPath("team/disband/"), { method: "POST", body: {} });
}

/** Staff only: release sealed resources now, by id or all at once. */
export function releaseResources(ctx: BackendContext, target: { ids: number[] } | { all: true }) {
  return callBackend<{ released: number }>(ctx, appPath("resources/release/"), { method: "POST", body: target });
}

export interface KindnessParticipant {
  location: string | null;
  /** Organisers made this person a judge. Missing on older backends. */
  is_judge?: boolean;
}

export function getParticipant(ctx: BackendContext) {
  return callBackend<KindnessParticipant>(ctx, appPath("me/"));
}

export function setParticipantLocation(ctx: BackendContext, location: string) {
  return callBackend<KindnessParticipant>(ctx, appPath("me/"), { method: "PUT", body: { location } });
}

export interface KindnessStaffMember {
  id: number;
  full_name: string;
  email: string | null;
  role: "leader" | "member";
  location: string | null;
}

export interface KindnessStaffTeam {
  id: number;
  team_name: string;
  code: string | null;
  created_at: string;
  member_count: number;
  pending_requests: number;
  members: KindnessStaffMember[];
  pitch?: KindnessStaffPitch | null;
}

export interface KindnessStaffTeams {
  teams: KindnessStaffTeam[];
  participants: { with_location: number; by_location: Record<string, number>; without_team: number };
}

/** Staff only: every registered team with members, emails and locations. */
export function getAllTeams(ctx: BackendContext) {
  return callBackend<KindnessStaffTeams>(ctx, appPath("staff/teams/"));
}

// Live Zoom pitches ----------------------------------------------------------

/** What a team sees. Room and link only arrive once organisers publish. */
export type KindnessPitch =
  | { published: false }
  | {
      published: true;
      room: { name: string; url: string };
      pitch_at: string;
      order: number | null;
      room_size: number;
      minutes: number | null;
    };

/** Null when the user has no team. */
export async function getMyPitch(ctx: BackendContext): Promise<KindnessPitch | null> {
  try {
    return await callBackend<KindnessPitch>(ctx, appPath("team/pitch/"));
  } catch (error) {
    if (error instanceof BackendError && error.status === 404) return null;
    throw error;
  }
}

export interface KindnessPitchRoom {
  id: number;
  name: string;
  url: string;
  /** "sydney" | "melbourne" | "virtual": only that location's teams pitch here. */
  location: string;
}

export interface KindnessStaffPitch {
  room_id: number;
  room_name: string;
  pitch_at: string | null;
  order: number | null;
}

export interface KindnessPitchSchedule {
  published: boolean;
  minutes: number | null;
  rooms: KindnessPitchRoom[];
  teams: {
    id: number;
    team_name: string;
    member_count: number;
    members: { id: number; full_name: string; leader: boolean }[];
    /** Where most of the team is; ties and no answers count as virtual. */
    location: string;
    pitch: KindnessStaffPitch | null;
  }[];
}

/** Staff only. */
export function getPitchSchedule(ctx: BackendContext) {
  return callBackend<KindnessPitchSchedule>(ctx, appPath("staff/pitches/"));
}

/** Staff only: replace the room list. Teams in a removed room lose their slot. */
export function savePitchRooms(ctx: BackendContext, rooms: { id?: number; name: string; url: string; location: string }[]) {
  return callBackend<KindnessPitchSchedule>(ctx, appPath("staff/pitches/rooms/"), { method: "PUT", body: { rooms } });
}

/** Staff only: shuffle every team across the rooms. Hides the schedule until re-published. */
export function shufflePitches(ctx: BackendContext, startAt: string, minutesPerTeam: number) {
  return callBackend<KindnessPitchSchedule>(ctx, appPath("staff/pitches/schedule/"), {
    method: "POST",
    body: { start_at: startAt, minutes_per_team: minutesPerTeam, prefer_location: true },
  });
}

/** Staff only: move one team, or clear its slot with a null room. */
export function setTeamPitch(ctx: BackendContext, teamId: number, roomId: number | null, pitchAt: string | null) {
  return callBackend<KindnessPitchSchedule>(ctx, appPath(`staff/pitches/teams/${teamId}/`), {
    method: "PATCH",
    body: { room_id: roomId, pitch_at: pitchAt },
  });
}

/** Staff only: show or hide rooms, links and times from teams. */
export function publishPitches(ctx: BackendContext, published: boolean) {
  return callBackend<KindnessPitchSchedule>(ctx, appPath("staff/pitches/publish/"), { method: "POST", body: { published } });
}

// Organiser team editing (staff only) ----------------------------------------

export function staffCreateTeam(ctx: BackendContext, teamName: string) {
  return callBackend<{ id: number; team_name: string; code: string }>(ctx, appPath("staff/teams/new/"), {
    method: "POST",
    body: { team_name: teamName },
  });
}

export function staffUpdateTeam(ctx: BackendContext, teamId: number, changes: { team_name?: string; leader_id?: number }) {
  return callBackend(ctx, appPath(`staff/teams/${teamId}/`), { method: "PATCH", body: changes });
}

export function staffDisbandTeam(ctx: BackendContext, teamId: number) {
  return callBackend(ctx, appPath(`staff/teams/${teamId}/`), { method: "DELETE" });
}

/** Adds someone by email, moving them off any other team. */
export function staffAddMember(ctx: BackendContext, teamId: number, email: string) {
  return callBackend<{ moved_from: string[] }>(ctx, appPath(`staff/teams/${teamId}/members/`), {
    method: "POST",
    body: { email },
  });
}

export function staffRemoveMember(ctx: BackendContext, teamId: number, userId: number) {
  return callBackend(ctx, appPath(`staff/teams/${teamId}/members/${userId}/`), { method: "DELETE" });
}

export function staffSetLocation(ctx: BackendContext, userId: number, location: string) {
  return callBackend(ctx, appPath(`staff/participants/${userId}/`), { method: "PUT", body: { location } });
}

// Announcements ----------------------------------------------------------------

export interface KindnessAnnouncement {
  id: number;
  title: string;
  body: string;
  datetime: string;
  author: { name: string };
}

/** Newest first. */
export function getAnnouncements(ctx: BackendContext) {
  return callBackend<KindnessAnnouncement[]>(ctx, appPath("announcements/"));
}

/** Staff only. */
export function postAnnouncement(ctx: BackendContext, title: string, body: string) {
  return callBackend<KindnessAnnouncement>(ctx, appPath("staff/announcements/"), { method: "POST", body: { title, body } });
}

export function editAnnouncement(ctx: BackendContext, id: number, title: string, body: string) {
  return callBackend<KindnessAnnouncement>(ctx, appPath(`staff/announcements/${id}/`), { method: "PATCH", body: { title, body } });
}

export function deleteAnnouncement(ctx: BackendContext, id: number) {
  return callBackend(ctx, appPath(`staff/announcements/${id}/`), { method: "DELETE" });
}

// Judging ------------------------------------------------------------------------

export interface KindnessCriterion {
  id: number;
  /** Key used in a card's `scores`. */
  key: string;
  label: string;
  help: string;
  /** Maximum points after weighting. */
  points: number;
  min: number;
  max: number;
}

export interface KindnessScoreCard {
  scores: Record<string, number>;
  recused: boolean;
  comment: string;
  updated_at: string;
  /** False when organisers added a criterion after this card was saved. */
  complete: boolean;
}

export interface KindnessJudging {
  judge?: { name: string };
  criteria: KindnessCriterion[];
  max_total: number;
  published: boolean;
  minutes: number | null;
  rooms: {
    id: number;
    name: string;
    url: string;
    location: string;
    teams: {
      id: number;
      team_name: string;
      pitch_at: string | null;
      order: number | null;
      members: string[];
      score: KindnessScoreCard | null;
    }[];
  }[];
}

/** Null for anyone who isn't a judge. */
export async function getJudging(ctx: BackendContext): Promise<KindnessJudging | null> {
  try {
    return await callBackend<KindnessJudging>(ctx, appPath("judge/"));
  } catch (error) {
    if (error instanceof BackendError && (error.status === 403 || error.status === 404)) return null;
    throw error;
  }
}

export function saveScoreCard(
  ctx: BackendContext,
  teamId: number,
  card: { scores: Record<string, number>; comment: string; recused: boolean },
) {
  return callBackend(ctx, appPath(`judge/scores/${teamId}/`), { method: "PUT", body: card });
}

export interface KindnessJudge {
  id: number;
  /** Null for judges who only have a private link. */
  user_id: number | null;
  full_name: string;
  email: string | null;
  room_ids: number[];
  has_link: boolean;
  link_created_at: string | null;
  /** Only present in the response that made the link. */
  link_token?: string;
}

/** Staff only. */
export function getJudges(ctx: BackendContext) {
  return callBackend<{ judges: KindnessJudge[]; rooms: { id: number; name: string; location: string }[] }>(
    ctx,
    appPath("staff/judges/"),
  );
}

/** By email (they sign in) or by name (they get a private link, returned once). */
export function addJudge(ctx: BackendContext, judge: { email: string } | { name: string }) {
  return callBackend<{ judge: KindnessJudge; created: boolean }>(ctx, appPath("staff/judges/"), {
    method: "POST",
    body: judge,
  });
}

export function setJudgeRooms(ctx: BackendContext, judgeId: number, roomIds: number[]) {
  return callBackend(ctx, appPath(`staff/judges/${judgeId}/`), { method: "PUT", body: { room_ids: roomIds } });
}

export function removeJudge(ctx: BackendContext, judgeId: number) {
  return callBackend(ctx, appPath(`staff/judges/${judgeId}/`), { method: "DELETE" });
}

/** A new private link; the old one stops working. */
export function newJudgeLink(ctx: BackendContext, judgeId: number) {
  return callBackend<{ judge: KindnessJudge }>(ctx, appPath(`staff/judges/${judgeId}/link/`), { method: "POST", body: {} });
}

export function turnOffJudgeLink(ctx: BackendContext, judgeId: number) {
  return callBackend<{ judge: KindnessJudge }>(ctx, appPath(`staff/judges/${judgeId}/link/`), { method: "DELETE" });
}

const linkHeaders = (token: string) => ({ "X-Judge-Link": token });

/** The sheet for a private judging link; null when the link isn't valid (any more). */
export async function getJudgingByLink(ctx: BackendContext, token: string): Promise<KindnessJudging | null> {
  try {
    return await callBackend<KindnessJudging>(ctx, appPath("judge-link/"), { headers: linkHeaders(token) });
  } catch (error) {
    if (error instanceof BackendError && (error.status === 403 || error.status === 404)) return null;
    throw error;
  }
}

export function saveScoreCardByLink(
  ctx: BackendContext,
  token: string,
  teamId: number,
  card: { scores: Record<string, number>; comment: string; recused: boolean },
) {
  return callBackend(ctx, appPath(`judge-link/scores/${teamId}/`), { method: "PUT", body: card, headers: linkHeaders(token) });
}

export function getCriteria(ctx: BackendContext) {
  return callBackend<{ criteria: KindnessCriterion[]; max_total: number }>(ctx, appPath("staff/judging/criteria/"));
}

export function saveCriteria(ctx: BackendContext, criteria: { id?: number; label: string; help: string; points: number }[]) {
  return callBackend<{ criteria: KindnessCriterion[]; max_total: number }>(ctx, appPath("staff/judging/criteria/"), {
    method: "PUT",
    body: { criteria },
  });
}

export interface KindnessTeamResult {
  id: number;
  team_name: string;
  room_name: string | null;
  pitch_at: string | null;
  rank: number | null;
  judge_count: number;
  complete_count: number;
  recused_count: number;
  /** Weighted average out of `max_total`; null until someone scores the team. */
  average_total: number | null;
  /** Average raw score (0-5) per criterion key. */
  averages: Record<string, number | null>;
  scores: {
    judge_id: number;
    judge_name: string;
    still_judge: boolean;
    scores: Record<string, number>;
    recused: boolean;
    total: number | null;
    complete: boolean;
    comment: string;
    updated_at: string;
  }[];
}

/** Staff only: ranked best first. */
export function getScores(ctx: BackendContext) {
  return callBackend<{ criteria: KindnessCriterion[]; max_total: number; teams: KindnessTeamResult[] }>(
    ctx,
    appPath("staff/scores/"),
  );
}
