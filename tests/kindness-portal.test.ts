import { afterEach, expect, test } from "bun:test";
import { loadBuilderCredits } from "../app/lib/kindness-app/credits.server";
import { releasedChallenges, resourceLinks } from "../app/lib/kindness-app/challenges.server";
import { loader as resourceLoader } from "../app/routes/kindness.app.resource";
import { isAnalyticsPublicLocation } from "../app/lib/analytics-privacy";
const realFetch = globalThis.fetch;
afterEach(() => { globalThis.fetch = realFetch; });
const request = (path = "credits", cookie = "access_token=fixture") => new Request(`http://localhost/kindness/app/${path}`, { headers: cookie ? { Cookie: cookie } : {} });
const example = { id: 1, title: "Sample challenge brief", summary: "Sample", order: 0, url: "https://example.invalid/brief.pdf", body: "[Video](https://www.youtube.com/watch?v=abcdefghijk)", release_at: "2026-12-04T09:00:00Z" };

test("no session cannot read Credits", async () => {
  let calls = 0;
  globalThis.fetch = (async () => { calls++; return Response.json({}); }) as typeof fetch;
  try { await loadBuilderCredits(request("credits", "")); throw new Error("expected denial"); }
  catch (e) { expect(e).toBeInstanceOf(Response); expect((e as Response).status).toBe(302); }
  expect(calls).toBe(0);
});
test.each([false, true])("mocked absent membership (staff=%s) never requests private configuration", async isStaff => {
  const paths: string[] = [];
  globalThis.fetch = (async input => { paths.push(String(input)); return Response.json(String(input).endsWith("/auth/me/") ? { id: 1, email: "test@example.invalid", is_staff: isStaff } : null); }) as typeof fetch;
  const result = await loadBuilderCredits(request());
  expect(result.state).toBe("team_required"); expect(result.credits).toBeNull();
  expect(paths.some(path => path.endsWith("/credits/"))).toBe(false);
});
test("member content comes from the separately authorized API", async () => {
  globalThis.fetch = (async input => Response.json(String(input).endsWith("/auth/me/") ? { id: 1, email: "test@example.invalid" } : String(input).endsWith("/team/") ? { id: 9 } : { title: "SYNTHETIC_RUNTIME_ONLY" })) as typeof fetch;
  expect((await loadBuilderCredits(request())).credits?.title).toBe("SYNTHETIC_RUNTIME_ONLY");
});
test("API revocation between membership and content checks is not bypassed", async () => {
  globalThis.fetch = (async input => String(input).endsWith("/credits/") ? Response.json({}, { status: 403 }) : Response.json(String(input).endsWith("/team/") ? { id: 9 } : { id: 1 })) as typeof fetch;
  await expect(loadBuilderCredits(request())).rejects.toMatchObject({ status: 403 });
});
test("sealed content, titles and link destinations are absent from challenge data", () => {
  expect(releasedChallenges([example], Date.parse("2026-12-04T08:59:59Z"))).toEqual([]);
  expect(releasedChallenges([{ ...example, release_at: "invalid" }])).toEqual([]);
  const released = releasedChallenges([example], Date.parse("2026-12-04T09:00:00Z"));
  expect(released).toHaveLength(1);
  expect(released[0].links.map(link => link.kind)).toEqual(["brief", "video"]);
  expect(JSON.stringify(released)).not.toContain("example.invalid");
  expect(released[0].links[1].embedUrl).toBe("https://www.youtube-nocookie.com/embed/abcdefghijk?rel=0");
});
test("separate released brief/video rows group by challenge; future sibling stays sealed", () => {
  const brief = { ...example, release_at: null, body: "" };
  const video = { ...brief, id: 2, title: "Sample challenge video", url: "https://www.youtube.com/watch?v=abcdefghijk" };
  expect(releasedChallenges([brief, video])).toHaveLength(1);
  expect(releasedChallenges([brief, video])[0].links).toHaveLength(2);
  expect(releasedChallenges([brief, { ...video, release_at: "2099-01-01" }])[0].links).toHaveLength(1);
});
test("SafeTrase brief and video share one card with the SafeTrase logo", () => {
  const brief = { ...example, title: "SafeTrase Wellbeing: brief", release_at: null, body: "" };
  const video = { ...brief, id: 2, title: "SafeTrase Wellbeing: video", url: "https://www.youtube.com/watch?v=abcdefghijk" };
  const [card, ...rest] = releasedChallenges([brief, video]);
  expect(rest).toHaveLength(0);
  expect(card.title).toBe("SafeTrase Wellbeing");
  expect(card.logo).toBe("safetrase");
  expect(card.art).toBeNull();
  expect(card.links.map(link => link.kind)).toEqual(["brief", "video"]);
});
test("unsafe links and URL credentials are refused", () => {
  expect(resourceLinks({ ...example, url: "javascript:alert(1)", body: "https://user:pass@example.invalid/private" })).toEqual([]);
});
test.each([null, { ...example, release_at: "2099-01-01" }])("guessed or resealed resource deep link is refused", async item => {
  globalThis.fetch = (async input => Response.json(String(input).endsWith("/auth/me/") ? { id: 1 } : item ? [item] : [])) as typeof fetch;
  await expect(resourceLoader({ request: request("resources/1/0"), params: { resourceId: "1", linkIndex: "0" } } as never)).rejects.toMatchObject({ status: 404 });
});
test("released deep link redirects only after authentication and re-fetch", async () => {
  globalThis.fetch = (async input => Response.json(String(input).endsWith("/auth/me/") ? { id: 1 } : [{ ...example, release_at: null }])) as typeof fetch;
  const response = await resourceLoader({ request: request("resources/1/0"), params: { resourceId: "1", linkIndex: "0" } } as never);
  expect(response.status).toBe(302); expect(response.headers.get("Location")).toBe(example.url);
  expect(response.headers.get("Cache-Control")).toBe("private, no-store");
});
test("Credits, its data URL and resource links remain outside analytics", () => {
  for (const pathname of ["/kindness/app/credits", "/kindness/app/credits.data", "/kindness/app/resources/1/0"]) expect(isAnalyticsPublicLocation({ pathname })).toBe(false);
});

const stagedNames = ["HomeScore", "MLAI Volunteering", "Pausentry", "Rural Healthcare", "Stone &amp; Chalk"];
test("exact staged brief/video labels produce five cards and four logos", () => {
  const rows = stagedNames.flatMap((name, i) => [
    { ...example, id: i * 2 + 1, title: `${name}: brief`, body: "", release_at: null },
    { ...example, id: i * 2 + 2, title: `${name}: video`, body: "", release_at: null, url: "https://youtu.be/abcdefghijk" },
  ]);
  const groups = releasedChallenges(rows);
  expect(groups.map(g => g.title)).toEqual(["HomeScore", "MLAI Volunteering", "Pausentry", "Rural Healthcare", "Stone & Chalk"]);
  expect(groups.map(g => g.logo)).toEqual(["la-vie", "mlai", "pausentry", null, "stone-and-chalk"]);
  expect(groups.every(g => g.links.length === 2 && g.links[1].embedUrl?.startsWith("https://www.youtube-nocookie.com/embed/"))).toBe(true);
  expect(releasedChallenges([{ ...rows[8], title: "Stone & Chalk: brief" }, rows[9]])).toHaveLength(1);
});
test("unknown and unavailable siblings cannot weaken release or URL validation", () => {
  const safe = { ...example, title: "Unknown: brief", release_at: null, body: "" };
  const future = { ...safe, id: 2, title: "Unknown: video", release_at: "2099-01-01", url: "https://youtu.be/SEALED12345x" };
  const invalid = { ...future, id: 3, release_at: "invalid" };
  const groups = releasedChallenges([safe, future, invalid]);
  expect(groups).toHaveLength(1); expect(groups[0].logo).toBeNull(); expect(groups[0].links).toHaveLength(1);
  expect(JSON.stringify(groups)).not.toContain("SEALED12345x");
  for (const url of ["javascript:alert(1)", "http://youtube.com/watch?v=abcdefghijk", "https://user:secret@youtu.be/abcdefghijk", "not-a-url"]) {
    expect(releasedChallenges([{ ...safe, url }])[0].links).toEqual([]);
  }
  for (const url of ["https://youtube.com.evil.invalid/watch?v=abcdefghijk", "https://youtube.com/watch?v=bad!"]) {
    expect(releasedChallenges([{ ...safe, url }])[0].links[0].embedUrl).toBeNull();
  }
});
test("unavailable resources fail closed for a guessed direct link", async () => {
  globalThis.fetch = (async input => String(input).endsWith("/auth/me/") ? Response.json({ id: 1 }) : Response.json({}, { status: 503 })) as typeof fetch;
  await expect(resourceLoader({ request: request("resources/1/0"), params: { resourceId: "1", linkIndex: "0" } } as never)).rejects.toMatchObject({ status: 503 });
});
