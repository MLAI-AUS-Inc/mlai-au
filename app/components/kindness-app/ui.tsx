import type { ReactNode } from "react";
import tokensCss from "~/styles/kindness/tokens.css?url";
import shellCss from "~/styles/kindness/shell.css?url";
import appCss from "~/styles/kindness/app.css?url";
import { youtubeEmbedUrl } from "~/lib/kindness-app/youtube";
import { isPdfLink } from "~/lib/kindness-app/resources";
import type { KindnessResource } from "~/lib/kindness-app/teams.server";

export const kindnessAppLinks = () => [tokensCss, shellCss, appCss].map(href => ({ rel: "stylesheet", href }));

/**
 * Document and data headers for every signed-in route: never cached, and every
 * refreshed session cookie from the layout, page loader or action is kept.
 */
export function kindnessHeaders({
  parentHeaders,
  loaderHeaders,
  actionHeaders,
}: {
  parentHeaders: Headers;
  loaderHeaders: Headers;
  actionHeaders?: Headers;
}) {
  const headers = new Headers({ "Cache-Control": "private, no-store" });
  for (const source of [parentHeaders, loaderHeaders, actionHeaders]) {
    const cookies = source && typeof source.getSetCookie === "function" ? source.getSetCookie() : [];
    for (const cookie of cookies) headers.append("Set-Cookie", cookie);
  }
  return headers;
}

export function kindnessAppMeta(title: string) {
  return [
    { title: `${title} · Hacks of Kindness` },
    { name: "robots", content: "noindex, nofollow" },
  ];
}

/** The page ground for the sign-in screens, which sit outside the signed-in layout. */
export function KindnessGround({ children }: { children: ReactNode }) {
  return (
    <div className="rk-page">
      <div className="ka-shell">
        <header className="ka-top">
          <a className="ka-brand" href="/kindness">Hacks of Kindness</a>
        </header>
        <main className="ka-main ka-main--narrow">{children}</main>
      </div>
    </div>
  );
}

export function Notice({ tone, children }: { tone: "error" | "ok"; children: ReactNode }) {
  return (
    <p className={`ka-notice ka-notice--${tone}`} role={tone === "error" ? "alert" : "status"}>
      {children}
    </p>
  );
}

export function Button({
  children,
  name = "intent",
  value,
  disabled,
}: {
  children: ReactNode;
  name?: string;
  value?: string;
  disabled?: boolean;
}) {
  return (
    <button type="submit" className="rk-btn rk-btn--small" name={name} value={value} disabled={disabled}>
      <span className="rk-btn__label">{children}</span>
    </button>
  );
}

export const releaseFormat = new Intl.DateTimeFormat("en-AU", {
  timeZone: "Australia/Sydney",
  weekday: "short",
  day: "numeric",
  month: "short",
  hour: "numeric",
  minute: "2-digit",
  timeZoneName: "short",
});

export function ResourceCard({ resource }: { resource: KindnessResource }) {
  const embed = youtubeEmbedUrl(resource.url);
  return (
    <article className="ka-card">
      {resource.release_at ? (
        <p className="ka-eyebrow">
          Released <time dateTime={resource.release_at}>{releaseFormat.format(new Date(resource.release_at))}</time>
        </p>
      ) : null}
      <h3>{resource.title}</h3>
      {resource.summary ? <p>{resource.summary}</p> : null}
      {embed ? (
        <div className="ka-video">
          <iframe
            src={embed}
            title={resource.title}
            loading="lazy"
            allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
        </div>
      ) : null}
      {resource.body ? <div className="ka-body">{resource.body}</div> : null}
      {resource.url && !embed ? (
        isPdfLink(resource.url) ? (
          <a className="rk-btn rk-btn--small" href={resource.url} target="_blank" rel="noopener noreferrer">
            <span className="rk-btn__label">Download brief (PDF)</span>
            <span className="rk-sr"> {resource.title}, opens in a new tab</span>
          </a>
        ) : (
          <p>
            <a className="ka-link" href={resource.url} target="_blank" rel="noopener noreferrer">
              Open {resource.title}
              <span className="rk-sr"> (opens in a new tab)</span>
            </a>
          </p>
        )
      ) : null}
    </article>
  );
}

export function PortalHero({ title, children, art }: { title: string; children: ReactNode; art: "home" | "team" | "briefs" | "submit" }) {
  return <header className={`ka-hero ka-hero--${art}`}>
    <div><p className="ka-eyebrow">Participant portal</p><h1 className="ka-title">{title}</h1><div className="ka-lede">{children}</div></div>
    <img src={`/kindness/portal/roo-${art === "team" ? "team-crew" : art}.webp`} alt={art === "team" ? "Roo collaborating with other Australian animals" : ""} width="660" height="660" />
  </header>;
}
