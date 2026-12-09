import { describe, expect, test } from "bun:test";
import { createMemoryRouter, redirect } from "react-router";
import {
  analyticsDocumentDestination,
  analyticsDocumentNeedsReplacement,
  analyticsLinkDestination,
  canStartMarketingAnalytics,
  installAnalyticsNavigationBoundary,
  installMarketingAnalytics,
  isAnalyticsPublicLocation,
  publicPageView,
} from "../app/lib/analytics-privacy";

const origin = "https://mlai.au";
const ids = { ga: "G-TEST", clarity: "test", pixel: "123", ahrefs: "test" };
const click = { button: 0, ctrlKey: false, metaKey: false, shiftKey: false, altKey: false, defaultPrevented: false };

function sdkDocument(referrer = "") {
  const scripts: Array<Record<string, any>> = [];
  return {
    scripts,
    doc: { referrer, querySelector: () => null, getElementById: (id: string) => scripts.find(script => script.id === id), createElement: () => ({ setAttribute(key: string, value: string) { this[key] = value; } }), head: { appendChild: (script: Record<string, unknown>) => scripts.push(script) } } as unknown as Document,
  };
}

describe("marketing SDK document eligibility", () => {
  test.each(["/", "/community", "/volunteers", "/events", "/founder-tools/start", "/articles/featured/learn-ai-melbourne"])("reviewed clean public page %s remains eligible", path => {
    expect(canStartMarketingAnalytics(`${origin}${path}`)).toBe(true);
  });
  test.each([
    "/join", "/join?intent=volunteer", "/platform/login", "/platform/dashboard",
    "/verify-email?token=private-proof", "/founder-tools", "/founder-tools/updates/create",
    "/founder-tools/marketing/runs/private-run", "/vibe-raising/updates", "/roo/topup/purchase-id",
    "/esafety/profile", "/hospital/app/team", "/watt-the-hack/docs", "/valley/profile",
    "/articles/preview/capability", "/articles/draft/id", "/future-private-page",
    "/?token=private-proof", "/articles/public-guide?utm_source=possibly-sensitive",
    "/#access_token=private-proof", "/#unknown-fragment", "/articles/public-guide#private-proof",
    "/founder%2Dtools/updates", "/bad%XX",
  ])("private/unknown/capability document %s never inserts an SDK or pixel", path => {
    const document = sdkDocument();
    const target = { localStorage: { getItem: () => "granted" }, location: { href: `${origin}${path}` } } as unknown as Window;
    expect(installMarketingAnalytics(target, document.doc, ids)).toBe(false);
    expect(document.scripts).toEqual([]);
    expect((target as any).dataLayer).toBeUndefined();
  });
  test("clean public documents load integrations once; test DOM never executes their scripts", () => {
    const document = sdkDocument();
    const target = { localStorage: { getItem: () => "granted" }, location: { href: `${origin}/community` } } as unknown as Window;
    expect(installMarketingAnalytics(target, document.doc, ids)).toBe(true);
    expect(document.scripts.map(script => script.id)).toEqual(["mlai-marketing-analytics", "google-analytics", "microsoft-clarity", "meta-pixel"]);
    expect(installMarketingAnalytics(target, document.doc, ids)).toBe(true);
    expect(document.scripts).toHaveLength(4);
    expect(Array.from((target as any).dataLayer[1])).toEqual(["config", "G-TEST", { send_page_view: false, page_referrer: "" }]);
  });
  test.each(["https://127.0.0.1:15173/", "http://localhost:5173/", "https://esafety.mlai.au/", "https://preview.example.test/", "http://mlai.au/", "https://mlai.au:8443/"])("unreviewed/local/app origins never start marketing SDKs: %s", href => {
    const document = sdkDocument();
    expect(installMarketingAnalytics({ localStorage: { getItem: () => "granted" }, location: { href } } as unknown as Window, document.doc, ids)).toBe(false);
    expect(document.scripts).toHaveLength(0);
  });
  test("both canonical marketing hosts remain supported", () => {
    expect(canStartMarketingAnalytics("https://www.mlai.au/community")).toBe(true);
    expect(canStartMarketingAnalytics("https://mlai.au/community")).toBe(true);
  });
  test("a noindex/error document does not start SDKs even under a public article pathname", () => {
    const document = sdkDocument();
    document.doc.querySelector = () => ({ getAttribute: () => "noindex, nofollow" }) as unknown as Element;
    expect(installMarketingAnalytics({ localStorage: { getItem: () => "granted" }, location: { href: `${origin}/articles/missing` } } as unknown as Window, document.doc, ids)).toBe(false);
    expect(document.scripts).toHaveLength(0);
  });
  test.each([`${origin}/platform/login`, `${origin}/verify-email?token=proof`, `${origin}/founder-tools/updates`, "https://external.example/?token=proof"])("private or query-bearing referrer suppresses a new public document: %s", referrer => {
    const document = sdkDocument(referrer);
    expect(installMarketingAnalytics({ localStorage: { getItem: () => "granted" }, location: { href: origin } } as unknown as Window, document.doc, ids)).toBe(false);
    expect(document.scripts).toHaveLength(0);
  });
  test("manual page view retains only public pathname and drops a known harmless section hash", () => {
    expect(publicPageView(`${origin}/#events`, "Public MLAI page")).toEqual({ page_path: "/", page_location: `${origin}/`, page_title: "Public MLAI page" });
    expect(publicPageView(`${origin}/?token=proof`, "Private title")).toBeNull();
    expect(publicPageView(`${origin}/founder-tools`, "Draft text")).toBeNull();
  });
});

describe("analytics document navigation boundary", () => {
  test("internal public and private route links use full documents; known section scrolls remain native", () => {
    for (const path of ["/join", "/platform/login", "/founder-tools/updates?token=proof", "/community"]) {
      expect(analyticsLinkDestination(click, { href: path }, `${origin}/`)).toBe(`${origin}${path}`);
    }
    expect(analyticsLinkDestination(click, { href: "/#events" }, `${origin}/`)).toBeNull();
    expect(analyticsLinkDestination({ ...click, metaKey: true }, { href: "/join" }, origin)).toBeNull();
    expect(analyticsLinkDestination(click, { href: "/join", target: "_blank" }, origin)).toBeNull();
    expect(analyticsLinkDestination(click, { href: "https://chat.mlai.au/my-startup" }, origin)).toBeNull();
  });
  test("an unknown same-path hash requires a genuinely new document, not a same-document fragment jump", () => {
    const href = analyticsDocumentDestination(`${origin}/`, "/#token=proof");
    expect(new URL(href).searchParams.get("__mlai_private_document")).toBe("1");
    expect(new URL(href).hash).toBe("#token=proof");
    expect(isAnalyticsPublicLocation(new URL(href))).toBe(false);
  });
  test("installed capture handler cancels router default but preserves delegated attribution before document replacement", async () => {
    const listeners = new Map<string, { handler: (event: any) => void; capture: boolean }[]>();
    const navigations: string[] = [];
    let reloads = 0, reactCalls = 0;
    const win = {
      location: { href: `${origin}/`, assign: (url: string) => navigations.push(url), reload: () => reloads++ },
      addEventListener(type: string, handler: (event: any) => void, capture = false) { listeners.set(type, [...listeners.get(type) ?? [], { handler, capture }]); },
      removeEventListener(type: string, handler: (event: any) => void) { listeners.set(type, (listeners.get(type) ?? []).filter(item => item.handler !== handler)); },
    };
    // React's delegated listener can predate analytics; window capture still runs first.
    win.addEventListener("click", () => reactCalls++);
    const cleanup = installAnalyticsNavigationBoundary(win as unknown as Window);
    let stopped = false, prevented = false;
    const event = { ...click, target: { closest: () => ({ href: `${origin}/join?intent=startup`, target: "", getAttribute: () => null }) }, preventDefault: () => { prevented = true; }, stopImmediatePropagation: () => { stopped = true; } };
    for (const listener of [...listeners.get("click")!].sort((a, b) => Number(b.capture) - Number(a.capture))) { if (!stopped) listener.handler(event); }
    expect(prevented).toBe(true);
    expect(reactCalls).toBe(1);
    expect(navigations).toEqual([]);
    await new Promise(resolve => setTimeout(resolve, 5));
    expect(navigations).toEqual([`${origin}/join?intent=startup`]);
    win.location.href = `${origin}/platform/login?token=proof`;
    listeners.get("popstate")![0].handler({ stopImmediatePropagation: () => { stopped = true; } });
    expect(reloads).toBe(1);
    cleanup();
    expect(listeners.get("click")).toHaveLength(1);
    expect(listeners.get("popstate")).toHaveLength(0);
  });
  test("React Router blocker prevents programmatic private loading/commit before document navigation", async () => {
    let privateLoads = 0;
    const router = createMemoryRouter([
      { path: "/", loader: () => "public" },
      { path: "/platform/login", loader: () => { privateLoads++; return "private"; } },
    ], { initialEntries: ["/"] });
    router.getBlocker("analytics-document", () => true);
    await router.navigate("/platform/login?token=proof");
    expect(router.state.location.pathname).toBe("/");
    expect(privateLoads).toBe(0);
    const blocker = router.state.blockers.get("analytics-document")!;
    expect(blocker.state).toBe("blocked");
    expect(blocker.location?.pathname).toBe("/platform/login");
    router.dispose();
  });
  test("loader revalidation redirects bypass blockers; protected DOM fence is a fallback, not URL privacy", async () => {
    let redirecting = false, privateLoads = 0;
    const router = createMemoryRouter([
      { path: "/", loader: () => redirecting ? redirect("/platform/login?token=synthetic") : "public" },
      { path: "/platform/login", loader: () => { privateLoads++; return "private"; } },
    ], { initialEntries: ["/"] });
    await new Promise(resolve => setTimeout(resolve, 0));
    router.getBlocker("analytics-document", () => true);
    redirecting = true;
    const done = new Promise<void>(resolve => {
      const unsubscribe = router.subscribe(state => {
        if (state.location.pathname === "/platform/login" && state.navigation.state === "idle") { unsubscribe(); resolve(); }
      });
    });
    router.revalidate();
    await done;
    expect(privateLoads).toBe(1);
    expect(router.state.location.search).toBe("?token=synthetic");
    expect(router.state.blockers.get("analytics-document")?.state).not.toBe("blocked");
    expect(analyticsDocumentNeedsReplacement(true, router.state.location)).toBe(true);
    expect(analyticsDocumentNeedsReplacement(false, router.state.location)).toBe(false);
    router.dispose();
  });
});
