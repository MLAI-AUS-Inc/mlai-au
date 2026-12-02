// Run after building with VITE_POSTHOG_PROJECT_TOKEN=phc_local_build_fixture.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { gunzipSync } from "node:zlib";
import { chromium } from "playwright";

const assets = new URL("../build/client/", import.meta.url);
const browser = await chromium.launch({ executablePath: chromium.executablePath() });
try {
  const page = await browser.newPage({
    userAgent: `Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${browser.version()} Safari/537.36`,
  });
  // Exercise ordinary browser capture. The production SDK filters WebDriver sessions.
  await page.addInitScript(() => Object.defineProperty(navigator, "webdriver", { value: false }));
  const events = [];
  const collectorRequests = [];
  await page.route("**/*", async route => {
    const request = route.request();
    const url = new URL(request.url());
    if (url.hostname === "us.i.posthog.com") {
      collectorRequests.push(url.pathname);
      const bytes = request.postDataBuffer();
      if (bytes) {
        const body = JSON.parse((bytes[0] === 31 ? gunzipSync(bytes) : bytes).toString());
        events.push(...body.batch);
      }
      return route.fulfill({ json: { status: 1 }, headers: {
        "Access-Control-Allow-Origin": "https://mlai.au",
        "Access-Control-Allow-Credentials": "true",
      } });
    }
    if (url.hostname === "mlai.au" && url.pathname === "/__manifest") return route.fulfill({ json: {} });
    if (url.hostname === "mlai.au" && request.isNavigationRequest()) {
      const file = url.pathname === "/" ? "index" : url.pathname.slice(1);
      return route.fulfill({ contentType: "text/html", body: await readFile(new URL(`__pages/${file}.snapshot`, assets)) });
    }
    if (url.hostname === "mlai.au" && url.pathname.startsWith("/assets/")) {
      return route.fulfill({ path: new URL(url.pathname.slice(1), assets).pathname });
    }
    // All external integrations and the portal destination stay offline.
    return route.fulfill({ status: 200, contentType: request.isNavigationRequest() ? "text/html" : "text/plain", body: "" });
  });
  await page.goto("https://mlai.au/community?token=synthetic-private-value");
  await page.waitForLoadState("networkidle");
  assert.deepEqual(collectorRequests, []);

  const pageview = page.waitForRequest(r => r.url().startsWith("https://us.i.posthog.com/e/"));
  await page.goto("https://mlai.au/community");
  await pageview;
  const click = page.waitForRequest(r => r.url().startsWith("https://us.i.posthog.com/e/"));
  await page.locator('a[href="https://chat.mlai.au/home"]').first().click();
  await click;
  await page.waitForURL("https://chat.mlai.au/home");
  assert.deepEqual(events.map(e => e.event), ["$pageview", "portal_link_clicked"]);
  for (const event of events) {
    assert.deepEqual(Object.keys(event.properties).sort(), [
      "$geoip_disable", "$process_person_profile", "distinct_id", "public_path", "surface", "token",
    ]);
    assert.equal(event.properties.surface, "website");
    assert.equal(event.properties.public_path, "/community");
    assert.equal(event.properties.token, "phc_local_build_fixture");
    assert.equal(event.properties.$process_person_profile, false);
    assert.equal(event.$set, undefined);
    assert.equal(event.$set_once, undefined);
  }
  console.log("Verified public pageview, real portal navigation, private URL exclusion and PostHog payloads.");
} finally {
  await browser.close();
}
