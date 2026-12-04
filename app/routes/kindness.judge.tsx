// A judge's private link: score without signing in. The link's secret is the only
// credential, so it is sent to the API in a header (never a URL) and pages are never cached.
import { data, useActionData, useLoaderData } from "react-router";
import type { Route } from "./+types/kindness.judge";
import { JudgingSheet, judgingIntro, scoreMessage, type ScoreResult } from "~/components/kindness-app/judging-sheet";
import { kindnessAppLinks, kindnessAppMeta } from "~/components/kindness-app/ui";
import { BackendError, PRIVATE_HEADERS, backendMessage, createBackendContext } from "~/lib/kindness-app/backend.server";
import { isJudgeLinkToken, parseScoreCard } from "~/lib/kindness-app/judging";
import { getJudgingByLink, saveScoreCardByLink, type KindnessJudging } from "~/lib/kindness-app/teams.server";

export const links: Route.LinksFunction = kindnessAppLinks;
export const meta: Route.MetaFunction = () => kindnessAppMeta("Judging");

/** Never cached, never indexed, and no Referer leaks the link to Zoom or anywhere else. */
const LINK_HEADERS = { ...PRIVATE_HEADERS, "Referrer-Policy": "no-referrer", "X-Robots-Tag": "noindex, nofollow" };
export const headers: Route.HeadersFunction = () => LINK_HEADERS;

/** A context with no session: this page never sends or sets sign-in cookies. */
function linkContext(request: Request) {
  return { ...createBackendContext(request), cookie: "" };
}

type LoadState = { state: "ok"; judging: KindnessJudging } | { state: "invalid" } | { state: "failed" };

export async function loader({ request, params }: Route.LoaderArgs) {
  const token = params.token;
  let view: LoadState;
  if (!isJudgeLinkToken(token)) {
    view = { state: "invalid" };
  } else {
    try {
      const judging = await getJudgingByLink(linkContext(request), token);
      view = judging ? { state: "ok", judging } : { state: "invalid" };
    } catch (error) {
      console.warn("Kindness judge link load failed", error instanceof BackendError ? error.status : error);
      view = { state: "failed" };
    }
  }
  return data(view, { status: view.state === "invalid" ? 404 : 200, headers: LINK_HEADERS });
}

export async function action({ request, params }: Route.ActionArgs) {
  const token = params.token;
  const form = await request.formData();
  const teamId = Number(form.get("team_id"));
  const teamName = String(form.get("team_name") || "that team");
  let result: ScoreResult;
  try {
    if (!isJudgeLinkToken(token)) throw new Error("This judging link isn't valid. Ask an organiser for a new one.");
    const ctx = linkContext(request);
    const judging = await getJudgingByLink(ctx, token);
    if (!judging) throw new Error("This judging link has stopped working. Ask an organiser for a new one.");
    const parsed = parseScoreCard(form, judging.criteria);
    if ("error" in parsed) throw new Error(parsed.error);
    await saveScoreCardByLink(ctx, token, teamId, parsed.card);
    result = { ok: scoreMessage(teamName, parsed.card.recused), teamId };
  } catch (error) {
    if (error instanceof BackendError) console.warn("Kindness judge link save failed", error.status);
    const message =
      error instanceof BackendError ? backendMessage(error.data) : error instanceof Error ? error.message : null;
    result = { error: message || "That didn't save. Try again.", teamId };
  }
  return data(result, { headers: LINK_HEADERS });
}

function Ground({ children }: { children: React.ReactNode }) {
  return (
    <div className="rk-page ka-quest">
      <div className="ka-shell">
        <header className="ka-top">
          <a className="ka-brand" href="/kindness" rel="noreferrer">
            Hacks of Kindness
          </a>
        </header>
        <main className="ka-main" id="main">
          {children}
        </main>
      </div>
    </div>
  );
}

export default function KindnessJudgeLink() {
  const view = useLoaderData<typeof loader>();
  const result = useActionData<typeof action>();
  if (view.state !== "ok") {
    return (
      <Ground>
        <h1 className="ka-title">Judging</h1>
        <div className="ka-card" role="alert">
          <p>
            {view.state === "invalid"
              ? "This judging link isn't working. It may have been replaced. Ask an organiser for your current link."
              : "We couldn't load your judging sheet just now. Refresh the page to try again."}
          </p>
        </div>
      </Ground>
    );
  }
  const { judging } = view;
  return (
    <Ground>
      <div>
        <p className="ka-eyebrow">Private judging link{judging.judge ? ` · ${judging.judge.name}` : ""}</p>
        <h1 className="ka-title">Judging</h1>
        <p className="ka-lede">{judgingIntro(judging)}</p>
        <p className="ka-hint">This link is just for you. Please don't share it: anyone with it can change your scores.</p>
      </div>
      <JudgingSheet judging={judging} result={result} />
    </Ground>
  );
}
