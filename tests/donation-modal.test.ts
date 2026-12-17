import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Window } from "happy-dom";
import Hero from "../app/components/hero";
import { memberSignInUrl } from "../app/lib/member-entry";
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const repoRoot = join(import.meta.dir, "..");

function source(path: string) {
  return readFileSync(join(repoRoot, path), "utf8");
}

describe("homepage donation modal", () => {
  test("places a Donate action between community entry and Events", () => {
    const hero = source("app/components/hero.tsx");

    expect(hero).toContain('import DonationModal from "~/components/DonationModal"');
    const document = new Window().document;
    document.body.innerHTML = renderToStaticMarkup(createElement(Hero));
    const join = [...document.querySelectorAll("a")].find(link => link.textContent.includes("Join the community"));
    expect(join?.getAttribute("href")).toBe("/join");
    expect(join?.closest("#hero")).not.toBeNull();
    expect(join?.className).toContain("min-h-11");
    expect(join?.className).toContain("focus-visible:outline-2");
    for (let node: Element | null = join ?? null; node; node = node.parentElement) {
      expect(String(node.className)).not.toMatch(/(?:^|\s)(?:hidden|lg:hidden|max-lg:hidden)(?:\s|$)/);
    }
    const login = [...document.querySelectorAll("a")].find(link => link.textContent.includes("Sign into community"));
    expect(login?.getAttribute("href")).toBe(memberSignInUrl());
    expect(hero.indexOf("Join the community")).toBeLessThan(hero.indexOf("Sign into community"));
    expect(hero.indexOf("Sign into community")).toBeLessThan(hero.indexOf("<DonationModal"));
    expect(hero.indexOf("<DonationModal")).toBeLessThan(hero.indexOf("See Events"));
    expect(hero).toContain("lg:grid-cols-[1fr_auto_1fr]");
    expect(hero).toContain('className="relative z-10 grid grid-cols-1');
  });

  test("uses an accessible Headless UI dialog and Stripe's supported buy button", () => {
    const modal = source("app/components/DonationModal.tsx");

    expect(modal).toContain('from "@headlessui/react"');
    expect(modal).toContain("<Dialog");
    expect(modal).toContain("<Dialog.Title");
    expect(modal).toContain("initialFocus={closeButtonRef}");
    expect(modal).toContain('https://js.stripe.com/v3/buy-button.js');
    expect(modal).toContain('React.createElement("stripe-buy-button"');
    expect(modal).toContain('className="flex justify-center"');
    expect(modal).toContain('customElements.whenDefined("stripe-buy-button")');
    expect(modal).toContain("STRIPE_LOAD_TIMEOUT_MS");
    expect(modal).toContain("stripeBuyButtonLoad = undefined");
    expect(modal).toContain("?.remove()");
    expect(modal).toContain("Wish to contribute more than A$10,000?");
    expect(modal).toContain('href="mailto:hi@mlai.au"');
  });

  test("reads only public Vite configuration and handles missing configuration", () => {
    const modal = source("app/components/DonationModal.tsx");
    const exampleEnv = source(".dev.vars.example");

    expect(modal).toContain("import.meta.env.VITE_STRIPE_DONATION_BUY_BUTTON_ID");
    expect(modal).toContain("import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY");
    expect(modal).not.toMatch(/STRIPE_SECRET|process\.env/);
    expect(modal).toContain("/^buy_btn_[A-Za-z0-9]+$/");
    expect(modal).toContain("/^pk_(test|live)_[A-Za-z0-9]+$/");
    expect(modal).toContain("Donations are temporarily unavailable");
    expect(exampleEnv).toContain("VITE_STRIPE_DONATION_BUY_BUTTON_ID=");
    expect(exampleEnv).toContain("VITE_STRIPE_PUBLISHABLE_KEY=");
  });
});
