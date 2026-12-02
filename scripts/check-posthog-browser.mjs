// Run against the production build with VITE_POSTHOG_PROJECT_TOKEN=phc_local_build_fixture.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { gunzipSync } from "node:zlib";
import { chromium, expect } from "@playwright/test";

const assets = new URL("../build/client/", import.meta.url);
const origin = "https://mlai.au";
const projectToken = "phc_local_build_fixture";
const browser = await chromium.launch({ executablePath: chromium.executablePath() });

async function visit(path, privacySignal) {
  const page = await browser.newPage({
    userAgent: `Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${browser.version()} Safari/537.36`,
  });
  page.setDefaultTimeout(10000);
  const requests = [];
  const events = [];
  await page.addInitScript(signal => {
    Object.defineProperty(navigator, "webdriver", { value: false });
    if (signal === "DNT") Object.defineProperty(navigator, "doNotTrack", { value: "1" });
    if (signal === "GPC") Object.defineProperty(navigator, "globalPrivacyControl", { value: true });
  }, privacySignal);
  await page.route("**/*", async route => {
    const request = route.request();
    const url = new URL(request.url());
    const headers = { "Access-Control-Allow-Origin": origin, "Access-Control-Allow-Credentials": "true" };
    if (url.hostname.endsWith(".posthog.com")) {
      requests.push(url.pathname);
      if (url.pathname === `/array/${projectToken}/config`) {
        return route.fulfill({ headers, json: {
          autocapture_opt_out: false, elementsChainAsString: true,
          sessionRecording: { endpoint: "/s/", recorderVersion: "v2", consoleLogRecordingEnabled: true },
        } });
      }
      const bytes = request.postDataBuffer();
      if (bytes) {
        let payload = bytes;
        if (bytes[0] === 31) payload = gunzipSync(bytes);
        else if (url.searchParams.get("compression") === "base64" || bytes.toString("ascii", 0, 2) === "ey") {
          payload = Buffer.from(bytes.toString(), "base64");
        }
        const body = JSON.parse(payload.toString());
        const batch = body.batch ?? [body];
        for (const event of batch) events.push({ endpoint: url.pathname, ...event });
      }
      return route.fulfill({ headers, json: { status: 1 } });
    }
    if (url.origin === origin && url.pathname === "/__manifest") return route.fulfill({ json: {} });
    if (url.origin === origin && request.isNavigationRequest()) {
      const file = url.pathname === "/" ? "index" : url.pathname.slice(1);
      return route.fulfill({ contentType: "text/html", body: await readFile(new URL(`__pages/${file}.snapshot`, assets)) });
    }
    if (url.origin === origin && url.pathname.startsWith("/assets/")) {
      return route.fulfill({ path: new URL(url.pathname.slice(1), assets).pathname });
    }
    return route.fulfill({ contentType: request.isNavigationRequest() ? "text/html" : "text/plain", body: "" });
  });
  await page.goto(origin + path);
  return { page, events, requests };
}

// rrweb compresses full snapshots and individual mutation fields before HTTP compression.
function expandReplay(_key, value) {
  if (typeof value === "string" && value.startsWith("\x1f\x8b")) {
    return JSON.parse(gunzipSync(Buffer.from(value, "latin1")).toString(), expandReplay);
  }
  return value;
}

try {
  for (const [path, signal] of [["/community?token=private"], ["/community", "DNT"], ["/community", "GPC"]]) {
    const { page, requests } = await visit(path, signal);
    await page.waitForLoadState("networkidle");
    assert.deepEqual(requests, []);
    await page.close();
  }

  const { page, events } = await visit("/community");
  const captured = name => events.filter(event => event.event === name);
  await expect.poll(() => captured("$pageview").length).toBe(1);
  await page.evaluate(() => {
    const button = document.createElement("button");
    button.id = "qa-private-attribute";
    button.style.cssText = "position:fixed;bottom:10px;right:10px;z-index:2147483647";
    button.textContent = "qa-private-button-text";
    document.body.prepend(button);
    const form = document.createElement("form");
    form.innerHTML = '<input value="qa-private-input"><button type="button">qa-private-form-text</button>';
    form.style.cssText = "position:fixed;bottom:10px;left:10px;z-index:2147483647";
    document.body.prepend(form);
    console.log("qa-private-console");
  });
  await page.getByRole("button", { name: "qa-private-form-text" }).click();
  await page.locator("#qa-private-attribute").click();
  await expect.poll(() => captured("$autocapture").length).toBe(1);
  const click = captured("$autocapture")[0].properties;
  assert.equal(click.$event_type, "click");
  assert.match(click.$elements_chain, /button/);

  await expect.poll(() => captured("$snapshot").length, { timeout: 25000 }).toBeGreaterThan(0);
  await page.locator('a[href="https://chat.mlai.au/home"]').first().click();
  await page.waitForURL("https://chat.mlai.au/home");
  await expect.poll(() => captured("portal_link_clicked").length).toBe(1);
  assert.equal(captured("$autocapture").length, 2);
  assert.equal(captured("$pageview").length, 1);
  const session = captured("$pageview")[0].properties.$session_id;
  assert.ok(session);
  for (const e of events) {
    assert.ok(["$pageview", "$autocapture", "portal_link_clicked", "$snapshot"].includes(e.event));
    assert.equal(e.endpoint, e.event === "$snapshot" ? "/s/" : "/e/");
    assert.equal(e.properties.$session_id, session);
    assert.equal(e.properties.surface, "website");
    assert.equal(e.properties.public_path, "/community");
    assert.equal(e.properties.token, projectToken);
    assert.equal(e.properties.$process_person_profile, false);
    assert.equal(e.properties.$geoip_disable, true);
  }
  const frames = captured("$snapshot").flatMap(e => e.properties.$snapshot_data);
  assert.ok(frames.some(f => f.type === 2), "missing full DOM snapshot");
  const decoded = JSON.parse(JSON.stringify(events), expandReplay);
  const serialized = JSON.stringify(decoded);
  for (const marker of ["attribute", "button-text", "input", "form-text", "console"]) {
    assert.ok(!serialized.includes("qa-private-" + marker), marker + " leaked");
  }
  // A full-document navigation on the website keeps the anonymous tab session.
  await page.goto(origin + "/privacy");
  await expect.poll(() => captured("$pageview").length).toBe(2);
  assert.equal(captured("$pageview")[1].properties.public_path, "/privacy");
  assert.equal(captured("$pageview")[1].properties.$session_id, session);
  console.log("Verified automatic clicks, masked replay, portal navigation, tab session continuity and privacy exclusions.");
} finally {
  await browser.close();
}
