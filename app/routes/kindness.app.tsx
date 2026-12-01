import { data, Form, NavLink, Outlet, useLoaderData } from "react-router";
import type { Route } from "./+types/kindness.app";
import { kindnessAppLinks, kindnessAppMeta, kindnessHeaders } from "~/components/kindness-app/ui";
import { displayName, requireUser, responseHeaders } from "~/lib/kindness-app/backend.server";

export const links: Route.LinksFunction = kindnessAppLinks;
export const meta: Route.MetaFunction = () => kindnessAppMeta("Your hackathon");

export async function loader({ request }: Route.LoaderArgs) {
  const { ctx, user } = await requireUser(request);
  return data({ name: displayName(user), email: user.email }, { headers: responseHeaders(ctx) });
}

export const headers: Route.HeadersFunction = kindnessHeaders;

const NAV = [
  { to: "/kindness/app", label: "Home", end: true },
  { to: "/kindness/app/team", label: "Team", end: false },
  { to: "/kindness/app/briefs", label: "Briefs", end: false },
];

export default function KindnessAppLayout() {
  const { name } = useLoaderData<typeof loader>();
  return (
    <div className="rk-page">
      <div className="ka-shell">
        <header className="ka-top">
          <a className="ka-brand" href="/kindness">Hacks of Kindness</a>
          <nav className="ka-nav" aria-label="Hackathon">
            {NAV.map(item => (
              <NavLink key={item.to} to={item.to} end={item.end}>
                {item.label}
              </NavLink>
            ))}
          </nav>
          <div className="ka-who">
            <span>{name}</span>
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
