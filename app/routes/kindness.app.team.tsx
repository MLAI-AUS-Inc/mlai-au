import { data, Form, useActionData, useLoaderData, useNavigation } from "react-router";
import type { Route } from "./+types/kindness.app.team";
import { PortalHero, Button, Notice, kindnessAppMeta, kindnessHeaders } from "~/components/kindness-app/ui";
import { BackendError, backendMessage, requireUser, responseHeaders } from "~/lib/kindness-app/backend.server";
import {
  answerJoinRequest,
  createTeam,
  disbandTeam,
  getCurrentTeam,
  getJoinRequests,
  leaveTeam,
  requestToJoin,
  transferLead,
  type KindnessJoinRequests,
} from "~/lib/kindness-app/teams.server";

export const headers: Route.HeadersFunction = kindnessHeaders;
export const meta: Route.MetaFunction = () => kindnessAppMeta("Your team");

type TeamStatus = "open" | "closed" | "failed";

const NO_REQUESTS: KindnessJoinRequests = { incoming: [], outgoing: [] };

export async function loader({ request }: Route.LoaderArgs) {
  const { ctx, user } = await requireUser(request);
  // A 404 means the `kindness` hackathon doesn't exist in the backend yet.
  const [loaded, requests] = await Promise.all([
    getCurrentTeam(ctx).then(
      team => ({ team, status: "open" as TeamStatus }),
      (error: unknown) => {
        const closed = error instanceof BackendError && error.status === 404;
        if (!closed) console.warn("Kindness team load failed", error instanceof BackendError ? error.status : error);
        return { team: null, status: (closed ? "closed" : "failed") as TeamStatus };
      },
    ),
    getJoinRequests(ctx).catch(() => NO_REQUESTS),
  ]);
  return data({ userId: user.id, hasTeam: Boolean(loaded.team), team: loaded.team, requests, status: loaded.status }, { headers: responseHeaders(ctx) });
}

const CLOSED_MESSAGE = "Team registration isn't open yet. Check back soon.";

type ActionResult = { ok: string } | { error: string };

const SUCCESS: Record<string, string> = {
  create_team: "Your team is registered. Share the team code with your teammates.",
  join_team: "Request sent. Your team leader needs to accept it.",
  accept_request: "Teammate added.",
  reject_request: "Request declined.",
  cancel_request: "Request cancelled.",
  leave_team: "You've left the team.",
  transfer_lead: "Team leader changed.",
  disband_team: "Team disbanded.",
};

export async function action({ request }: Route.ActionArgs) {
  const { ctx } = await requireUser(request);
  const form = await request.formData();
  const intent = String(form.get("intent") || "");
  let result: ActionResult;
  try {
    if (intent === "create_team") {
      const name = String(form.get("team_name") || "").trim();
      if (!name) throw new Error("Give your team a name.");
      if (name.length > 120) throw new Error("Keep the team name under 120 characters.");
      await createTeam(ctx, name);
    } else if (intent === "join_team") {
      const code = String(form.get("code") || "").trim();
      if (!code) throw new Error("Enter your team's code.");
      await requestToJoin(ctx, code);
    } else if (intent === "accept_request" || intent === "reject_request" || intent === "cancel_request") {
      const id = Number(form.get("request_id"));
      if (!Number.isInteger(id) || id <= 0) throw new Error("That request is no longer available.");
      await answerJoinRequest(ctx, id, intent.replace("_request", "") as "accept" | "reject" | "cancel");
    } else if (intent === "leave_team") {
      await leaveTeam(ctx);
    } else if (intent === "transfer_lead") {
      const memberId = Number(form.get("member_id"));
      if (!Number.isInteger(memberId) || memberId <= 0) throw new Error("Pick a teammate to make leader.");
      await transferLead(ctx, memberId);
    } else if (intent === "disband_team") {
      if (form.get("confirm") !== "yes") throw new Error("Tick the box to confirm you want to disband the team.");
      await disbandTeam(ctx);
    } else {
      throw new Error("Something went wrong. Refresh the page and try again.");
    }
    result = { ok: SUCCESS[intent] };
  } catch (error) {
    const message =
      error instanceof BackendError
        ? error.status === 404 && intent !== "accept_request" && intent !== "reject_request" && intent !== "cancel_request"
          ? CLOSED_MESSAGE
          : backendMessage(error.data)
        : error instanceof Error
          ? error.message
          : null;
    if (error instanceof BackendError) console.warn("Kindness team action failed", intent, error.status);
    result = { error: message || "That didn't work. Try again." };
  }
  return data(result, { headers: responseHeaders(ctx) });
}

export default function KindnessAppTeam() {
  const { userId, team, requests, status } = useLoaderData<typeof loader>();
  const result = useActionData<typeof action>();
  const busy = useNavigation().state !== "idle";
  const isLeader = Boolean(team && team.leader_id === userId);
  const teammates = team ? team.members.filter(member => member.id !== userId) : [];

  return (
    <>
      <PortalHero art="team" title="Your team"><p>
          Teams are 2 to 6 people. One person registers the team and shares the code; everyone else asks to join with
          it, and the team leader accepts them.
        </p></PortalHero>

      {result && "error" in result ? <Notice tone="error">{result.error}</Notice> : null}
      {result && "ok" in result ? <Notice tone="ok">{result.ok}</Notice> : null}

      {status !== "open" ? (
        <section className="ka-card">
          <h2>{status === "closed" ? "Not open yet" : "Something went wrong"}</h2>
          <p>
            {status === "closed"
              ? CLOSED_MESSAGE
              : "We couldn't load your team just now. Refresh the page to try again."}
          </p>
        </section>
      ) : team ? (
        <>
          <section className="ka-card" aria-labelledby="team-name">
            <p className="ka-eyebrow">Registered team</p>
            <h2 id="team-name">{team.team_name}</h2>
            <p>Share this code with your teammates so they can ask to join:</p>
            <p className="ka-code">{team.code}</p>
            <h3>
              Members ({team.member_count}/6)
            </h3>
            <ul className="ka-list">
              {team.members.map(member => (
                <li key={member.id}>
                  <span className="ka-person">
                    <span>
                      {member.full_name || member.email || "Teammate"}
                      {member.id === team.leader_id ? <span className="ka-badge">Leader</span> : null}
                      {member.id === userId ? <span className="ka-badge">You</span> : null}
                    </span>
                    {member.email ? <small>{member.email}</small> : null}
                  </span>
                </li>
              ))}
            </ul>
            {team.member_count < 2 ? (
              <p className="ka-hint">You need at least one more teammate. Share the code above.</p>
            ) : null}
          </section>

          {isLeader ? (
            <section className="ka-card" aria-labelledby="join-requests">
              <h2 id="join-requests">Requests to join</h2>
              {requests.incoming.length ? (
                <ul className="ka-list">
                  {requests.incoming.map(req => (
                    <li key={req.id}>
                      <span className="ka-person">
                        <span>{req.user.full_name || req.user.email}</span>
                        <small>{req.user.email}</small>
                      </span>
                      <Form method="post" className="ka-row">
                        <input type="hidden" name="request_id" value={req.id} />
                        <Button value="accept_request" disabled={busy}>Accept</Button>
                        <button type="submit" name="intent" value="reject_request" className="ka-plain-button" disabled={busy}>
                          Decline
                        </button>
                      </Form>
                    </li>
                  ))}
                </ul>
              ) : (
                <p>No requests right now. When a teammate enters your code, they'll appear here.</p>
              )}
            </section>
          ) : null}

          <section className="ka-card" aria-labelledby="team-settings">
            <h2 id="team-settings">Team settings</h2>
            {isLeader && teammates.length ? (
              <Form method="post" className="ka-form ka-form--inline">
                <label className="ka-field">
                  Make someone else the leader
                  <select name="member_id" required defaultValue="">
                    <option value="" disabled>Choose a teammate</option>
                    {teammates.map(member => (
                      <option key={member.id} value={member.id}>
                        {member.full_name || member.email || "Teammate"}
                      </option>
                    ))}
                  </select>
                </label>
                <Button value="transfer_lead" disabled={busy}>Change leader</Button>
              </Form>
            ) : null}
            {isLeader && teammates.length ? (
              <p className="ka-hint">To leave the team, make someone else the leader first.</p>
            ) : (
              <Form method="post">
                <button type="submit" name="intent" value="leave_team" className="ka-plain-button" disabled={busy}>
                  Leave this team
                </button>
              </Form>
            )}
            {isLeader ? (
              <Form method="post" className="ka-form ka-danger">
                <label className="ka-row">
                  <input type="checkbox" name="confirm" value="yes" required /> Yes, disband the team for everyone
                </label>
                <Button value="disband_team" disabled={busy}>Disband team</Button>
              </Form>
            ) : null}
          </section>
        </>
      ) : (
        <>
          {requests.outgoing.length ? (
            <section className="ka-card" aria-labelledby="pending">
              <h2 id="pending">Waiting for approval</h2>
              <ul className="ka-list">
                {requests.outgoing.map(req => (
                  <li key={req.id}>
                    <span>You asked to join <strong>{req.team_name}</strong>.</span>
                    <Form method="post">
                      <input type="hidden" name="request_id" value={req.id} />
                      <button type="submit" name="intent" value="cancel_request" className="ka-plain-button" disabled={busy}>
                        Cancel request
                      </button>
                    </Form>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          <section className="ka-card" aria-labelledby="join">
            <h2 id="join">Join your team</h2>
            <p>Someone already registered your team? Ask them for the team code.</p>
            <Form method="post" className="ka-form ka-form--inline">
              <label className="ka-field">
                Team code
                <input type="text" name="code" placeholder="e.g. KQMWRT" autoComplete="off" autoCapitalize="characters" spellCheck={false} required />
              </label>
              <Button value="join_team" disabled={busy}>Ask to join</Button>
            </Form>
          </section>

          <section className="ka-card" aria-labelledby="create">
            <h2 id="create">Register a new team</h2>
            <p>You'll be the team leader. You'll get a code to share with your teammates.</p>
            <Form method="post" className="ka-form ka-form--inline">
              <label className="ka-field">
                Team name
                <input type="text" name="team_name" maxLength={120} autoComplete="off" required />
              </label>
              <Button value="create_team" disabled={busy}>Register team</Button>
            </Form>
          </section>
        </>
      )}
    </>
  );
}
