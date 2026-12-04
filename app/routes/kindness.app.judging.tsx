import { data, redirect, useActionData, useLoaderData } from "react-router";
import type { Route } from "./+types/kindness.app.judging";
import { JudgingSheet, judgingIntro, scoreMessage, type ScoreResult } from "~/components/kindness-app/judging-sheet";
import { PortalHero, kindnessAppMeta, kindnessHeaders } from "~/components/kindness-app/ui";
import { BackendError, backendMessage, requireUser, responseHeaders } from "~/lib/kindness-app/backend.server";
import { parseScoreCard } from "~/lib/kindness-app/judging";
import { getJudging, saveScoreCard, type KindnessJudging } from "~/lib/kindness-app/teams.server";

export const headers: Route.HeadersFunction = kindnessHeaders;
export const meta: Route.MetaFunction = () => kindnessAppMeta("Judging");

export async function loader({ request }: Route.LoaderArgs) {
  const { ctx } = await requireUser(request);
  let judging: KindnessJudging | null = null;
  try {
    judging = await getJudging(ctx);
  } catch (error) {
    console.warn("Kindness judging load failed", error instanceof BackendError ? error.status : error);
    return data({ judging: null, failed: true }, { headers: responseHeaders(ctx) });
  }
  if (!judging) throw redirect("/kindness/app", { headers: responseHeaders(ctx) });
  return data({ judging, failed: false }, { headers: responseHeaders(ctx) });
}

export async function action({ request }: Route.ActionArgs) {
  const { ctx } = await requireUser(request);
  const form = await request.formData();
  const teamId = Number(form.get("team_id"));
  const teamName = String(form.get("team_name") || "that team");
  let result: ScoreResult;
  try {
    const judging = await getJudging(ctx);
    if (!judging) throw redirect("/kindness/app", { headers: responseHeaders(ctx) });
    const parsed = parseScoreCard(form, judging.criteria);
    if ("error" in parsed) throw new Error(parsed.error);
    await saveScoreCard(ctx, teamId, parsed.card);
    result = { ok: scoreMessage(teamName, parsed.card.recused), teamId };
  } catch (error) {
    if (error instanceof Response) throw error;
    if (error instanceof BackendError) console.warn("Kindness score save failed", error.status);
    const message =
      error instanceof BackendError ? backendMessage(error.data) : error instanceof Error ? error.message : null;
    result = { error: message || "That didn't save. Try again.", teamId };
  }
  return data(result, { headers: responseHeaders(ctx) });
}

export default function KindnessAppJudging() {
  const { judging } = useLoaderData<typeof loader>();
  const result = useActionData<typeof action>();
  if (!judging) {
    return (
      <PortalHero art="submit" title="Judging">
        <p>We couldn't load your judging sheet just now. Refresh the page to try again.</p>
      </PortalHero>
    );
  }
  return (
    <>
      <PortalHero art="submit" title="Judging">
        <p>{judgingIntro(judging)}</p>
      </PortalHero>
      <JudgingSheet judging={judging} result={result} />
    </>
  );
}
