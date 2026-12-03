import { callBackend, requireUser, responseHeaders } from "./backend.server";
import { getCurrentTeam } from "./teams.server";
import type { BuilderCredits } from "./credits";

/** Never substitute a pending request, Luma registration or staff role for membership. */
export async function loadBuilderCredits(request: Request) {
  const { ctx } = await requireUser(request);
  const team = await getCurrentTeam(ctx);
  if (!team) return { ctx, credits: null, state: "team_required" as const };
  const credits = await callBackend<BuilderCredits>(ctx, "/api/v1/hackathons/kindness/app/credits/");
  return { ctx, credits, state: "ready" as const };
}
export { responseHeaders };
