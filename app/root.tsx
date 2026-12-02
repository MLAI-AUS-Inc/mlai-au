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
  const blocker = useBlocker(analyticsDocument);
  const mustReplaceDocument = analyticsDocumentNeedsReplacement(analyticsDocument, location);

  useEffect(() => {
    if (
      import.meta.env.PROD &&
      canStartMarketingAnalytics(window.location.href, document.referrer)
    ) {
      setAnalyticsDocument(true);
    }
  }, []);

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
      })
    ) return;
    const payload = publicPageView(window.location.href, document.title);
    const gtag = (window as typeof window & { gtag?: (...args: unknown[]) => void }).gtag;
    if (payload) gtag?.("event", "page_view", payload);
    return trackPublicDocument(import.meta.env.VITE_POSTHOG_PROJECT_TOKEN);
  }, [analyticsDocument, location.pathname]);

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
          {children}
        </div>
        {hideSiteChrome ? null : <Footer />}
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
    // Built HTML is immediately readable. Refresh the events, newsletter and
    // article reading date from their public loaders after the first paint.
    if (pathname === "/" || pathname === "/events" || pathname.startsWith("/articles/")) {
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
