import { data, Form, useActionData, useLoaderData, useNavigation } from "react-router";
import type { Route } from "./+types/kindness.app.briefs";
import { PortalHero, Button, Notice, kindnessAppMeta, kindnessHeaders, releaseFormat } from "~/components/kindness-app/ui";
import { BackendError, backendMessage, requireUser, responseHeaders } from "~/lib/kindness-app/backend.server";
import { getCurrentTeam, getResources, releaseResources, type KindnessResource } from "~/lib/kindness-app/teams.server";
import { releasedChallenges } from "~/lib/kindness-app/challenges.server";
import { isReleased } from "~/lib/kindness-app/resources";

export const headers: Route.HeadersFunction = kindnessHeaders;
export const meta: Route.MetaFunction = () => kindnessAppMeta("Briefs");

export async function loader({ request }: Route.LoaderArgs) {
  const { ctx, user } = await requireUser(request);
  let failed = false;
  const [team, resources] = await Promise.all([getCurrentTeam(ctx).catch(() => null), getResources(ctx).catch((): KindnessResource[] => {
    failed = true;
    return [];
  })]);
  const now = Date.now();
  const briefs = releasedChallenges(resources, now);
  // Only staff ever receive sealed items from the backend.
  const sealed = user.is_staff
    ? resources
        .filter(item => !isReleased(item, now))
        .map(item => ({ id: item.id, title: item.title, category: item.category || "", release_at: item.release_at! }))
    : [];
  return data({ hasTeam: Boolean(team), briefs, sealed, isStaff: Boolean(user.is_staff), failed }, { headers: responseHeaders(ctx) });
}

export async function action({ request }: Route.ActionArgs) {
  const { ctx, user } = await requireUser(request);
  const form = await request.formData();
  const intent = String(form.get("intent") || "");
  let result: { ok: string } | { error: string };
  if (!user.is_staff) {
    result = { error: "Only organisers can release briefs." };
  } else {
    try {
      if (intent === "release_all") {
        if (form.get("confirm") !== "yes") throw new Error("Tick the box to confirm releasing everything now.");
        const { released } = await releaseResources(ctx, { all: true });
        result = { ok: `Released ${released} item${released === 1 ? "" : "s"}. Participants can see them now.` };
      } else if (intent === "release_one") {
        const id = Number(form.get("id"));
        if (!Number.isInteger(id) || id <= 0) throw new Error("That item is no longer available.");
        const { released } = await releaseResources(ctx, { ids: [id] });
        result = { ok: released ? "Released. Participants can see it now." : "That item was already released." };
      } else {
        throw new Error("Something went wrong. Refresh the page and try again.");
      }
    } catch (error) {
      const message =
        error instanceof BackendError ? backendMessage(error.data) : error instanceof Error ? error.message : null;
      result = { error: message || "Release failed. Try again." };
    }
  }
  return data(result, { headers: responseHeaders(ctx) });
}

function OrganiserPanel({ sealed }: { sealed: { id: number; title: string; category: string; release_at: string }[] }) {
  const busy = useNavigation().state !== "idle";
  return (
    <section className="ka-card ka-organiser" aria-labelledby="organiser">
      <p className="ka-eyebrow">Organisers only</p>
      <h2 id="organiser">Release briefs</h2>
      {sealed.length ? (
        <>
          <p>
            These are sealed. Each opens on its own at the time shown, or release it now. Participants see an item the
            moment it's released.
          </p>
          <ul className="ka-list">
            {sealed.map(item => (
              <li key={item.id}>
                <span className="ka-person">
                  <span>{item.title}</span>
                  <small>
                    {item.category ? `${item.category} · ` : ""}opens{" "}
                    <time dateTime={item.release_at}>{releaseFormat.format(new Date(item.release_at))}</time>
                  </small>
                </span>
                <Form method="post">
                  <input type="hidden" name="id" value={item.id} />
                  <Button value="release_one" disabled={busy}>Release now</Button>
                </Form>
              </li>
            ))}
          </ul>
          <Form method="post" className="ka-form ka-danger">
            <label className="ka-row">
              <input type="checkbox" name="confirm" value="yes" required /> Yes, release all {sealed.length} now
            </label>
            <Button value="release_all" disabled={busy}>Release all now</Button>
          </Form>
        </>
      ) : (
        <p>Nothing is sealed. Everything below is visible to participants.</p>
      )}
    </section>
  );
}

export default function KindnessAppBriefs() {
  const { briefs, sealed, isStaff, failed } = useLoaderData<typeof loader>();
  const result = useActionData<typeof action>();
  return (
    <>
      <PortalHero art="briefs" title="The briefs"><p>
          Each brief comes from a for-purpose business with a real problem. New briefs and videos appear here as soon as
          they're released.
        </p></PortalHero>
      {result && "error" in result ? <Notice tone="error">{result.error}</Notice> : null}
      {result && "ok" in result ? <Notice tone="ok">{result.ok}</Notice> : null}
      {isStaff ? <OrganiserPanel sealed={sealed} /> : null}
      {failed ? (
        <div className="ka-card">
          <p>We couldn't load the briefs just now. Refresh the page to try again.</p>
        </div>
      ) : briefs.length ? (
        <div className="ka-section">
          {briefs.map((item, index) => <article className="ka-card ka-challenge" key={item.id}>
            <header className="ka-challenge-head">
              <div className="ka-challenge-logo">{item.logo ? <img src={`/kindness/portal/${item.logo}.webp`} alt={item.logoLabel} width="228" height="102" /> : null}</div>
              <div><p className="ka-eyebrow">Challenge {String(index + 1).padStart(2, "0")}</p><h2>{item.title}</h2><p>{item.summary}</p></div>
              {item.art ? <img className="ka-challenge-art" src={`/kindness/portal/${item.art}.webp`} alt="" width="56" height="56" /> : null}
            </header>
            {item.notes.map((note, i) => <p className="ka-body" key={i}>{note}</p>)}
            <div className="ka-resource-grid">{item.links.map(link => <section className="ka-resource" key={link.href}>
              <h3>{link.kind === "video" ? "Watch the video" : link.kind === "brief" ? "Read the brief" : "Challenge resource"}</h3>
              {link.embedUrl ? <div className="ka-video"><iframe src={link.embedUrl} title={`${item.title} video`} loading="lazy" referrerPolicy="strict-origin-when-cross-origin" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen /></div> : null}
              <a className="ka-link" href={link.href} target="_blank" rel="noreferrer noopener">{link.label}<span className="rk-sr"> for {item.title} (opens in a new tab)</span></a>
            </section>)}</div>
            {!item.links.length ? <p>Links will appear when the organiser adds them.</p> : null}
          </article>)}
        </div>
      ) : (
        <div className="ka-card">
          <h2>Not released yet</h2>
          <p>Challenges are revealed at the end of team formation on Friday night. Refresh this page then.</p>
        </div>
      )}
    </>
  );
}
