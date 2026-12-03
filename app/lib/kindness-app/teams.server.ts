// Team and resource calls for Hacks of Kindness, against the shared generic
// hackathon API (mlai-backend/generic_hackathons) under the `kindness` slug.
import { callBackend, KINDNESS_SLUG, type BackendContext } from "./backend.server";
import { effectiveDeadline } from "./submissions";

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

export interface KindnessSubmission {
  id: number;
  title: string;
  summary: string;
  demo_url?: string | null;
  submitted_by?: { full_name?: string | null; email?: string | null } | null;
  submitted_at: string;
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

/** Newest first. Empty when the user has no team. */
export function getSubmissions(ctx: BackendContext) {
  return callBackend<KindnessSubmission[]>(ctx, appPath("submissions/"));
}

export function createSubmission(ctx: BackendContext, input: { title: string; summary: string; videoUrl: string }) {
  return callBackend<KindnessSubmission>(ctx, appPath("submissions/"), {
    method: "POST",
    body: { title: input.title, summary: input.summary, demo_url: input.videoUrl },
  });
}

export interface KindnessHackathon {
  name: string;
  slug: string;
  submission_deadline: string | null;
  submissions_closed: boolean;
}

/** Event details, including the admin-set submission deadline. */
export function getHackathon(ctx: BackendContext) {
  return callBackend<KindnessHackathon>(ctx, appPath(""));
}

/** The deadline to show and enforce: admin's if set, else the 3pm Saturday fallback. */
export async function getSubmissionDeadline(ctx: BackendContext): Promise<string> {
  const hackathon = await getHackathon(ctx).catch(() => null);
  return effectiveDeadline(hackathon?.submission_deadline);
}

/** Staff only: move the submission deadline (ISO time), or null to clear it. */
export function setSubmissionDeadline(ctx: BackendContext, deadline: string | null) {
  return callBackend<KindnessHackathon>(ctx, appPath(""), { method: "PATCH", body: { submission_deadline: deadline } });
}

export interface KindnessParticipant {
  location: string | null;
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
}

export interface KindnessStaffTeams {
  teams: KindnessStaffTeam[];
  participants: { with_location: number; by_location: Record<string, number>; without_team: number };
}

/** Staff only: every registered team with members, emails and locations. */
export function getAllTeams(ctx: BackendContext) {
  return callBackend<KindnessStaffTeams>(ctx, appPath("staff/teams/"));
}
