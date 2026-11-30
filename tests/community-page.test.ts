import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Window } from "happy-dom";
import CommunityPage from "../app/routes/community";
import { memberSignInUrl } from "../app/lib/member-entry";
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { getSitemapEntries } from "../scripts/lib/sitemap";
import { collectRegisteredRoutePaths } from "../scripts/lib/route-inventory";

const repoRoot = join(import.meta.dir, "..");

function source(path: string) {
  return readFileSync(join(repoRoot, path), "utf8");
}

describe("MLAI Chat community entry point", () => {
  test("registers the public route and sitemap entry", () => {
    expect(collectRegisteredRoutePaths(source("app/routes.ts")).has("/community")).toBe(true);
    expect(getSitemapEntries().filter(entry => entry.path === "/community")).toHaveLength(1);
  });

  test("keeps every distribution destination operator-configurable", () => {
    const page = source("app/routes/community.tsx");

    expect(page).toContain("memberSignInUrl()");
    expect(page).toContain("VITE_MLAI_CHAT_DESKTOP_URL");
    expect(page).toContain("VITE_MLAI_CHAT_IOS_URL");
    expect(page).toContain("VITE_MLAI_CHAT_ANDROID_URL");
    const document = new Window().document;
    document.body.innerHTML = renderToStaticMarkup(createElement(CommunityPage));
    expect([...document.querySelectorAll("a")].some(link => link.getAttribute("href") === memberSignInUrl())).toBe(true);
    expect(memberSignInUrl("https://members.example.test")).toBe("https://members.example.test/home");
    expect(page).not.toContain("https://chat.mlai.au/chat");
    expect(page).toContain("signed standalone MLAI Chat release");
  });

  test("states the bridge trust and privacy boundary", () => {
    const page = source("app/routes/community.tsx");

    expect(page).toContain("MLAI Chat is the source of truth");
    expect(page).toContain(
      "Direct messages, private channels, secrets, bot chatter",
    );
    expect(page).toContain("Slack is convenient, but it does not own your MLAI Chat");
    expect(page).toMatch(
      /Your private\s+identity key stays on your device/,
    );
    expect(page).toContain(
      "Block, Square, Builderlab, or public Buzz account",
    );
  });
});
