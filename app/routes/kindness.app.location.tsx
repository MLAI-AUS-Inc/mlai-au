import { data, Form, redirect, useActionData, useLoaderData, useNavigation } from "react-router";
import type { Route } from "./+types/kindness.app.location";
import { Button, Notice, kindnessAppMeta, kindnessHeaders } from "~/components/kindness-app/ui";
import { BackendError, backendMessage, requireUser, responseHeaders, safeKindnessNext } from "~/lib/kindness-app/backend.server";
import { LOCATIONS, LOCATION_PATH, isLocation } from "~/lib/kindness-app/organisers";
import { getParticipant, setParticipantLocation } from "~/lib/kindness-app/teams.server";

export const headers: Route.HeadersFunction = kindnessHeaders;
export const meta: Route.MetaFunction = () => kindnessAppMeta("Your location");

function nextPath(request: Request) {
  const next = safeKindnessNext(new URL(request.url).searchParams.get("next"));
  return next.startsWith(LOCATION_PATH) ? "/kindness/app" : next;
}

export async function loader({ request }: Route.LoaderArgs) {
  const { ctx } = await requireUser(request);
  const participant = await getParticipant(ctx).catch(() => null);
  return data({ location: participant?.location ?? null, next: nextPath(request) }, { headers: responseHeaders(ctx) });
}

export async function action({ request }: Route.ActionArgs) {
  const { ctx } = await requireUser(request);
  const location = String((await request.formData()).get("location") || "");
  if (!isLocation(location)) {
    return data({ error: "Choose Sydney, Melbourne or Virtual." }, { status: 400, headers: responseHeaders(ctx) });
  }
  try {
    await setParticipantLocation(ctx, location);
  } catch (error) {
    if (error instanceof BackendError) console.warn("Kindness location save failed", error.status);
    const message = error instanceof BackendError ? backendMessage(error.data) : null;
    return data({ error: message || "We couldn't save that. Try again." }, { headers: responseHeaders(ctx) });
  }
  throw redirect(nextPath(request), { headers: responseHeaders(ctx) });
}

export default function KindnessAppLocation() {
  const { location } = useLoaderData<typeof loader>();
  const result = useActionData<typeof action>();
  const busy = useNavigation().state !== "idle";
  return (
    <>
      <div>
        <h1 className="ka-title">Where are you joining from?</h1>
        <p className="ka-lede">
          Hacks of Kindness runs in Sydney and Melbourne, and online. Tell us where you'll be so we can plan food, space
          and judging. You can change this later.
        </p>
      </div>
      {result && "error" in result ? <Notice tone="error">{result.error}</Notice> : null}
      <section className="ka-card">
        <Form method="post" className="ka-form">
          <fieldset className="ka-choices">
            <legend>Your location</legend>
            {LOCATIONS.map(option => (
              <label key={option.value} className="ka-choice">
                <input type="radio" name="location" value={option.value} defaultChecked={location === option.value} required />
                <span>{option.label}</span>
              </label>
            ))}
          </fieldset>
          <Button value="save_location" disabled={busy}>{location ? "Save" : "Continue"}</Button>
        </Form>
      </section>
    </>
  );
}
