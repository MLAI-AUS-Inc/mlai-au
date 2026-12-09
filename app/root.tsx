import { MarketingDocument } from "~/lib/marketing-document";
import { type StudioOutcome, campaignFor, consumeStudioOutcome, marketingChoice, openCleanLanding, privacySignal, receiptMessages, saveMarketingChoice, studioForm, takeJourney } from "~/lib/marketing-journeys";
import {
  isRouteErrorResponse,
  Links,
  Outlet,
  Scripts,
  ScrollRestoration,
  useLocation,
  useRevalidator,
  useBlocker,
} from "react-router";
import { useEffect, useRef, useState, type ReactNode } from "react";
import Footer from "~/components/footer";

import type { Route } from "./+types/root";
import "./app.css";
import { trackPublicDocument } from "./services/website-analytics";
import SectionMarkers from "./components/SectionMarkers";
import Sidebar from "./components/sidebar";
import { DocumentMeta } from "~/lib/document-metadata";
import {
  analyticsDocumentDestination,
  analyticsDocumentNeedsReplacement,
  canStartMarketingAnalytics,
  installAnalyticsNavigationBoundary,
  installMarketingAnalytics,
  installMarketingIntents,
  isAnalyticsPublicLocation,
  publicPageView,
} from "~/lib/analytics-privacy";

// Stable reviewed integration identity; CI binds it to the exact tested commit.
const MLAI_ARTICLES_ARTIFACT_DIGEST = "92f0f9158c4777eecafc06d068bf5764dbcaa8df5852ed78f9054a8e083f7ef9";

const GA_MEASUREMENT_ID = "G-1645KKLT8B";
const CLARITY_TAG_ID = "wwfzm7293o";

export const meta: Route.MetaFunction = () => [
  { title: "MLAI" },
  {
    name: "description",
    content:
      "MLAI is a not-for-profit community based in Australia that aims to empower the Australian AI Community",
  },
  {
    name: "keywords",
    content: "Machine Learning, Artificial Intelligence, AI, Australia",
  },
];

export const links: Route.LinksFunction = () => [
  { rel: "icon", href: "/favicon.ico", type: "image/x-icon" },
  { rel: "shortcut icon", href: "/favicon.ico" },
  { rel: "preconnect", href: "https://fonts.googleapis.com" },
  {
    rel: "preconnect",
    href: "https://fonts.gstatic.com",
    crossOrigin: "anonymous",
  },
  {
    rel: "stylesheet",
    href: "https://fonts.googleapis.com/css2?family=Inter:ital,opsz,wght@0,14..32,100..900;1,14..32,100..900&display=swap",
  },
  {
    // JetBrains Mono — used by the Watt The Hack Monaco editor and any
    // `font-mono` utility in the sandbox.  Matches the dev frontend's
    // next/font/google JetBrains_Mono import.
    rel: "stylesheet",
    href: "https://fonts.googleapis.com/css2?family=JetBrains+Mono:ital,wght@0,100..800;1,100..800&display=swap",
  },
  {
    rel: "stylesheet",
    href: "https://fonts.googleapis.com/css2?family=Anton&family=Oswald:wght@200..700&family=Playfair+Display:ital,wght@0,400..900;1,400..900&display=swap",
  },
  {
    // Roboto — used by the Vibe Raising user flow body/subheading text.
    rel: "stylesheet",
    href: "https://fonts.googleapis.com/css2?family=Roboto:wght@300;400;500;600;700;800;900&display=swap",
  },
];

export function Layout({ children }: { children: ReactNode }) {
  const location = useLocation();
  // The Random Hacks of Kindness page owns its frame, rail and footer.
  // /verify-email only renders for Hacks of Kindness sign-in; other apps are handed off to Chat.
  const isKindnessPage = location.pathname === "/kindness" || location.pathname.startsWith("/kindness/")
    || location.pathname === "/verify-email";
  const hideSiteChrome = isKindnessPage;
  // Eligibility is fixed for this document. A private-origin SPA visit must
  // never start recorders later just because it reaches a public screen.
  const [analyticsDocument, setAnalyticsDocument] = useState(false);
  const [showPreferences, setShowPreferences] = useState(false);
  const [choice, setChoice] = useState<ReturnType<typeof marketingChoice>>(null);
  const [journey, setJourney] = useState<ReturnType<typeof takeJourney>>({});
  const viewed = useRef("");
  const pendingOutcome = useRef<StudioOutcome | undefined>(undefined);
  const blocker = useBlocker(analyticsDocument);
  const mustReplaceDocument = analyticsDocumentNeedsReplacement(analyticsDocument, location);

  useEffect(() => {
    if (!import.meta.env.PROD || privacySignal(window)) return;
    const url = new URL(window.location.href);
    const campaign = campaignFor(url);
    const form = studioForm(url);
    const clean = new URL(url);
    if (campaign) clean.search = "";
    if (form) {
      clean.pathname = "/mlai-studio";
      clean.hash = "";
    }
    if (!canStartMarketingAnalytics(clean.href, document.referrer)) return;
    const saved = marketingChoice(window);
    setChoice(saved);
    setShowPreferences(true);
    if (campaign && saved === "granted") {
      openCleanLanding(window, url.pathname, campaign);
      return;
    }
    if (campaign || form) return;
    const received = takeJourney(window);
    pendingOutcome.current = received.outcome;
    setJourney(received);
    setAnalyticsDocument(saved === "granted");
  }, []);

  useEffect(() => {
    const onStorage = () => {
      if (analyticsDocument && marketingChoice(window) !== "granted") window.location.reload();
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [analyticsDocument]);

  useEffect(() => {
    if (!analyticsDocument) return;
    // Register before vendor listeners. Ordinary internal links/useNavigate
    // replace the document. Loader revalidation redirects bypass blockers:
    // reviewed public loaders must retain public-only canonical destinations.
    return installAnalyticsNavigationBoundary(window);
  }, [analyticsDocument]);

  useEffect(() => {
    if (!analyticsDocument || !isAnalyticsPublicLocation(location)) return;
    if (
      !installMarketingAnalytics(window, document, {
        ga: GA_MEASUREMENT_ID,
        clarity: CLARITY_TAG_ID,
        pixel: "925764322445149",
        ahrefs: "R27fA2BeFrzb0BXu5adbpQ",
      }, journey.campaign)
    ) return;
    const payload = publicPageView(window.location.href, document.title);
    const gtag = (window as typeof window & { gtag?: (...args: unknown[]) => void }).gtag;
    if (payload && viewed.current !== payload.page_path) {
      viewed.current = payload.page_path;
      gtag?.("event", "page_view", payload);
    }
    if (gtag && location.pathname === "/mlai-studio") {
      const outcome = consumeStudioOutcome(pendingOutcome, window.location.href);
      if (outcome) gtag("event", outcome, { send_to: GA_MEASUREMENT_ID });
    }
    const stopIntents = installMarketingIntents(window);
    const stopPosthog = trackPublicDocument(import.meta.env.VITE_POSTHOG_PROJECT_TOKEN);
    return () => { stopIntents(); stopPosthog?.(); };
  }, [analyticsDocument, location.pathname, journey]);

  useEffect(() => {
    if (blocker.state === "blocked") {
      const target = blocker.location;
      window.location.assign(analyticsDocumentDestination(
        window.location.href,
        `${target.pathname}${target.search}${target.hash}`,
      ));
    } else if (mustReplaceDocument) {
      // Protected DOM is withheld below. This fallback does not claim that an
      // initialized SDK could not observe a URL changed by a bypassing redirect.
      window.location.reload();
    }
  }, [blocker, mustReplaceDocument]);

  if (mustReplaceDocument) {
    return (
      <html lang="en">
        <head>
          <meta charSet="utf-8" />
          <meta name="referrer" content="no-referrer" />
          <title>Opening MLAI</title>
        </head>
        <body><p>Opening your private page…</p></body>
      </html>
    );
  }

  const documentUrl = new URL(location.pathname + location.search + location.hash, "https://mlai.au");
  const preferences = showPreferences && (isAnalyticsPublicLocation(location) || studioForm(documentUrl) || campaignFor(documentUrl)) && (
    <section aria-label="Analytics preferences" className="relative z-10 rounded-xl bg-white px-4 py-3 text-center text-sm text-black">
      <p>{choice === null
        ? "May we use analytics and session recording on public pages to see what people find useful?"
        : choice === "granted" ? "Optional site analytics are on." : "Optional site analytics are off."}</p>
      {(choice === null ? [true, false] : [choice !== "granted"]).map(grant => (
        <button key={String(grant)} type="button" className="mx-2 min-h-11 px-3 underline" onClick={() => {
          saveMarketingChoice(window, grant);
          setChoice(marketingChoice(window));
          if (!studioForm(new URL(window.location.href))) window.location.reload();
        }}>{grant ? "Allow analytics" : "Keep analytics off"}</button>
      ))}
    </section>
  );

  return (
    <html lang="en" suppressHydrationWarning data-mlai-analytics-document={analyticsDocument ? "true" : undefined}>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />

        {/* Basic meta tags */}
        <meta name="application-name" content="MLAI-website" />
        <meta
          name="referrer"
          content={isAnalyticsPublicLocation(location) ? "origin-when-cross-origin" : "no-referrer"}
        />
        {/^\/articles(?:\/|$)/.test(location.pathname) ? (
          <meta name="mlai-artifact-digest" content={MLAI_ARTICLES_ARTIFACT_DIGEST} />
        ) : null}

        <DocumentMeta />
        <Links />
      </head>
      <body>
        {hideSiteChrome ? null : (
          <>
            <Sidebar />
            <SectionMarkers />
          </>
        )}
        <div className={hideSiteChrome ? undefined : "lg:pl-[220px] bg-[var(--brutalist-beige)]"}>
          {journey.outcome && location.pathname === "/mlai-studio" && (
            <section role="status" className="bg-emerald-100 p-6 font-bold text-emerald-950">
              {receiptMessages[journey.outcome]} <a className="underline" href={journey.outcome === "studio_project_brief_submitted" ? "/mlai-studio/start-project" : "/mlai-studio/build-with-us"}>Submit another</a>
            </section>
          )}
          <MarketingDocument.Provider value={analyticsDocument}>{children}</MarketingDocument.Provider>
        </div>
        {hideSiteChrome ? preferences : <Footer>{preferences}</Footer>}
        <ScrollRestoration />

        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  const { pathname } = useLocation();
  const { revalidate } = useRevalidator();
  const firstDocument = useRef(true);
  useEffect(() => {
    if (!firstDocument.current) return;
    firstDocument.current = false;
    // Built HTML is immediately readable. Refresh home and calendar feeds after first paint. Articles
    // refresh their optional event suggestions independently.
    if (pathname === "/" || pathname === "/events") {
      void revalidate();
    }
  }, [pathname, revalidate]);
  return <Outlet />;
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  let message = "Oops!";
  let details = "An unexpected error occurred.";
  let stack: string | undefined;

  if (isRouteErrorResponse(error)) {
    message = error.status === 404 ? "404" : "Error";
    details =
      error.status === 404
        ? "The requested page could not be found."
        : error.statusText || details;
  } else if (import.meta.env.DEV && error && error instanceof Error) {
    details = error.message;
    stack = error.stack;
  }

  return (
    <main className="pt-16 p-4 container mx-auto">
      <h1>{message}</h1>
      <p>{details}</p>
      {stack && (
        <pre className="w-full p-4 overflow-x-auto">
          <code>{stack}</code>
        </pre>
      )}
    </main>
  );
}
