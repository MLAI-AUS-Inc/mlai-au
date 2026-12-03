import { redirect } from "react-router";
import { requireUser, responseHeaders } from "./backend.server";

/** Signed-in staff, or a redirect to the participant home for anyone else. */
export async function requireStaff(request: Request) {
  const session = await requireUser(request);
  if (!session.user.is_staff) throw redirect("/kindness/app", { headers: responseHeaders(session.ctx) });
  return session;
}
