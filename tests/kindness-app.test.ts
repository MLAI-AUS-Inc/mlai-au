import { afterEach, expect, test } from "bun:test";
import {
  backendApiOrigin,
  cookieForBrowser,
  createBackendContext,
  getSessionUser,
  requireUser,
  safeKindnessNext,
} from "../app/lib/kindness-app/backend.server";
import { youtubeEmbedUrl } from "../app/lib/kindness-app/youtube";
import { isInfo, isPdfLink, isReleased } from "../app/lib/kindness-app/resources";
import { isPrivateSearchPath } from "../app/lib/response-indexing-policy";
import { SUBMISSION_DEADLINE, effectiveDeadline, isSubmissionOpen, normaliseVideoLink } from "../app/lib/kindness-app/submissions";

const realFetch = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = realFetch;
});

test.each([
  ["https://youtu.be/dQw4w9WgXcQ", "dQw4w9WgXcQ"],
  ["https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=10s", "dQw4w9WgXcQ"],
  ["https://m.youtube.com/watch?v=dQw4w9WgXcQ", "dQw4w9WgXcQ"],
  ["https://youtube.com/shorts/dQw4w9WgXcQ", "dQw4w9WgXcQ"],
  ["https://www.youtube.com/embed/dQw4w9WgXcQ", "dQw4w9WgXcQ"],
])("embeds unlisted YouTube link %s", (link, id) => {
  expect(youtubeEmbedUrl(link)).toBe(`https://www.youtube-nocookie.com/embed/${id}?rel=0`);
});

test("leaves other links and junk alone", () => {
  for (const link of [null, "", "not a url", "https://vimeo.com/123456", "javascript:alert(1)", "https://youtube.com/watch?v=<script>", "https://evil.test/youtu.be/dQw4w9WgXcQ"]) {
    expect(youtubeEmbedUrl(link)).toBeNull();
  }
});

test("sign-in returns only to the signed-in area", () => {
  expect(safeKindnessNext("/kindness/app/team")).toBe("/kindness/app/team");
  expect(safeKindnessNext("/kindness/app?x=1")).toBe("/kindness/app?x=1");
  for (const bad of [null, "", "/", "//evil.test", "https://evil.test/kindness/app", "/kindness/application", "/kindness/app\\evil", "/kindness"]) {
    expect(safeKindnessNext(bad)).toBe("/kindness/app");
  }
});

test("talks to the production API from mlai.au and localhost API in dev", () => {
  expect(backendApiOrigin("https://mlai.au/kindness/app", "http://override")).toBe("https://api.mlai.au");
  expect(backendApiOrigin("http://localhost:5173/kindness/app", "")).toBe("http://localhost:8000");
  expect(backendApiOrigin("http://localhost:5173/kindness/app", "http://127.0.0.1:9000/")).toBe("http://127.0.0.1:9000");
});

test("forwards only the session cookies", () => {
  const ctx = createBackendContext(new Request("https://mlai.au/kindness/app", {
    headers: { Cookie: "_ga=tracker; access_token=a1; other=x; refresh_token=r1" },
  }));
  expect(ctx.cookie).toBe("access_token=a1; refresh_token=r1");
});

test("localhost cookies drop Secure and the shared domain", () => {
  const cookie = "access_token=a; Domain=.mlai.au; Secure; HttpOnly; SameSite=None; Path=/";
  expect(cookieForBrowser(cookie, true)).toBe("access_token=a; HttpOnly; SameSite=Lax; Path=/");
  expect(cookieForBrowser(cookie, false)).toBe(cookie);
});

test("an expired access token is refreshed once and the new cookies reach the browser", async () => {
  const calls: { url: string; cookie: string | null; method: string }[] = [];
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input);
    const headers = new Headers(init?.headers);
    calls.push({ url, cookie: headers.get("Cookie"), method: init?.method || "GET" });
    if (url.endsWith("/auth/token/refresh/")) {
      const response = new Response("{}", { status: 200 });
      response.headers.append("Set-Cookie", "access_token=fresh; Domain=.mlai.au; Secure; HttpOnly; Path=/");
      response.headers.append("Set-Cookie", "refresh_token=rotated; Domain=.mlai.au; Secure; HttpOnly; Path=/");
      response.headers.append("Set-Cookie", "sessionid=django; HttpOnly; Path=/");
      return response;
    }
    if (headers.get("Cookie")?.includes("access_token=fresh")) {
      return Response.json({ id: 7, email: "kind@example.com", first_name: "Kind" });
    }
    return Response.json({ detail: "expired" }, { status: 401 });
  }) as typeof fetch;

  const ctx = createBackendContext(new Request("https://mlai.au/kindness/app", {
    headers: { Cookie: "access_token=stale; refresh_token=old" },
  }));
  const user = await getSessionUser(ctx);

  expect(user?.id).toBe(7);
  expect(calls.map(call => call.url)).toEqual([
    "https://api.mlai.au/api/v1/auth/me/",
    "https://api.mlai.au/api/v1/auth/token/refresh/",
    "https://api.mlai.au/api/v1/auth/me/",
  ]);
  expect(calls[1].method).toBe("POST");
  expect(calls[2].cookie).toBe("access_token=fresh; refresh_token=rotated");
  expect(ctx.setCookies).toHaveLength(2);
  expect(ctx.setCookies.some(cookie => cookie.startsWith("sessionid="))).toBe(false);
});

test("signed-out visitors go to the kindness login with their page kept", async () => {
  globalThis.fetch = (async () => Response.json({ detail: "no" }, { status: 401 })) as unknown as typeof fetch;
  const noCookies = new Request("https://mlai.au/kindness/app/briefs");
  let thrown: unknown;
  try {
    await requireUser(noCookies);
  } catch (error) {
    thrown = error;
  }
  expect(thrown).toBeInstanceOf(Response);
  const response = thrown as Response;
  expect(response.status).toBe(302);
  expect(response.headers.get("Location")).toBe("/kindness/login?next=%2Fkindness%2Fapp%2Fbriefs");
  expect(response.headers.get("Cache-Control")).toBe("private, no-store");
});

test("the signed-in area is never indexed, but the public page is", () => {
  for (const path of ["/kindness/app", "/kindness/app/team", "/kindness/login", "/kindness/logout", "/verify-email"]) {
    expect(isPrivateSearchPath(path)).toBe(true);
  }
  expect(isPrivateSearchPath("/kindness")).toBe(false);
});

test("release times decide what counts as released", () => {
  const now = Date.parse("2026-12-04T20:00:00+11:00");
  expect(isReleased({ release_at: null }, now)).toBe(true);
  expect(isReleased({ release_at: "2026-12-04T19:59:59+11:00" }, now)).toBe(true);
  expect(isReleased({ release_at: "2026-12-04T20:00:01+11:00" }, now)).toBe(false);
  expect(isInfo({ category: "Schedule" })).toBe(true);
  expect(isInfo({ category: "brief" })).toBe(false);
});

test("PDF links are recognised, including private storage links", () => {
  expect(isPdfLink("https://firebasestorage.googleapis.com/v0/b/bucket/o/generic-hackathons%2Fkindness%2Fresources%2Fabc%2Fpausentry.pdf?alt=media&token=t")).toBe(true);
  expect(isPdfLink("https://example.com/brief.PDF")).toBe(true);
  for (const link of [null, "", "https://youtu.be/abc", "not a url", "https://example.com/pdf"]) expect(isPdfLink(link)).toBe(false);
});

test("submissions close at 3pm AEDT on Saturday 5 Dec", () => {
  const deadline = Date.parse("2026-12-05T04:00:00Z");
  expect(isSubmissionOpen(SUBMISSION_DEADLINE, deadline - 1)).toBe(true);
  expect(isSubmissionOpen(SUBMISSION_DEADLINE, deadline)).toBe(false);
  expect(isSubmissionOpen(SUBMISSION_DEADLINE, deadline + 60_000)).toBe(false);
});

test("an admin-set deadline overrides the 3pm fallback", () => {
  expect(effectiveDeadline(null)).toBe(SUBMISSION_DEADLINE);
  expect(effectiveDeadline("")).toBe(SUBMISSION_DEADLINE);
  expect(effectiveDeadline("garbage")).toBe(SUBMISSION_DEADLINE);
  const extended = "2026-12-05T04:30:00Z"; // 3:30pm AEDT
  expect(effectiveDeadline(extended)).toBe(extended);
  const at315 = Date.parse("2026-12-05T04:15:00Z");
  expect(isSubmissionOpen(effectiveDeadline(extended), at315)).toBe(true);
  expect(isSubmissionOpen(effectiveDeadline(null), at315)).toBe(false);
});

test("accepts shareable video links and rejects junk", () => {
  expect(normaliseVideoLink(" https://youtu.be/dQw4w9WgXcQ ")).toBe("https://youtu.be/dQw4w9WgXcQ");
  expect(normaliseVideoLink("https://drive.google.com/file/d/abc/view?usp=sharing")).toBe(
    "https://drive.google.com/file/d/abc/view?usp=sharing",
  );
  for (const bad of [null, "", "youtu.be/abc", "javascript:alert(1)", "ftp://example.com/v.mp4", "https://localhost/x", `https://example.com/${"a".repeat(200)}`]) {
    expect(normaliseVideoLink(bad)).toBeNull();
  }
});
