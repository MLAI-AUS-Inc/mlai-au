import { expect, test } from "bun:test";
import { retiredAppResponse } from "../workers/retired-apps";

const chat = "https://chat.mlai.au/";
const pulse = chat + "my-startup/updates?view=new";
const incoming = (path: string, method = "GET") => retiredAppResponse(new Request(new URL(path, "https://mlai.au"), { method }));
test.each([
  ["/platform/login?app=founder-tools&next=/founder-tools", pulse],
  ["/vibe-raising/create-update?email=private", pulse],
  ["/founder-tools/updates/create?companyId=private", pulse],
  ["/platform/login?next=//outside.test&token=private", chat],
  ["/verify-email?token=private", chat],
  ["/platform/dashboard", chat], ["/login", chat], ["/dashboard", chat],
  ["/platform/login?app=admin", "https://ops.mlai.au/login"],
  ["/valley/update/new", pulse], ["/hospital/app/team", "/healthhack"],
  ["/esafety/submit", "/hackathons"], ["/watt-the-hack/dashboard", "/hackathons"],
])("%s hands off without transferring session or query data", (path, expected) => {
  const result = incoming(path)!;
  expect(result.status).toBe(302);
  expect(result.headers.get("Location")).toBe(expected);
  expect(result.headers.get("Referrer-Policy")).toBe("no-referrer");
  expect(result.headers.get("Cache-Control")).toBe("no-store");
  expect(result.headers.has("Set-Cookie")).toBe(false);
});
test("private links are limited to their intended account-link or purchase screen", () => {
  const token = "A".repeat(43);
  const link = "/founder-tools/link-roo?token=" + token;
  expect(incoming(link + "&next=https://outside.test")!.headers.get("Location")).toBe(chat + "my-startup/link-roo?token=" + token);
  for (const invalid of ["https://www.mlai.au" + link, "http://mlai.au" + link, link + "&token=" + token, link + "x"]) {
    const response = incoming(invalid)!;
    expect(response.status).toBe(400);
    expect(response.headers.has("Location")).toBe(false);
  }
  const id = "12345678-1111-2222-aaaa-123456789012";
  expect(incoming("/roo/topup/" + id + "?checkout=success&returnTo=private")!.headers.get("Location")).toBe("/roo/topup#" + id);
});
test("retired actions never execute or redirect their body", () => {
  for (const path of ["/platform/login", "/hospital/app/submit", "/founder-tools/updates/create", "/esafety/team", "/platform/logout"]) {
    expect(incoming(path, "POST")!.status).toBe(410);
    expect(incoming(path, "POST")!.headers.has("Location")).toBe(false);
  }
});
test("only organiser and judge sign-in links remain active for Kindness", () => {
  expect(incoming("/verify-email?token=private&app=kindness&next=/kindness/app/organisers")).toBeNull();
  for (const path of ["/verify-email?token=private&app=watt-the-hack", "/verify-email?token=private&app=KINDNESS", "/verify-email?app=community-chat&token=private"]) {
    expect(incoming(path)!.headers.get("Location")).toBe(chat);
  }
  expect(incoming("/verify-email?token=private&app=kindness", "POST")!.status).toBe(410);
  for (const path of [
    "/kindness/login.data?next=/kindness/app/organisers", "/kindness/logout", "/kindness/logout.data",
    "/kindness/judge/token", "/kindness/app/judging.data", "/kindness/app/organisers",
    "/kindness/app/organisers/schedule", "/kindness/app/organisers/judging.data",
  ]) expect(incoming(path, "POST")).toBeNull();
  for (const path of ["/kindness", "/kindness/wordmark.webp", "/kindness/application", "/kindness/app/organisers", "/kindness/app/organisers/teams.csv", "/kindness/app/organisers/schedule.data", "/kindness/app/organisers/judging", "/kindness/app/judging", "/kindness/judge/token", "/kindness/login?next=%2Fkindness%2Fapp%2Fjudging"]) expect(incoming(path)).toBeNull();
});
test("public landing pages and similar names are untouched", () => {
  for (const path of ["/healthhack", "/founder-tools/start", "/vibe-raising/", "/events", "/articles", "/esafety-guide", "/hospital/application"]) expect(incoming(path)).toBeNull();
});
