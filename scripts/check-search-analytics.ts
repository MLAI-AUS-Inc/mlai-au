// Exercise the built Worker as mlai.au in an isolated browser. No requests leave
// the fixture, including SDKs, registration providers and form submissions.
import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { chromium, expect } from "@playwright/test";
import { Window } from "happy-dom";
import { Miniflare } from "miniflare";

const origin = "https://mlai.au";
const build = path.resolve("build/server");
const config = JSON.parse(await readFile(path.join(build, "wrangler.json"), "utf8"));
const files = ["index.js", ...(await readdir(path.join(build, "assets"))).filter(f => f.endsWith(".js")).map(f => "assets/" + f)];
const worker = new Miniflare({
  modulesRoot: build,
  modules: files.map(f => ({ type: "ESModule", path: path.join(build, f) })),
  compatibilityDate: config.compatibility_date, compatibilityFlags: config.compatibility_flags,
  assets: { directory: path.resolve("build/client"), binding: "ASSETS", routerConfig: { has_user_worker: true, static_routing: { user_worker: ["/__pages/*"] } } },
  outboundService: () => new Response(null, { status: 503 }),
});
const dom = new Window({ settings: {disableJavaScriptEvaluation: true, disableJavaScriptFileLoading: true, disableCSSFileLoading: true, disableIframePageLoading: true} });
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH,
  args: ["--no-proxy-server", "--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost"] });
const first = "/articles/featured/what-is-artificial-intelligence-in-simple-words";
const samples = [first, ...["learn-ai-melbourne", "startups-in-melbourne-for-ai-builders-and-new-founders", "how-to-start-a-startup-as-an-ai-builder", "best-meetup-websites-for-ai-and-startup-communities-in-australia", "a-practical-guide-on-how-to-create-an-artificial-intelligence"].map(slug => "/articles/featured/" + slug)];
const head = (doc: Document) => ({
  title: doc.title,
  robots: Array.from(doc.head.querySelectorAll('meta[name="robots"]'), e => e.getAttribute("content")),
  canonical: Array.from(doc.head.querySelectorAll('link[rel="canonical"]'), e => e.getAttribute("href")),
});
const commands = (page: import("@playwright/test").Page) => page.evaluate(() =>
  ((window as Window & { dataLayer?: ArrayLike<unknown>[] }).dataLayer ?? []).map(row => Array.from(row)));
const views = async (page: import("@playwright/test").Page) => (await commands(page)).filter(r => r[1] === "page_view");
const campaign = "?utm_source=newsletter&utm_medium=email&utm_campaign=mlai_updates";
try {
  const sitemap = await (await worker.dispatchFetch(origin + "/sitemap.xml")).text();
  const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
  assert.ok(urls.length > 0);
  const raw = new Map<string, ReturnType<typeof head>>();
  async function readHead(url: string, status: number) {
    const response = await worker.dispatchFetch(url);
    assert.equal(response.status, status, url);
    const doc = new dom.DOMParser().parseFromString(await response.text(), "text/html");
    return { tags: head(doc as unknown as Document), response };
  }
  for (const url of urls) {
    const { tags, response } = await readHead(url, 200);
    assert.deepEqual(tags.canonical, [url]);
    assert.equal(tags.robots.length, 1);
    assert.doesNotMatch(tags.robots.join() + response.headers.get("X-Robots-Tag"), /noindex/i);
    raw.set(url, tags);
  }
  console.log(urls.length + " sitemap URLs returned 200 with one self-canonical and indexable head.");
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true });
  let failOptional = false, submitStatus = 503, submissions = 0;
  page.setDefaultTimeout(15000);
  const projectRefs: string[] = [];
  const context = page.context();
  await context.route("**/*", async route => {
    const request = route.request(), url = new URL(request.url());
    if (url.origin === "https://api.mlai.au" && url.pathname === "/api/v1/mlai-studio/applications/") {
      submissions++;
      projectRefs.push(request.postDataJSON().client_ref);
      return route.fulfill({ status: submitStatus, json: {}, headers: { "Access-Control-Allow-Origin": origin } });
    }
    if (url.origin !== origin) return route.abort();
    if (failOptional && (url.pathname.endsWith(".data") || url.pathname === "/resources/article-events")) return route.abort();
    const response = await worker.dispatchFetch(url.href, { method: request.method(), headers: request.headers(), redirect: "manual" });
    const headers = Object.fromEntries(response.headers);
    delete headers["content-encoding"];
    delete headers["content-length"];
    await route.fulfill({ status: response.status, headers, body: Buffer.from(await response.arrayBuffer()) });
  });
  for (const p of [...samples, "/articles", "/mlai-studio", "/", "/events", "/kindness", "/hackathons"]) {
    failOptional = samples.includes(p);
    await page.goto(origin + p, { waitUntil: "networkidle" });
    const tags = await page.evaluate(() => ({
      title: document.title,
      robots: Array.from(document.head.querySelectorAll('meta[name="robots"]'), node => node.getAttribute("content")),
      canonical: Array.from(document.head.querySelectorAll('link[rel="canonical"]'), node => node.getAttribute("href")),
    }));
    assert.deepEqual(tags, raw.get(origin + p), p);
    await expect(page.getByRole("heading", {level:1}).first()).toBeVisible();
    if (samples.includes(p)) {
      assert.ok((await page.locator('[data-cf-article-body]').first().innerText()).length > 600);
      assert.match(await page.locator('script[type="application/ld+json"]').allTextContents().then(x => x.join()), /"Article"/);
    }
    if (p === "/mlai-studio") assert.match((await page.locator('script[type="application/ld+json"]').allTextContents()).join(), /"Service"/);
    if (p === "/") await expect(page.getByRole("link", { name:"Subscribe to the MLAI newsletter on Substack" })).toBeVisible();
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), true, "mobile overflow " + p);
    assert.equal((await views(page)).length, 0);
  }
  failOptional = false;
  for (const [p,status] of [["/kindness/login",200], ["/roo/topup",200], ["/missing-search-audit-page",404]] as const) {
    const {tags} = await readHead(origin+p,status);
    assert.deepEqual(tags.canonical, []);
    assert.match(tags.robots.join(),/noindex/);
    await page.goto(origin+p, {waitUntil:"networkidle"});
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
    await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
    assert.ok((await page.locator("body").innerText()).trim().length > 20);
  }
  await page.goto(origin + "/kindness", {waitUntil:"networkidle"});
  const portal = await page.getByRole("link", {name:"Participant portal"}).getAttribute("href");
  const handoff = await worker.dispatchFetch(origin + portal, { redirect: "manual" });
  assert.equal(handoff.status, 302);
  await page.goto(new URL(handoff.headers.get("Location")!, origin).href, {waitUntil:"networkidle"});
  await expect(page).toHaveURL(/\/kindness\/login/);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  await page.goBack({waitUntil:"networkidle"});
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href",origin+"/kindness");
  await page.getByRole("button", {name:"Allow analytics"}).click();
  await expect.poll(async () => (await views(page)).length).toBe(1);
  for (const p of ["/events","/kindness"]) {
    await page.goto(origin+p, {waitUntil:"networkidle"});
    assert.equal((await views(page)).length,1,p);
  }
  const portalLink = page.getByRole("link", {name: "Participant portal"});
  await portalLink.evaluate(link => link.addEventListener("click", event => event.preventDefault(), {once:true}));
  await portalLink.click({modifiers: ["Control"]});
  assert.deepEqual((await commands(page)).filter(row => row[1] === "member_app_click"), [["event", "member_app_click"]]);
  for (const [p,tag,source,medium] of [
    ["/", campaign, "newsletter", "email"], ["/kindness",campaign,"newsletter","email"],
    ["/mlai-studio",campaign,"newsletter","email"], ["/",campaign.replace("newsletter","linkedin").replace("email","social"),"linkedin","social"],
  ]) {
    const cleanDocument = page.waitForResponse(response => response.request().isNavigationRequest() && response.url() === origin+p);
    await page.goto(origin+p+tag, {waitUntil:"commit"});
    await cleanDocument;
    await page.waitForLoadState("networkidle");
    await expect(page).toHaveURL(origin+p);
    await expect.poll(async () => (await views(page)).length).toBe(1);
    const rows = await commands(page);
    const config = rows.find(row => row[0] === "config")?.[2];
    assert.deepEqual(config,{send_page_view:false,page_referrer:"",campaign_source:source,campaign_medium:medium,campaign_name:"mlai_updates"}, p + " " + source);
    assert.ok(!JSON.stringify(rows).includes("utm_"));
    await page.reload({waitUntil:"networkidle"});
    assert.ok(!JSON.stringify(await commands(page)).includes("mlai_updates"));
  }
  for (const referer of [origin + "/kindness/app", "https://unreviewed.example.test/"]) {
    await page.goto(origin + "/kindness", {waitUntil:"networkidle", referer});
    assert.deepEqual(await commands(page), []);
  }
  const unsafe = await worker.dispatchFetch(origin+"/kindness"+campaign+"&token=synthetic", {redirect:"manual"});
  const stripped = unsafe.headers.get("location");
  assert.equal(stripped,origin+"/kindness?__mlai_private_document=1");
  await page.goto(stripped!,{waitUntil:"networkidle"});
  assert.deepEqual(await commands(page),[]);
  for (const p of ["/?account=private", "/kindness#unknown", "/events?token=test", "/kindness/login", "/mlai-studio/start-project", "/mlai-studio/build-with-us#apply"]) {
    await page.goto(origin+p,{waitUntil:"networkidle"});
    assert.deepEqual(await commands(page),[],p);
  }
  // Count actual tag commands across full navigations and restored documents.
  // Reading each page's queue after Back could count the original command twice.
  const confirmed: string[] = [];
  await page.exposeFunction("observeStudioReceipt", (name: string) => { confirmed.push(name); });
  await page.addInitScript(() => {
    const target = window as Window & {dataLayer?: unknown[], observeStudioReceipt?: (name: string) => Promise<void>};
    const layer: unknown[] = [];
    layer.push = function (...items) {
      for (const item of items) {
        const [command, name] = Array.from(item as ArrayLike<unknown>);
        if (command === "event" && typeof name === "string" && /^studio_.*_submitted$/.test(name)) {
          void target.observeStudioReceipt?.(name);
        }
      }
      return Array.prototype.push.apply(this, items);
    };
    target.dataLayer = layer;
  });
  await page.goto(origin+"/mlai-studio/start-project",{waitUntil:"networkidle"});
  async function fillBrief() {
    for (const input of await page.locator("form input:required:not([type=checkbox]), form textarea:required").all()) {
      await input.fill((await input.getAttribute("type")) === "email" ? "fixture@example.test":"Local fixture only");
    }
    for (const select of await page.locator("form select:required").all()) await select.selectOption({index:1});
    await page.locator("form input[type=checkbox]:required").check();
  }
  await fillBrief();
  const submit = page.getByRole("button",{name:/Send project brief/});
  await submit.click();
  await expect(page.getByText(/We could not submit your brief/)).toBeVisible();
  assert.equal(submissions,1);
  assert.deepEqual(await commands(page),[]);
  submitStatus=201;
  await submit.click();
  await expect(page).toHaveURL(origin+"/mlai-studio");
  await expect(page.getByRole("status").filter({hasText:"Your brief is with MLAI Studio"})).toBeVisible();
  const rows=await commands(page);
  assert.equal(submissions,2);
  assert.ok(projectRefs[0]);
  assert.equal(projectRefs[0], projectRefs[1]);
  assert.equal(rows.filter(r => r[1] === "studio_project_brief_submitted").length,1);
  assert.ok(!JSON.stringify(rows).includes("fixture"));
  const projectEvent = "studio_project_brief_submitted";
  await expect.poll(() => confirmed).toEqual([projectEvent]);
  await page.locator('footer a[href="/articles"]').click();
  await expect(page).toHaveURL(origin + "/articles");
  await page.goBack({waitUntil:"networkidle"});
  await expect(page).toHaveURL(origin + "/mlai-studio");
  await page.goForward({waitUntil:"networkidle"});
  await expect(page).toHaveURL(origin + "/articles");
  await page.goBack({waitUntil:"networkidle"});
  await page.reload({waitUntil:"networkidle"});
  assert.deepEqual(confirmed, [projectEvent]);
  assert.equal((await commands(page)).filter(r => r[1] === projectEvent).length,0);

  await page.goto(origin + "/mlai-studio/start-project", {waitUntil:"networkidle"});
  await fillBrief();
  await submit.click();
  await expect(page.getByRole("status").filter({hasText:"Your brief is with MLAI Studio"})).toBeVisible();
  await expect.poll(() => confirmed).toEqual([projectEvent, projectEvent]);
  assert.equal(submissions, 3);
  assert.notEqual(projectRefs[1], projectRefs[2]);
  await page.goto(origin+"/mlai-studio/build-with-us#apply",{waitUntil:"networkidle"});
  const next = page.getByRole("button",{name:"Continue →"});
  await page.getByPlaceholder("Jordan Taylor").fill("Local fixture");
  await page.getByPlaceholder("you@email.com").fill("fixture@example.test");
  await next.click();
  await page.getByPlaceholder("Melbourne, VIC").fill("Melbourne");
  await page.getByRole("button",{name:"Yes",exact:true}).click();
  await next.click();
  await page.getByPlaceholder("github.com/you").fill("example.test/work");
  await next.click();
  await page.locator(".field").filter({hasText:"Main skills"}).getByRole("button").first().click();
  await page.locator(".field").filter({hasText:"Availability per week"}).getByRole("button").first().click();
  await next.click();
  await page.getByPlaceholder(/What did you build/).fill("Synthetic test project");
  await next.click();
  await page.locator("#apply label.consent").click();
  await expect(page.locator("#apply input[type=checkbox]")).toBeChecked();
  assert.deepEqual(await commands(page),[]);
  await page.getByRole("button",{name:/Submit application/}).click();
  await expect(page.getByRole("status").filter({hasText:"Your application is with MLAI Studio"})).toBeVisible();
  assert.equal((await commands(page)).filter(r=>r[1]==="studio_builder_application_submitted").length,1);
  assert.ok(!JSON.stringify(await commands(page)).includes("fixture@example.test"));
  await page.getByRole("button",{name:"Keep analytics off"}).click();
  await page.waitForLoadState("networkidle");
  await page.goto(origin+"/kindness"+campaign,{waitUntil:"networkidle"});
  assert.deepEqual(await commands(page),[]);
  await page.goto(origin + "/mlai-studio/start-project", {waitUntil:"networkidle"});
  await fillBrief();
  await submit.click();
  await expect(page.getByRole("heading", {name: "Your project is ready for MLAI review."})).toBeVisible();
  await expect(page).toHaveURL(origin + "/mlai-studio/start-project");
  assert.deepEqual(await commands(page), []);
  assert.deepEqual(confirmed, [projectEvent, projectEvent, "studio_builder_application_submitted"]);
  console.log("Passed mobile raw/rendered heads, article refresh failure, structured data, private navigation, consent, campaign and confirmed Studio submissions, retry, back/forward, repeat submission and opt-out journeys.");
} finally {
  await browser.close();
  await worker.dispose();
  await dom.happyDOM.abort();
}
