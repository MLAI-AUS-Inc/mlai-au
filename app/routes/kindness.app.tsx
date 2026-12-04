import type { Route } from "./+types/kindness.app";
import { data, Form, isRouteErrorResponse, Link, NavLink, Outlet, redirect, useLoaderData, useMatches } from "react-router";
import { KindnessGround, kindnessAppLinks, kindnessAppMeta, kindnessHeaders } from "~/components/kindness-app/ui";
import { BackendError, displayName, requireUser, responseHeaders } from "~/lib/kindness-app/backend.server";
import { LOCATION_PATH, locationLabel } from "~/lib/kindness-app/organisers";
import { getParticipant } from "~/lib/kindness-app/teams.server";


export const links: Route.LinksFunction = kindnessAppLinks;
export const meta: Route.MetaFunction = () => kindnessAppMeta("Your hackathon");

export async function loader({ request }: Route.LoaderArgs) {
  const { ctx, user } = await requireUser(request);
  const isStaff = Boolean(user.is_staff);
  // Null when the backend can't say (e.g. it's down): then nobody is held up at the location step.
  const participant = await getParticipant(ctx).catch((error: unknown) => {
    console.warn("Kindness location load failed", error instanceof BackendError ? error.status : error);
    return null;
  });
  const location = participant ? participant.location ?? "" : null;
  const isJudge = participant?.is_judge === true;
  const url = new URL(request.url);
  // Every participant says where they're taking part from before anything else. Organisers and judges aren't held up.
  if (location === "" && !isStaff && !isJudge && url.pathname !== LOCATION_PATH) {
    const next = url.pathname + url.search;
    throw redirect(`${LOCATION_PATH}?next=${encodeURIComponent(next)}`, { headers: responseHeaders(ctx) });
  }
  return data(
    { name: displayName(user), email: user.email, isStaff, isJudge, location: location || null },
    { headers: responseHeaders(ctx) },
  );
}

export const headers: Route.HeadersFunction = kindnessHeaders;

const NAV = [
  { to: "/kindness/app", label: "Home", end: true },
  { to: "/kindness/app/updates", label: "Updates", end: false },
  { to: "/kindness/app/team", label: "Team", end: false },
  { to: "/kindness/app/briefs", label: "Briefs", end: false },
  { to: "/kindness/app/pitch", label: "Pitch", end: false },
];

export default function KindnessAppLayout() {
  const { name, isStaff, isJudge, location } = useLoaderData<typeof loader>();
  // Presentation only. Child loaders already fetch membership; Credits still checks it
  // on every server request and the backend independently authorizes the content.
  const hasTeam = useMatches().some(match => (match.data as { hasTeam?: boolean } | undefined)?.hasTeam === true);
  return (
    <div className="rk-page ka-quest">
      <div className="ka-shell">
        <header className="ka-top">
          <a className="ka-brand" href="/kindness">Hacks of Kindness</a>
          <nav className="ka-nav" aria-label="Hackathon">
            {NAV.map(item => (
              <NavLink key={item.to} to={item.to} end={item.end}>
                {item.label}
              </NavLink>
            ))}
            {hasTeam ? <NavLink to="/kindness/app/credits">Credits</NavLink> : null}
            {isJudge ? <NavLink to="/kindness/app/judging">Judging</NavLink> : null}
            {isStaff ? <NavLink to="/kindness/app/organisers">Organisers</NavLink> : null}
          </nav>
          <div className="ka-who">
            <span>{name}</span>
            {location ? (
              <Link className="ka-plain-button" to={LOCATION_PATH} title="Change where you're taking part from">
                {locationLabel(location)}
              </Link>
            ) : null}
            <Form method="post" action="/kindness/logout">
              <button type="submit" className="ka-plain-button">Sign out</button>
            </Form>
          </div>
        </header>
        <main className="ka-main" id="main">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

/** Keeps a crash inside the signed-in area on-brand instead of the bare root error page. */
export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  if (!isRouteErrorResponse(error)) console.error("Kindness app error", error);
  return (
    <KindnessGround>
      <h1 className="ka-title">Something went wrong</h1>
      <div className="ka-card" role="alert">
        <p>That page didn't load. Try again in a moment, or let an organiser know if it keeps happening.</p>
        <p>
          <a className="ka-link" href="/kindness/app">Back to the hackathon</a>
        </p>
      </div>
    </KindnessGround>
  );
}
