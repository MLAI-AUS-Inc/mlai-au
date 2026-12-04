import { data, Form, useActionData, useLoaderData, useNavigation } from "react-router";
import type { Route } from "./+types/kindness.app.updates";
import { Button, Notice, kindnessAppMeta, kindnessHeaders, releaseFormat } from "~/components/kindness-app/ui";
import { BackendError, backendMessage, requireUser, responseHeaders } from "~/lib/kindness-app/backend.server";
import { linkParts } from "~/lib/kindness-app/linkify";
import {
  deleteAnnouncement,
  editAnnouncement,
  getAnnouncements,
  getCurrentTeam,
  postAnnouncement,
  type KindnessAnnouncement,
} from "~/lib/kindness-app/teams.server";

export const headers: Route.HeadersFunction = kindnessHeaders;
export const meta: Route.MetaFunction = () => kindnessAppMeta("Updates");

export async function loader({ request }: Route.LoaderArgs) {
  const { ctx, user } = await requireUser(request);
  const [team, announcements] = await Promise.all([
    getCurrentTeam(ctx).catch(() => null),
    getAnnouncements(ctx).then(
      (rows): KindnessAnnouncement[] | null => rows,
      (error: unknown) => {
        console.warn("Kindness updates load failed", error instanceof BackendError ? error.status : error);
        return null;
      },
    ),
  ]);
  return data(
    { announcements, isStaff: Boolean(user.is_staff), hasTeam: Boolean(team) },
    { headers: responseHeaders(ctx) },
  );
}

export async function action({ request }: Route.ActionArgs) {
  const { ctx, user } = await requireUser(request);
  if (!user.is_staff) return data({ error: "Only organisers can post updates." }, { status: 403, headers: responseHeaders(ctx) });
  const form = await request.formData();
  const intent = String(form.get("intent") || "");
  const title = String(form.get("title") || "").trim();
  const body = String(form.get("body") || "").trim();
  const id = Number(form.get("id"));
  let result: { ok: string } | { error: string };
  try {
    if (intent === "post" || intent === "edit") {
      if (!title || !body) throw new Error("Give the update a title and a message.");
      if (intent === "post") await postAnnouncement(ctx, title, body);
      else await editAnnouncement(ctx, id, title, body);
      result = { ok: intent === "post" ? "Posted. Everyone signed in can see it now." : "Update saved." };
    } else if (intent === "delete") {
      if (form.get("confirm") !== "yes") throw new Error("Tick the box to delete that update.");
      await deleteAnnouncement(ctx, id);
      result = { ok: "Deleted." };
    } else {
      throw new Error("Unknown action.");
    }
  } catch (error) {
    if (error instanceof BackendError) console.warn("Kindness update action failed", intent, error.status);
    const message =
      error instanceof BackendError ? backendMessage(error.data) : error instanceof Error ? error.message : null;
    result = { error: message || "That didn't work. Try again." };
  }
  return data(result, { headers: responseHeaders(ctx) });
}

export function MessageBody({ text }: { text: string }) {
  return (
    <div className="ka-message">
      {linkParts(text).map((part, index) =>
        part.href ? (
          <a key={index} className="ka-link" href={part.href} target="_blank" rel="noopener noreferrer">
            {part.text}
          </a>
        ) : (
          <span key={index}>{part.text}</span>
        ),
      )}
    </div>
  );
}

function Composer() {
  const busy = useNavigation().state !== "idle";
  const result = useActionData<typeof action>();
  return (
    <section className="ka-card ka-organiser" aria-labelledby="compose">
      <p className="ka-eyebrow">Organisers only</p>
      <h2 id="compose">Post an update</h2>
      <Form method="post" className="ka-form" key={result && "ok" in result ? result.ok + Date.now() : "compose"}>
        <label className="ka-field">
          Title
          <input type="text" name="title" maxLength={255} autoComplete="off" required />
        </label>
        <label className="ka-field">
          Message
          <textarea name="body" rows={4} maxLength={10000} required />
        </label>
        <p className="ka-hint">Everyone signed in to the portal sees it straight away. Links starting with https:// become clickable.</p>
        <Button value="post" disabled={busy}>Post update</Button>
      </Form>
    </section>
  );
}

function StaffControls({ item }: { item: KindnessAnnouncement }) {
  const busy = useNavigation().state !== "idle";
  return (
    <details className="ka-edit">
      <summary>Edit or delete</summary>
      <Form method="post" className="ka-form">
        <input type="hidden" name="id" value={item.id} />
        <label className="ka-field">
          Title
          <input type="text" name="title" defaultValue={item.title} maxLength={255} required />
        </label>
        <label className="ka-field">
          Message
          <textarea name="body" rows={4} defaultValue={item.body} maxLength={10000} required />
        </label>
        <Button value="edit" disabled={busy}>Save changes</Button>
      </Form>
      <Form method="post" className="ka-inline-form ka-danger">
        <input type="hidden" name="id" value={item.id} />
        <label className="ka-row">
          <input type="checkbox" name="confirm" value="yes" required /> Delete this update
        </label>
        <Button value="delete" disabled={busy}>Delete</Button>
      </Form>
    </details>
  );
}

export default function KindnessAppUpdates() {
  const { announcements, isStaff } = useLoaderData<typeof loader>();
  const result = useActionData<typeof action>();
  return (
    <>
      <div>
        <h1 className="ka-title">Updates</h1>
        <p className="ka-lede">News from the organisers over the weekend, newest first. Check back here for changes.</p>
      </div>
      {result && "error" in result ? <Notice tone="error">{result.error}</Notice> : null}
      {result && "ok" in result ? <Notice tone="ok">{result.ok}</Notice> : null}
      {isStaff ? <Composer /> : null}
      {announcements === null ? (
        <section className="ka-card">
          <p>We couldn't load the updates just now. Refresh the page to try again.</p>
        </section>
      ) : announcements.length ? (
        <div className="ka-section">
          {announcements.map(item => (
            <article key={item.id} className="ka-card ka-update">
              <p className="ka-eyebrow">
                <time dateTime={item.datetime}>{releaseFormat.format(new Date(item.datetime))}</time> · {item.author.name}
              </p>
              <h2>{item.title}</h2>
              <MessageBody text={item.body} />
              {isStaff ? <StaffControls item={item} /> : null}
            </article>
          ))}
        </div>
      ) : (
        <section className="ka-card">
          <h2>No updates yet</h2>
          <p>Organisers will post news here during the weekend.</p>
        </section>
      )}
    </>
  );
}
