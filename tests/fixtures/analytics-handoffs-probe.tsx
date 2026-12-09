// Isolated real React event propagation; no vendor script, provider or navigation executes.
import { Window } from "happy-dom";
import assert from "node:assert/strict";
const browser = new Window({ url: "https://mlai.au/articles/featured/learn-ai-melbourne" });
browser.localStorage.setItem("mlai:marketing-consent", "granted");
for (const name of ["window", "document", "navigator", "HTMLElement", "Element", "Event", "MouseEvent", "CustomEvent"]) {
  Object.defineProperty(globalThis, name, { configurable: true, value: name === "window" ? browser : name === "document" ? browser.document : (browser as any)[name] });
}
(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;
const { act } = await import("react");
const { createRoot } = await import("react-dom/client");
const { createMemoryRouter, RouterProvider } = await import("react-router");
const { default: AiPilotWorksheet } = await import("../../app/components/articles/AiPilotWorksheet");
const { default: ArticleConversionCTA } = await import("../../app/components/articles/ArticleConversionCTA");
const { installAnalyticsNavigationBoundary } = await import("../../app/lib/analytics-privacy");
const { takeStudioPilotHandoff } = await import("../../app/lib/studio-pilot-handoff");
const host = browser.document.createElement("div");
browser.document.body.appendChild(host);
const root = createRoot(host as any);
const click = (el: any) => el.dispatchEvent(new browser.MouseEvent("click", { bubbles: true, cancelable: true, button: 0 }));
const notes = "Synthetic worksheet notes to keep before leaving";
const router = createMemoryRouter([
  { path: "/article", element: <AiPilotWorksheet /> },
  { path: "/mlai-studio/start-project", element: <p>Studio</p> },
], { initialEntries: ["/article"] });
browser.document.documentElement.dataset.mlaiAnalyticsDocument = "true";
await act(async () => { root.render(<RouterProvider router={router} />); });
const brief = host.querySelector('textarea:not([readonly])') as any;
await act(async () => {
  Object.getOwnPropertyDescriptor(browser.HTMLTextAreaElement.prototype, "value")!.set!.call(brief, notes);
  brief.dispatchEvent(new browser.Event("input", { bubbles: true }));
});
const useWorksheet = [...host.querySelectorAll("button")].find(el => el.textContent === "Use my worksheet in a Studio brief")!;
await act(async () => { click(useWorksheet); });
assert.equal(router.state.location.pathname, "/article");
assert.equal(takeStudioPilotHandoff(), undefined);
assert.ok(host.textContent?.includes("Save your worksheet before opening Studio"));
assert.equal((host.querySelector("details") as any).open, true);
assert.ok((host.querySelector('textarea[readonly]') as any).value.includes(notes));
assert.ok(host.querySelector('a[href="/mlai-studio/start-project"]')?.textContent?.includes("without carrying worksheet notes"));
assert.equal(browser.localStorage.length, 1);
assert.equal(browser.localStorage.key(0), "mlai:marketing-consent");
assert.equal(browser.sessionStorage.length, 0);
const proceed = host.querySelector('a[href="/mlai-studio/start-project"]')!;
proceed.addEventListener("click", event => event.preventDefault());
await act(async () => { click(proceed); });
const pilotAttribution = browser.sessionStorage.getItem("mlai_article_conversion_attribution")!;
assert.equal(JSON.parse(pilotAttribution).ctaType, "studio-project");
assert.ok(!pilotAttribution.includes(notes));
browser.sessionStorage.clear();
await act(async () => { root.unmount(); });
router.dispose();

const targets: string[] = [];
const analytics: string[] = [];
let captures = 0;
(browser.location as any).assign = (url: string) => {
  // Instrumentation must already have run before the full-document handoff.
  assert.ok(browser.sessionStorage.getItem("mlai_article_conversion_attribution"));
  targets.push(url);
};
(browser as any).gtag = (_type: string, name: string) => { analytics.push(name); };
const cleanup = installAnalyticsNavigationBoundary(browser as any);
const host2 = browser.document.createElement("div");
browser.document.body.appendChild(host2);
const root2 = createRoot(host2 as any);
const router2 = createMemoryRouter([{ path: "*", element: <article onClickCapture={() => captures++}><ArticleConversionCTA articleSlug="featured/public-guide" config={{ primary: "studio-project", primaryIcp: "SMB", version: "test-v1" }} events={[]} /></article> }], { initialEntries: ["/article"] });
await act(async () => { root2.render(<RouterProvider router={router2} />); });
const anchor = host2.querySelector('a[href="/mlai-studio/start-project"]')!;
await act(async () => { click(anchor); });
await new Promise(resolve => setTimeout(resolve, 10));
assert.equal(captures, 1);
assert.ok(analytics.includes("article_cta_click"));
const attribution = JSON.parse(browser.sessionStorage.getItem("mlai_article_conversion_attribution")!);
assert.equal(attribution.articleSlug, "featured/public-guide");
assert.equal(attribution.ctaType, "studio-project");
assert.equal(targets[0], "https://mlai.au/mlai-studio/start-project");
assert.equal(router2.state.location.pathname, "/article");
cleanup();
await act(async () => { root2.unmount(); });
router2.dispose();
await browser.happyDOM.abort();
console.log(JSON.stringify({ worksheetExportBeforeLeaving: true, noPrivateStorage: true, attributionBeforeNavigation: true, delegatedCapturePreserved: true, routerDefaultCancelled: true }));
