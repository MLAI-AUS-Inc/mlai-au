import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Window } from "happy-dom";
import { createStaticHandler, createStaticRouter, StaticRouterProvider } from "react-router";
import { describe, expect, test } from "bun:test";
import {
  canonicalJoinPath,
  memberJoinUrl,
  memberSignInUrl,
  normalizeMemberJoinIntent,
} from "../app/lib/member-entry";
import Join, { headers, loader } from "../app/routes/join";

const origin = "https://127.0.0.1:14420";

describe("public to member entry contract", () => {
  test.each([
    ["explore", "/home", "explore"],
    ["learn", "/home", "learn"],
    ["volunteer", "/volunteer", "explore"],
    ["startup", "/my-startup", "startup"],
  ])("%s keeps a fixed app path through the existing sign-in gate", (choice, path, intent) => {
    const url = new URL(memberJoinUrl(choice, origin));
    expect(url.origin).toBe(origin);
    expect(url.pathname).toBe(path);
    expect([...url.searchParams]).toEqual([["intent", intent]]);
  });

  test.each([null, "https://evil.test", "//evil.test", "/my-startup?company=123", "%2Fvolunteer", "__proto__", "constructor", "STARTUP"])("unknown input %s cannot select a redirect or tenant", input => {
    expect(normalizeMemberJoinIntent(input)).toBe("explore");
    expect(memberJoinUrl(input, origin)).toBe(`${origin}/home?intent=explore`);
  });

  test("existing members enter Home without a startup-creation instruction", () => {
    expect(memberSignInUrl(origin)).toBe(`${origin}/home`);
    expect(memberJoinUrl("startup", "https://chat.mlai.au/")).toBe("https://chat.mlai.au/my-startup?intent=startup");
  });

  test.each(["javascript:alert(1)", "http://external.test", "https://user:password@chat.mlai.au", "https://chat.mlai.au/path", "https://chat.mlai.au/?token=secret", "https://chat.mlai.au/#fragment"])("invalid configured member base fails closed: %s", configured => {
    expect(() => memberSignInUrl(configured)).toThrow();
  });

  test("loopback HTTP is available for deliberate development configuration", () => {
    expect(memberSignInUrl("http://localhost:14420/")).toBe("http://localhost:14420/home");
  });
});

describe("public join request normalization", () => {
  test("known choices render without requesting signup or creating records", () => {
    for (const intent of ["learn", "startup", "volunteer"] as const) {
      expect(loader({ request: new Request(`https://mlai.au/join?intent=${intent}`) })).toEqual({ selectedIntent: intent });
    }
    expect(loader({ request: new Request("https://mlai.au/join") })).toEqual({ selectedIntent: "explore" });
  });

  test.each([
    ["?next=https://evil.test&email=private%40example.test", "/join"],
    ["?intent=volunteer&access_token=secret", "/join?intent=volunteer"],
    ["?intent=unknown", "/join"],
    ["?intent=startup&intent=volunteer", "/join?intent=startup"],
    ["?intent=explore", "/join"],
  ])("drops unsupported inputs before rendering: %s", (query, target) => {
    let result: unknown;
    try { loader({ request: new Request(`https://mlai.au/join${query}`) }); }
    catch (response) { result = response; }
    expect(result).toBeInstanceOf(Response);
    const response = result as Response;
    expect(response.status).toBe(302);
    expect(response.headers.get("Location")).toBe(target);
    expect(response.headers.get("Cache-Control")).toBe("no-store");
    expect(response.headers.get("Referrer-Policy")).toBe("no-referrer");
  });

  test("canonical entry and render headers do not cache account entry", () => {
    expect(canonicalJoinPath("explore")).toBe("/join");
    expect(headers()["Cache-Control"]).toBe("no-store");
  });

  test("Continue to MLAI opens the Chat email gate and members can still sign in", async () => {
    const routes = [{ path: "/join", Component: Join, loader }];
    const handler = createStaticHandler(routes);
    const context = await handler.query(new Request("https://mlai.au/join"));
    if (context instanceof Response) throw new Error(`unexpected redirect to ${context.headers.get("Location")}`);
    const html = renderToStaticMarkup(createElement(StaticRouterProvider, {
      router: createStaticRouter(routes, context),
      context,
    }));
    const document = new Window().document;
    document.body.innerHTML = html;
    const continueLink = [...document.querySelectorAll("a")].find(link => link.textContent?.includes("Continue to MLAI"));
    const signIn = [...document.querySelectorAll("a")].find(link => link.textContent?.includes("Member sign in"));
    expect(continueLink?.getAttribute("href")).toBe(memberJoinUrl("explore"));
    expect(memberJoinUrl("explore")).toBe("https://chat.mlai.au/home?intent=explore");
    expect(signIn?.getAttribute("href")).toBe(memberSignInUrl());
  });
});

test("the homepage reflects the current Chat session and preserves focus during delayed updates", async () => {
  const child = Bun.spawn([process.execPath, "tests/fixtures/community-home-session.tsx"], {
    stdout: "pipe", stderr: "pipe",
  });
  const [stderr, exit] = await Promise.all([new Response(child.stderr).text(), child.exited]);
  expect({ exit, stderr }).toEqual({ exit: 0, stderr: "" });
});
