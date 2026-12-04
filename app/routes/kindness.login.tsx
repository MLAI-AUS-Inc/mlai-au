import { data, Form, redirect, useActionData, useLoaderData, useNavigation } from "react-router";
import type { Route } from "./+types/kindness.login";
import { Button, KindnessGround, Notice, kindnessAppLinks, kindnessAppMeta, kindnessHeaders } from "~/components/kindness-app/ui";
import {
  BackendError,
  KINDNESS_AUTH_APP,
  PRIVATE_HEADERS,
  backendMessage,
  callBackend,
  createBackendContext,
  getSessionUser,
  responseHeaders,
  safeKindnessNext,
} from "~/lib/kindness-app/backend.server";

export const links: Route.LinksFunction = kindnessAppLinks;
export const headers: Route.HeadersFunction = kindnessHeaders;
export const meta: Route.MetaFunction = () => kindnessAppMeta("Sign in");

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function loader({ request }: Route.LoaderArgs) {
  const next = safeKindnessNext(new URL(request.url).searchParams.get("next"));
  const ctx = createBackendContext(request);
  if (await getSessionUser(ctx)) throw redirect(next, { headers: responseHeaders(ctx) });
  return data({ next }, { headers: responseHeaders(ctx) });
}

type ActionResult =
  | { step: "name"; email: string }
  | { step: "sent"; email: string }
  | { step: "error"; email: string; error: string; needsName?: boolean };

function failure(error: unknown, email: string, needsName = false): ActionResult {
  if (error instanceof BackendError && error.status === 429) {
    return { step: "error", email, needsName, error: "Too many sign-in attempts. Wait a few minutes and try again." };
  }
  const message = error instanceof BackendError ? backendMessage(error.data) : null;
  console.error("Kindness sign-in failed", error instanceof BackendError ? error.status : error);
  return { step: "error", email, needsName, error: message || "We couldn't send your sign-in link. Try again." };
}

export async function action({ request }: Route.ActionArgs) {
  const form = await request.formData();
  const email = String(form.get("email") || "").trim().toLowerCase();
  const next = safeKindnessNext(form.get("next")?.toString());
  const intent = form.get("intent")?.toString();
  const ctx = createBackendContext(request);
  const base = { app: KINDNESS_AUTH_APP, next, email };
  let result: ActionResult;

  if (!EMAIL.test(email)) {
    result = { step: "error", email, error: "Enter the email address you used for your ticket." };
  } else if (intent === "create") {
    const firstName = String(form.get("firstName") || "").trim();
    const lastName = String(form.get("lastName") || "").trim();
    if (!firstName || !lastName) {
      result = { step: "error", email, needsName: true, error: "Enter your first and last name." };
    } else {
      try {
        await callBackend(ctx, "/api/v1/auth/create-user/", {
          method: "POST",
          body: { ...base, firstName, lastName, role: "participant" },
        });
        result = { step: "sent", email };
      } catch (error) {
        result = failure(error, email, true);
      }
    }
  } else {
    try {
      const check = await callBackend<{ user_exists?: boolean }>(ctx, "/api/v1/auth/check-user/", {
        method: "POST",
        body: base,
      });
      if (!check.user_exists) {
        result = { step: "name", email };
      } else {
        await callBackend(ctx, "/api/v1/auth/send-magic-link/", { method: "POST", body: base });
        result = { step: "sent", email };
      }
    } catch (error) {
      result = failure(error, email);
    }
  }
  return data(result, { headers: PRIVATE_HEADERS });
}

export default function KindnessLogin() {
  const { next } = useLoaderData<typeof loader>();
  const result = useActionData<typeof action>();
  const busy = useNavigation().state !== "idle";
  const needsName = result?.step === "name" || (result?.step === "error" && result.needsName);

  if (result?.step === "sent") {
    return (
      <KindnessGround>
        <h1 className="ka-title">Check your email</h1>
        <div className="ka-card">
          <p>
            We sent a sign-in link to <strong>{result.email}</strong>. Open it on this device to get to your team and
            the briefs. The link works for one hour.
          </p>
          <p className="ka-hint">Nothing there? Check your spam folder, or go back and try again.</p>
          <p>
            <a className="ka-link" href={`/kindness/login?next=${encodeURIComponent(next)}`}>Use a different email</a>
          </p>
        </div>
      </KindnessGround>
    );
  }

  return (
    <KindnessGround>
      <h1 className="ka-title">Sign in</h1>
      <p className="ka-lede">
        Sign in to register your team, see the schedule and judging, and get the briefs when they're released. No
        password: we email you a link.
      </p>
      <div className="ka-card">
        {result?.step === "error" ? <Notice tone="error">{result.error}</Notice> : null}
        <Form method="post" className="ka-form">
          <input type="hidden" name="next" value={next} />
          <label className="ka-field">
            Email
            <input
              type="email"
              name="email"
              autoComplete="email"
              required
              defaultValue={result?.email}
              readOnly={needsName}
            />
          </label>
          {needsName ? (
            <>
              <p className="ka-hint">You're new to MLAI. Tell us your name and we'll create your account.</p>
              <label className="ka-field">
                First name
                <input type="text" name="firstName" autoComplete="given-name" required />
              </label>
              <label className="ka-field">
                Last name
                <input type="text" name="lastName" autoComplete="family-name" required />
              </label>
              <Button value="create" disabled={busy}>Create account and email my link</Button>
            </>
          ) : (
            <Button value="check" disabled={busy}>Email me a sign-in link</Button>
          )}
        </Form>
      </div>
    </KindnessGround>
  );
}
