import { redirect } from "react-router";
import type { Route } from "./+types/kindness.logout";
import { KINDNESS_HOME, backendRequest, cookieForBrowser, createBackendContext } from "~/lib/kindness-app/backend.server";

export function loader() {
  return redirect(KINDNESS_HOME);
}

export async function action({ request }: Route.ActionArgs) {
  const ctx = createBackendContext(request);
  const headers = new Headers({ "Cache-Control": "private, no-store" });
  let cleared = false;
  if (ctx.cookie) {
    try {
      const result = await backendRequest(ctx, "/api/v1/auth/logout/", { method: "POST", body: {} });
      for (const cookie of result.setCookies) headers.append("Set-Cookie", cookieForBrowser(cookie, ctx.local));
      cleared = result.setCookies.length > 0;
    } catch (error) {
      console.warn("Kindness sign-out could not reach the backend", error);
    }
  }
  if (!cleared) {
    // Expire the shared session cookies ourselves if the backend did not.
    const domain = ctx.local ? "" : "; Domain=.mlai.au; Secure; SameSite=None";
    for (const name of ["access_token", "refresh_token"]) {
      headers.append("Set-Cookie", `${name}=; Max-Age=0; Path=/; HttpOnly${domain}`);
    }
  }
  return redirect("/kindness", { headers });
}
