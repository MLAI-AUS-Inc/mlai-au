import { data, Form, Link, useActionData, useLoaderData, useNavigation } from "react-router";
import type { Route } from "./+types/kindness.app.submit";
import { PortalHero, Button, Notice, kindnessAppMeta, kindnessHeaders, releaseFormat } from "~/components/kindness-app/ui";
import { BackendError, backendMessage, requireUser, responseHeaders } from "~/lib/kindness-app/backend.server";
import { DEFAULT_SUMMARY, MAX_TITLE_LENGTH, isSubmissionOpen, normaliseVideoLink } from "~/lib/kindness-app/submissions";
import {
  createSubmission,
  getCurrentTeam,
  getSubmissionDeadline,
  getSubmissions,
  type KindnessSubmission,
} from "~/lib/kindness-app/teams.server";

export const headers: Route.HeadersFunction = kindnessHeaders;
export const meta: Route.MetaFunction = () => kindnessAppMeta("Submit");

const MAX_SUMMARY_LENGTH = 300;
const deadlineLabel = (deadline: string) => releaseFormat.format(new Date(deadline));
const closedMessage = (deadline: string) => `Submissions closed at ${deadlineLabel(deadline)}.`;

export async function loader({ request }: Route.LoaderArgs) {
  const { ctx, user } = await requireUser(request);
  const [team, submissions, deadline] = await Promise.all([
    getCurrentTeam(ctx).then(
      value => ({ value, failed: false }),
      (error: unknown) => {
        console.warn("Kindness submit: team load failed", error instanceof BackendError ? error.status : error);
        return { value: null, failed: true };
      },
    ),
    getSubmissions(ctx).catch((): KindnessSubmission[] => []),
    getSubmissionDeadline(ctx),
  ]);
  return data(
    {
      teamName: team.value?.team_name ?? null,
      hasTeam: Boolean(team.value),
      isStaff: Boolean(user.is_staff),
      failed: team.failed,
      deadline,
      open: isSubmissionOpen(deadline),
      latest: submissions[0] ?? null,
      earlierCount: Math.max(0, submissions.length - 1),
    },
    { headers: responseHeaders(ctx) },
  );
}

export async function action({ request }: Route.ActionArgs) {
  const { ctx } = await requireUser(request);
  const form = await request.formData();
  let result: { ok: string } | { error: string };
  try {
    const deadline = await getSubmissionDeadline(ctx);
    if (!isSubmissionOpen(deadline)) throw new Error(closedMessage(deadline));
    const title = String(form.get("title") || "").trim();
    if (!title) throw new Error("Give your project a name.");
    if (title.length > MAX_TITLE_LENGTH) throw new Error(`Keep the project name under ${MAX_TITLE_LENGTH} characters.`);
    const videoUrl = normaliseVideoLink(String(form.get("video_url") || ""));
    if (!videoUrl) throw new Error("Paste the full link to your video, starting with https://");
    const summary = String(form.get("summary") || "").trim().slice(0, MAX_SUMMARY_LENGTH) || DEFAULT_SUMMARY;
    await createSubmission(ctx, { title, summary, videoUrl });
    result = { ok: "Submitted. You can resubmit until the deadline: we judge your latest one." };
  } catch (error) {
    // The backend enforces the admin deadline too (403), e.g. if it moved earlier while the page was open.
    const message =
      error instanceof BackendError
        ? error.status === 403
          ? "Submissions are closed."
          : backendMessage(error.data)
        : error instanceof Error
          ? error.message
          : null;
    if (error instanceof BackendError) console.warn("Kindness submission failed", error.status);
    result = { error: message || "Submission failed. Try again." };
  }
  return data(result, { headers: responseHeaders(ctx) });
}

function submitterName(submission: KindnessSubmission) {
  return submission.submitted_by?.full_name || submission.submitted_by?.email || "a teammate";
}

export default function KindnessAppSubmit() {
  const { teamName, failed, deadline, open, latest, earlierCount, isStaff } = useLoaderData<typeof loader>();
  const result = useActionData<typeof action>();
  const busy = useNavigation().state !== "idle";

  return (
    <>
      <PortalHero art="submit" title="Submit your video"><p>
          Due <strong>{deadlineLabel(deadline)}</strong>. Anyone on your team can submit, and you can resubmit until the deadline:
          we judge your latest submission.
        </p></PortalHero>

      {result && "error" in result ? <Notice tone="error">{result.error}</Notice> : null}
      {result && "ok" in result ? <Notice tone="ok">{result.ok}</Notice> : null}

      {isStaff ? (
        <section className="ka-card ka-organiser">
          <p className="ka-eyebrow">Organisers only</p>
          <p>Need more time, or to close early? Move the deadline from the Organisers page.</p>
          <Link className="ka-link" to="/kindness/app/organisers">Change the deadline</Link>
        </section>
      ) : null}

      {latest ? (
        <section className="ka-card" aria-labelledby="latest">
          <p className="ka-eyebrow">Your latest submission</p>
          <h2 id="latest">{latest.title}</h2>
          {latest.summary && latest.summary !== DEFAULT_SUMMARY ? <p>{latest.summary}</p> : null}
          {latest.demo_url ? (
            <p>
              <a className="ka-link" href={latest.demo_url} target="_blank" rel="noopener noreferrer">
                {latest.demo_url}
              </a>
            </p>
          ) : null}
          <p className="ka-hint">
            Submitted by {submitterName(latest)},{" "}
            <time dateTime={latest.submitted_at}>{releaseFormat.format(new Date(latest.submitted_at))}</time>
            {earlierCount ? `. Replaces ${earlierCount} earlier ${earlierCount === 1 ? "submission" : "submissions"}.` : "."}
          </p>
        </section>
      ) : null}

      {failed ? (
        <section className="ka-card">
          <h2>Something went wrong</h2>
          <p>We couldn't load your team just now. Refresh the page to try again.</p>
        </section>
      ) : !open ? (
        <section className="ka-card">
          <h2>Submissions closed</h2>
          <p>{latest
              ? `${closedMessage(deadline)} Your latest submission above is the one we'll judge.`
              : closedMessage(deadline)}</p>
        </section>
      ) : !teamName ? (
        <section className="ka-card">
          <h2>Join a team first</h2>
          <p>Submissions are made by teams. Register your team or join one with its code, then come back here.</p>
          <Link className="rk-btn rk-btn--small" to="/kindness/app/team">
            <span className="rk-btn__label">Go to your team</span>
          </Link>
        </section>
      ) : (
        <section className="ka-card" aria-labelledby="submit">
          <p className="ka-eyebrow">{teamName}</p>
          <h2 id="submit">{latest ? "Resubmit" : "Submit"}</h2>
          <p>
            Upload your video to <strong>YouTube</strong> (set to Unlisted) or <strong>Google Drive</strong> (set
            sharing to "Anyone with the link"), then paste the link here.
          </p>
          <Form method="post" className="ka-form" key={latest?.id ?? "new"}>
            <label className="ka-field">
              Project name
              <input type="text" name="title" maxLength={MAX_TITLE_LENGTH} autoComplete="off" required />
            </label>
            <label className="ka-field">
              Video link
              <input type="url" name="video_url" placeholder="https://youtu.be/..." autoComplete="off" required />
            </label>
            <label className="ka-field">
              One line on what you built (optional)
              <input type="text" name="summary" maxLength={MAX_SUMMARY_LENGTH} autoComplete="off" />
            </label>
            <p className="ka-hint">Open the link in a private window first to check judges can watch it.</p>
            <Button value="submit" disabled={busy}>{latest ? "Resubmit" : "Submit"}</Button>
          </Form>
        </section>
      )}
    </>
  );
}
