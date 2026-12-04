import { JudgingCriteria } from "~/components/kindness-app/judging-criteria";
import { data, Link, useLoaderData } from "react-router";
import type { Route } from "./+types/kindness.app._index";
import { PortalHero, ResourceCard, kindnessAppMeta, kindnessHeaders, releaseFormat } from "~/components/kindness-app/ui";
import { requireUser, responseHeaders } from "~/lib/kindness-app/backend.server";
import { getAnnouncements, getCurrentTeam, getMyPitch, getResources, type KindnessAnnouncement, type KindnessPitch, type KindnessResource } from "~/lib/kindness-app/teams.server";
import { releasedChallenges } from "~/lib/kindness-app/challenges.server";
import { isReleased } from "~/lib/kindness-app/resources";

export const headers: Route.HeadersFunction = kindnessHeaders;
export const meta: Route.MetaFunction = () => kindnessAppMeta("Home");

const INFO_CATEGORIES = ["schedule", "judging"] as const;

export async function loader({ request }: Route.LoaderArgs) {
  const { ctx, user } = await requireUser(request);
  const [team, all, announcements] = await Promise.all([
    getCurrentTeam(ctx).catch(() => null),
    getResources(ctx).catch((): KindnessResource[] => []),
    getAnnouncements(ctx).catch((): KindnessAnnouncement[] => []),
  ]);
  const pitch: KindnessPitch | null = team ? await getMyPitch(ctx).catch(() => null) : null;
  const resources = all.filter(item => isReleased(item));
  const byCategory = (category: string) => resources.filter(item => (item.category || "").toLowerCase() === category);
  return data(
    {
      firstName: user.first_name || null,
      team: team ? { name: team.team_name, code: team.code, members: team.member_count } : null,
      sections: INFO_CATEGORIES.map(category => ({ category, items: byCategory(category) })),
      briefCount: releasedChallenges(resources).length,
      hasTeam: Boolean(team),
      pitch: pitch?.published ? { at: pitch.pitch_at, room: pitch.room.name } : null,
      latestUpdate: announcements[0] ? { title: announcements[0].title, at: announcements[0].datetime } : null,
      updateCount: announcements.length,
    },
    { headers: responseHeaders(ctx) },
  );
}

const TITLES: Record<(typeof INFO_CATEGORIES)[number], string> = {
  schedule: "Schedule",
  judging: "Judging",
};

export default function KindnessAppHome() {
  const { firstName, team, sections, briefCount, pitch, latestUpdate, updateCount } = useLoaderData<typeof loader>();
  return (
    <>
      <PortalHero art="home" title={firstName ? `G'day, ${firstName}` : "G'day"}><p>Everything for the weekend in one place: your team, the schedule, judging and the briefs.</p></PortalHero>

      {latestUpdate ? (
        <section className="ka-card ka-update" aria-labelledby="latest-update">
          <p className="ka-eyebrow">
            Latest update · <time dateTime={latestUpdate.at}>{releaseFormat.format(new Date(latestUpdate.at))}</time>
          </p>
          <h2 id="latest-update">{latestUpdate.title}</h2>
          <Link className="ka-link" to="/kindness/app/updates">
            {updateCount > 1 ? `Read all ${updateCount} updates` : "Read the update"}
          </Link>
        </section>
      ) : null}

      <section className="ka-card" aria-labelledby="team-status">
        <p className="ka-eyebrow">Your team</p>
        {team ? (
          <>
            <h2 id="team-status">{team.name}</h2>
            <p>
              {team.members} {team.members === 1 ? "member" : "members"}. Team code <strong>{team.code}</strong>: share it so
              teammates can ask to join.
            </p>
            <Link className="ka-link" to="/kindness/app/team">Manage your team</Link>
          </>
        ) : (
          <>
            <h2 id="team-status">You're not on a team yet</h2>
            <p>Once your team has formed, one person registers it here and the rest join with the team code.</p>
            <Link className="rk-btn rk-btn--small" to="/kindness/app/team">
              <span className="rk-btn__label">Register your team</span>
            </Link>
          </>
        )}
      </section>

      <section className="ka-card" aria-labelledby="briefs-status">
        <p className="ka-eyebrow">The briefs</p>
        <h2 id="briefs-status">{briefCount ? `${briefCount} released` : "Not released yet"}</h2>
        <p>
          {briefCount
            ? "Read the briefs and watch the videos from each for-purpose business."
            : "Challenges are revealed at the end of team formation on Friday night. They'll appear here the moment they're released."}
        </p>
        <Link className="ka-link" to="/kindness/app/briefs">Go to the briefs</Link>
      </section>

      <section className="ka-card" aria-labelledby="pitch-status">
        <p className="ka-eyebrow">Your pitch</p>
        <h2 id="pitch-status">{pitch ? releaseFormat.format(new Date(pitch.at)) : "Released on Saturday"}</h2>
        <p>
          {pitch
            ? `${pitch.room} on Zoom. Join 5 minutes early, then choose ${pitch.room} under Breakout Rooms.`
            : "Every team pitches live on Zoom on Saturday, in a random order. Your room and time appear here when they're published."}
        </p>
        <Link className="ka-link" to="/kindness/app/pitch">{pitch ? "Get your Zoom link" : "Go to your pitch"}</Link>
      </section>

      <JudgingCriteria />

      {team ? <section className="ka-card"><p className="ka-eyebrow">Team resources</p><h2>Your builder credits</h2><p>Partner offers and setup instructions for your team.</p><Link className="ka-link" to="/kindness/app/credits">View builder credits</Link></section> : null}

      {sections.map(section =>
        section.items.length ? (
          <section key={section.category} className="ka-section" aria-labelledby={`info-${section.category}`}>
            <h2 className="ka-section-title" id={`info-${section.category}`}>{TITLES[section.category]}</h2>
            {section.items.map(item => <ResourceCard key={item.id} resource={item} />)}
          </section>
        ) : null,
      )}
    </>
  );
}
