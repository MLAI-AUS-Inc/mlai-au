// /verify-email is where emailed sign-in links land. The Worker hands every
// app's link to MLAI Chat except `app=kindness`, which reaches this route.
import { data, redirect, useLoaderData } from "react-router";
import type { Route } from "./+types/kindness.verify-email";
import { KindnessGround, kindnessAppLinks, kindnessAppMeta, kindnessHeaders } from "~/components/kindness-app/ui";
import {
  KINDNESS_AUTH_APP,
  PRIVATE_HEADERS,
  backendRequest,
  cookieForBrowser,
  createBackendContext,
  loginHref,
  safeKindnessNext,
} from "~/lib/kindness-app/backend.server";

export const links: Route.LinksFunction = kindnessAppLinks;
export const headers: Route.HeadersFunction = kindnessHeaders;
export const meta: Route.MetaFunction = () => kindnessAppMeta("Signing in");

export async function loader({ request }: Route.LoaderArgs) {
  const url = new URL(request.url);
  const next = safeKindnessNext(url.searchParams.get("next"));
  const token = url.searchParams.get("token");
  const retry = loginHref(next);
  if (url.searchParams.get("app") !== KINDNESS_AUTH_APP || !token) {
    return data({ retry, again: null }, { status: 400, headers: PRIVATE_HEADERS });
  }

  const ctx = createBackendContext(request);
  // Verification must not reuse an older session: the link decides who signs in.
  ctx.cookie = "";
  const result = await backendRequest(ctx, "/api/v1/auth/verify-magic-link/", {
    query: { token, app: KINDNESS_AUTH_APP, next },
  });
  if (result.status === 429) {
    // Busy, not used: the same link still works once the rate window passes.
    return data({ retry, again: url.pathname + url.search }, { status: 429, headers: PRIVATE_HEADERS });
  }
  if (!result.ok || !result.setCookies.length) {
    console.warn("Kindness sign-in link verification failed", result.status);
    return data({ retry, again: null }, { status: 400, headers: PRIVATE_HEADERS });
  }

  const headers = new Headers({ ...PRIVATE_HEADERS, "Referrer-Policy": "no-referrer" });
  for (const cookie of result.setCookies) headers.append("Set-Cookie", cookieForBrowser(cookie, ctx.local));
  throw redirect(next, { headers });
}

export default function KindnessVerifyEmail() {
  const { retry, again } = useLoaderData<typeof loader>();
  if (again) {
    return (
      <KindnessGround>
        <h1 className="ka-title">Busy right now</h1>
        <div className="ka-card">
          <p>Lots of people are signing in at once. Your link still works. Wait a few seconds, then try again.</p>
          <a className="rk-btn rk-btn--small" href={again}>
            <span className="rk-btn__label">Try again</span>
          </a>
        </div>
      </KindnessGround>
    );
  }
  return (
    <KindnessGround>
      <h1 className="ka-title">Link expired</h1>
      <div className="ka-card">
        <p>That sign-in link has expired or was already used. Links work once, for one hour.</p>
        <a className="rk-btn rk-btn--small" href={retry}>
          <span className="rk-btn__label">Send me a new link</span>
        </a>
      </div>
    </KindnessGround>
  );
}
