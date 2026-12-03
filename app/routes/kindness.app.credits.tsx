import { useState } from "react";
import { data, Link, useLoaderData } from "react-router";
import type { Route } from "./+types/kindness.app.credits";
import { kindnessAppMeta, kindnessHeaders } from "~/components/kindness-app/ui";
import { loadBuilderCredits, responseHeaders } from "~/lib/kindness-app/credits.server";
import { BackendError, PRIVATE_HEADERS } from "~/lib/kindness-app/backend.server";

export const meta: Route.MetaFunction = () => kindnessAppMeta("Builder credits");
export const headers: Route.HeadersFunction = kindnessHeaders;
export async function loader({ request }: Route.LoaderArgs) {
  try {
    const { ctx, credits, state } = await loadBuilderCredits(request);
    return data({ credits, state, hasTeam: state === "ready" }, { status: state === "team_required" ? 403 : 200, headers: responseHeaders(ctx) });
  } catch (error) {
    if (error instanceof Response) throw error;
    const forbidden = error instanceof BackendError && error.status === 403;
    return data({ credits: null, hasTeam: false, state: forbidden ? "team_required" : "unavailable" }, {
      status: forbidden ? 403 : 503, headers: PRIVATE_HEADERS,
    });
  }
}

export function CopyCode({ code, label }: { code: string; label: string }) {
  const [message, setMessage] = useState("");
  return <div className="ka-copy">
    <code>{code}</code>
    <button type="button" className="ka-copy-button" aria-label={`Copy ${label} code`} onClick={async () => {
      try { await navigator.clipboard.writeText(code); setMessage("Code copied."); }
      catch { setMessage("Copy failed. Select the code and copy it manually."); }
    }}>Copy code</button>
    <span role="status" aria-live="polite">{message}</span>
  </div>;
}

export default function KindnessCredits() {
  const { credits, state } = useLoaderData<typeof loader>();
  if (!credits) return <section className="ka-card">
    <h1 className="ka-section-title">{state === "team_required" ? "Join your team to unlock Credits" : "Credits are not available yet"}</h1>
    <p>{state === "team_required"
      ? "Create your team successfully, or have your join request approved by the team leader. A pending request does not unlock Credits."
      : "We couldn’t load the partner offers. Try again later or ask an organiser."}</p>
    <Link className="ka-link" to="/kindness/app/team">Go to your team</Link>
  </section>;
  return <div className="ka-credits" data-private="true" data-ph-no-capture>
    <header><h1 className="ka-title">{credits.title}</h1><p>{credits.intro}</p></header>
    <section className="ka-card"><h2>Before you arrive</h2><ul>{credits.before_arrival.map((text, i) => <li key={i}>{text}</li>)}</ul></section>
    {credits.offers.map(offer => <article className="ka-card ka-offer" key={offer.id}>
      <header><img src={`/kindness/portal/${offer.id}.${offer.id === "exa" ? "svg" : "png"}`} alt={offer.id === "autohand" ? "AutoHand" : offer.id === "exa" ? "Exa" : "Prune"} width="180" height="90" /><h2>{offer.title}</h2></header>
      <p>{offer.description}</p>
      <ol>{offer.steps.map((step, i) => <li key={i}>
        <p>{step.text}</p>
        {step.links.map((link, j) => <p key={j}><a className="ka-link" href={link.url} target="_blank" rel="noreferrer noopener">{link.label}<span className="rk-sr"> (opens in a new tab)</span></a></p>)}
        {step.code ? <CopyCode code={step.code} label={offer.id} /> : null}
        {step.example ? <pre><code>{step.example}</code></pre> : null}
      </li>)}</ol>
      {offer.callouts.map((text, i) => <p className="ka-credit-callout" key={i}>{text}</p>)}
      {offer.help.map((text, i) => <p key={i}>{text}</p>)}
    </article>)}
    <footer>{credits.footer.map((text, i) => <p key={i}>{text}</p>)}</footer>
  </div>;
}
