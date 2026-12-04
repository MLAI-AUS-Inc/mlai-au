import { data, Link, useLoaderData } from "react-router";
import { judgeList, roomJudges } from "~/lib/kindness-app/room-judges";
import type { Route } from "./+types/kindness.app.pitch";
import { JudgingCriteria } from "~/components/kindness-app/judging-criteria";
import { PortalHero, kindnessAppMeta, kindnessHeaders, releaseFormat } from "~/components/kindness-app/ui";
import { BackendError, requireUser, responseHeaders } from "~/lib/kindness-app/backend.server";
import { getCurrentTeam, getMyPitch, type KindnessPitch } from "~/lib/kindness-app/teams.server";

export const headers: Route.HeadersFunction = kindnessHeaders;
export const meta: Route.MetaFunction = () => kindnessAppMeta("Your pitch");

export type PitchView =
  | { state: "failed" }
  | { state: "no_team" }
  | { state: "unpublished"; teamName: string }
  | {
      state: "published";
      teamName: string;
      roomName: string;
      roomUrl: string;
      pitchAt: string;
      order: number | null;
      roomSize: number;
      minutes: number | null;
    };

export function pitchView(teamName: string | null, pitch: KindnessPitch | null): PitchView {
  if (!teamName) return { state: "no_team" };
  // No pitch data for a team (e.g. the pitch API isn't deployed yet) reads as "not released".
  if (!pitch || !pitch.published) return { state: "unpublished", teamName };
  return {
    state: "published",
    teamName,
    roomName: pitch.room.name,
    roomUrl: pitch.room.url,
    pitchAt: pitch.pitch_at,
    order: pitch.order,
    roomSize: pitch.room_size,
    minutes: pitch.minutes,
  };
}

export async function loader({ request }: Route.LoaderArgs) {
  const { ctx } = await requireUser(request);
  let view: PitchView;
  let hasTeam = false;
  try {
    const team = await getCurrentTeam(ctx);
    hasTeam = Boolean(team);
    view = pitchView(team?.team_name ?? null, team ? await getMyPitch(ctx) : null);
  } catch (error) {
    console.warn("Kindness pitch load failed", error instanceof BackendError ? error.status : error);
    view = { state: "failed" };
  }
  return data({ view, hasTeam }, { headers: responseHeaders(ctx) });
}

export const pitchTime = (iso: string) => releaseFormat.format(new Date(iso));

export default function KindnessAppPitch() {
  const { view } = useLoaderData<typeof loader>();
  return (
    <>
      <PortalHero art="submit" title="Your pitch">
        <p>
          On Saturday every team pitches live on Zoom. Your room, time and Zoom link appear here once the organisers
          publish the running order.
        </p>
      </PortalHero>

      {view.state === "failed" ? (
        <section className="ka-card">
          <h2>Something went wrong</h2>
          <p>We couldn't load your pitch just now. Refresh the page to try again, or ask an organiser.</p>
        </section>
      ) : view.state === "no_team" ? (
        <section className="ka-card">
          <h2>Join a team first</h2>
          <p>Pitch slots are given to teams. Register your team or join one with its code.</p>
          <Link className="rk-btn rk-btn--small" to="/kindness/app/team">
            <span className="rk-btn__label">Go to your team</span>
          </Link>
        </section>
      ) : view.state === "unpublished" ? (
        <section className="ka-card">
          {view.teamName ? <p className="ka-eyebrow">{view.teamName}</p> : null}
          <h2>Not released yet</h2>
          <p>
            Pitch times and Zoom rooms are released on Saturday. Teams pitch in a random order, so check back here
            then.
          </p>
        </section>
      ) : (
        <section className="ka-card ka-pitch" aria-labelledby="pitch-time">
          <p className="ka-eyebrow">{view.teamName}</p>
          <h2 id="pitch-time" className="ka-pitch-time">
            <time dateTime={view.pitchAt}>{pitchTime(view.pitchAt)}</time>
          </h2>
          <p className="ka-pitch-room">
            <strong>{view.roomName}</strong>
            {view.order ? ` · team ${view.order} of ${view.roomSize}` : ""}
          </p>
          {roomJudges(view.roomName).length ? (
            <p className="ka-pitch-judges">Your judges: {judgeList(roomJudges(view.roomName))}</p>
          ) : null}
          <a className="rk-btn ka-pitch-join" href={view.roomUrl} target="_blank" rel="noopener noreferrer">
            <span className="rk-btn__label">Join Zoom</span>
          </a>
          <p className="ka-pitch-link">
            Or copy this link:{" "}
            <a className="ka-link" href={view.roomUrl} target="_blank" rel="noopener noreferrer">
              {view.roomUrl}
            </a>
          </p>
          <ul className="ka-pitch-tips">
            <li>
              Join 5 minutes early. In Zoom, click <strong>Breakout Rooms</strong> and choose <strong>{view.roomName}</strong>,
              then wait there until the judges call you.
            </li>
            {view.minutes ? <li>Your slot is {view.minutes} minutes, including questions.</li> : null}
            <li>Have your demo open and your screen share ready.</li>
          </ul>
        </section>
      )}
      <JudgingCriteria />
    </>
  );
}
