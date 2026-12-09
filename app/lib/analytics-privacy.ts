import { ARTICLE_REGISTRY, isArticleIndexable, resolveArticleRouteSlug } from "../articles/registry";
import { campaignFields, marketingChoice, type Campaign } from "./marketing-journeys";
/**
 * Analytics are allowed only on canonical marketing hosts in reviewed public,
 * query-free documents. New routes/hosts default to no SDKs. Private documents
 * never initialize these integrations. Ordinary navigation from a tracked
 * document must replace that document before displaying protected UI.
 * No vendor-specific "stop" API is assumed to erase an initialized recorder.
 *
 * Limits: this is a boundary around this site's global marketing integrations,
 * not a sandbox for third-party code. Do not put credentials/private drafts in
 * public DOM or public link text. Router blockers do not intercept loader
 * revalidation/fetcher redirects. Reviewed public loaders may therefore redirect
 * only to public canonical routes, never auth/private/capability destinations.
 * Re-review that invariant when adding loaders or mutations to this allowlist.
 * An unexpected redirect withholds protected Outlet rendering and reloads, but
 * cannot guarantee that an already loaded SDK did not observe the changed URL.
 * Arbitrary third-party location/history mutation is likewise outside this
 * boundary. No SDK stop/teardown guarantee is implied by the fallback.
 */
const MARKETING_HOSTS = new Set(["mlai.au", "www.mlai.au"]);
const PUBLIC_PAGES = new Set([
  "/", "/kindness", "/sponsors", "/mlai-studio", "/press-kit", "/volunteers", "/events",
  "/community", "/how-to-pitch-your-idea", "/privacy", "/terms", "/resources",
  "/displaylink", "/roo", "/hackathons", "/healthhack", "/medhack",
  "/vibe-raising", "/founder-tools/start", "/articles",
]);
const PUBLIC_ARTICLES = new Set(Object.values(ARTICLE_REGISTRY).filter(isArticleIndexable)
  .map(article => "/articles/" + resolveArticleRouteSlug(article.slug)));
const REFERRING_ORIGINS = new Set([
  "https://www.google.com", "https://www.google.com.au", "https://www.bing.com", "https://duckduckgo.com",
  "https://www.linkedin.com", "https://lnkd.in", "https://mlaiaus.substack.com", "https://luma.com",
]);
const PUBLIC_SECTIONS = new Set(["#hello", "#events", "#founder-tools", "#people", "#mlai-studio", "#articles", "#about", "#upcoming-events"]);
const PRIVATE_SEGMENTS = /(?:^|\/)(?:preview|drafts?|verify|callbacks?|checkout|topup|redeem|password-reset)(?:\/|$)/i;

/** Queries are never sent to SDKs, including campaigns: their values can contain capabilities. */
export function isAnalyticsPublicLocation(location: { pathname: string; search?: string; hash?: string }): boolean {
  if (location.search || (location.hash && !(location.pathname === "/" && PUBLIC_SECTIONS.has(location.hash)))) return false;
  let path: string;
  try { path = decodeURIComponent(location.pathname).replace(/\/$/, "") || "/"; }
  catch { return false; }
  if (path.includes("\\") || PRIVATE_SEGMENTS.test(path)) return false;
  if (location.pathname.includes("%")) return false;
  return PUBLIC_PAGES.has(path) || PUBLIC_ARTICLES.has(path);
}

/** Only a reviewed origin can be attached to a visit. Unknown or private referrers disable SDK startup. */
export function marketingReferrer(href: string, referrer: string): string | undefined {
  if (!referrer) return "";
  try {
    const previous = new URL(referrer);
    if (previous.search || previous.hash || previous.username || previous.password) return;
    if (previous.origin === new URL(href).origin && isAnalyticsPublicLocation(previous)) return previous.origin;
    if (previous.href === previous.origin + "/" && REFERRING_ORIGINS.has(previous.origin)) return previous.origin;
  } catch { /* malformed referrer */ }
}

export function canStartMarketingAnalytics(href: string, referrer = ""): boolean {
  try {
    const url = new URL(href);
    return url.protocol === "https:" && MARKETING_HOSTS.has(url.hostname) && !url.port &&
      !url.username && !url.password && isAnalyticsPublicLocation(url) && marketingReferrer(href, referrer) !== undefined;
  } catch { return false; }
}

/** Defence for unexpected redirects: withhold protected DOM, without claiming SDK teardown. */
export function analyticsDocumentNeedsReplacement(active: boolean, location: { pathname: string; search?: string; hash?: string }): boolean {
  return active && !isAnalyticsPublicLocation(location);
}

/** Manual events never include query/hash values or unreviewed document titles/paths. */
export function publicPageView(href: string, title: string) {
  try {
    const url = new URL(href);
    if (!canStartMarketingAnalytics(href)) return null;
    return { page_path: url.pathname, page_location: `${url.origin}${url.pathname}`, page_title: title };
  } catch { return null; }
}

/** Force a new document even when an unknown capability fragment is on this same public path. */
export function analyticsDocumentDestination(currentHref: string, targetHref: string): string {
  const current = new URL(currentHref), target = new URL(targetHref, current);
  if (current.origin === target.origin && current.pathname === target.pathname && current.search === target.search && target.hash && !isAnalyticsPublicLocation(target)) {
    target.searchParams.set("__mlai_private_document", "1");
  }
  return target.href;
}

/** Return an internal link's document destination before React's delegated click handlers run. */
export function analyticsLinkDestination(event: Pick<MouseEvent, "button" | "ctrlKey" | "metaKey" | "shiftKey" | "altKey" | "defaultPrevented">, anchor: { href: string; target?: string; download?: string | null }, currentHref: string): string | null {
  if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || (anchor.target && anchor.target !== "_self") || anchor.download != null) return null;
  try {
    const current = new URL(currentHref), target = new URL(anchor.href, current);
    if (target.origin !== current.origin || !["http:", "https:"].includes(target.protocol)) return null;
    // Known public section scrolls contain no secrets and need no new document.
    if (current.pathname === target.pathname && current.search === target.search && target.hash && isAnalyticsPublicLocation(target)) return null;
    return analyticsDocumentDestination(current.href, target.href);
  } catch { return null; }
}

/** Install before SDK insertion; cleanup removes our listeners, not a running SDK. */
export function installAnalyticsNavigationBoundary(target: Window) {
  const documentHref = target.location.href;
  const onClick = (event: MouseEvent) => {
    const element = event.target as Element | null;
    const anchor = element?.closest?.("a[href]") as HTMLAnchorElement | null;
    if (!anchor) return;
    const destination = analyticsLinkDestination(event, { href: anchor.href, target: anchor.target, download: anchor.getAttribute("download") }, target.location.href);
    if (!destination) return;
    event.preventDefault();
    // Cancel the router/browser default, but let React click/capture handlers
    // record their bounded public attribution before replacing this document.
    // A task (rather than a microtask) runs after the complete event dispatch.
    setTimeout(() => target.location.assign(destination), 0);
  };
  const onPop = (event: PopStateEvent | HashChangeEvent) => {
    const current = new URL(target.location.href), original = new URL(documentHref);
    if (current.pathname === original.pathname && current.search === original.search && current.hash && isAnalyticsPublicLocation(current)) return;
    event.stopImmediatePropagation();
    target.location.reload();
  };
  target.addEventListener("click", onClick, true);
  target.addEventListener("popstate", onPop, true);
  target.addEventListener("hashchange", onPop, true);
  return () => {
    target.removeEventListener("click", onClick, true);
    target.removeEventListener("popstate", onPop, true);
    target.removeEventListener("hashchange", onPop, true);
  };
}

type MarketingWindow = Window & { dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void };

/** Client-only startup: SSR cannot know URL fragments, so it emits no SDK or noscript pixel. */
export function installMarketingAnalytics(target: Window, doc: Document, ids: { ga: string; clarity: string; pixel: string; ahrefs: string }, campaign?: Campaign): boolean {
  if (marketingChoice(target) !== "granted" || !canStartMarketingAnalytics(target.location.href, doc.referrer)) return false;
  if (doc.querySelector('meta[name="robots"]')?.getAttribute("content")?.toLowerCase().includes("noindex")) return false;
  if (doc.getElementById("mlai-marketing-analytics")) return true;
  const append = (id: string, src?: string, content?: string) => {
    const script = doc.createElement("script");
    script.id = id;
    if (src) { script.src = src; script.async = true; }
    if (content) script.textContent = content;
    doc.head.appendChild(script);
    return script;
  };
  const win = target as MarketingWindow;
  const dataLayer = win.dataLayer || [];
  win.dataLayer = dataLayer;
  win.gtag = function () { dataLayer.push(arguments); };
  win.gtag("js", new Date());
  win.gtag("config", ids.ga, { send_page_view: false, page_referrer: marketingReferrer(target.location.href, doc.referrer), ...campaignFields(campaign) });
  const ahrefs = append("mlai-marketing-analytics", "https://analytics.ahrefs.com/analytics.js");
  ahrefs.setAttribute("data-key", ids.ahrefs);
  append("google-analytics", `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ids.ga)}`);
  append("microsoft-clarity", undefined, `(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script",${JSON.stringify(ids.clarity)});`);
  append("meta-pixel", undefined, `!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init',${JSON.stringify(ids.pixel)});fbq('track','PageView');`);
  return true;
}

const intentNames = new Set(["studio_booking_click", "event_registration_click", "newsletter_subscribe_click", "volunteer_application_click", "member_app_click"]);

export function installMarketingIntents(target: Window) {
  const onClick = (event: MouseEvent) => {
    const link = (event.target as Element | null)?.closest?.("a[data-marketing-intent]");
    const name = link?.getAttribute("data-marketing-intent") ?? "";
    if (intentNames.has(name) && marketingChoice(target) === "granted" &&
        canStartMarketingAnalytics(target.location.href, target.document.referrer)) {
      (target as MarketingWindow).gtag?.("event", name);
    }
  };
  target.addEventListener("click", onClick, true);
  return () => target.removeEventListener("click", onClick, true);
}
