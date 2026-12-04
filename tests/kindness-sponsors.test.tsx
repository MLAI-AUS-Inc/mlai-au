import { expect, test } from "bun:test";
import { existsSync } from "node:fs";
import { Window } from "happy-dom";
import { renderToStaticMarkup } from "react-dom/server";
import KindnessPage from "../app/components/kindness/KindnessPage";

test("the public Kindness page has linked sponsor credits grouped by role", () => {
  const document = new Window().document;
  document.body.innerHTML = renderToStaticMarkup(<KindnessPage />);
  const section = document.querySelector("#sponsors")!;
  expect(document.querySelector('[aria-label="Chapters"] a[href="#sponsors"]')!.textContent).toContain("Sponsors");
  expect(section.querySelector("h2 .rk-sr")!.textContent).toBe("SPONSORS & PARTNERS");
  expect(section.querySelector("#rk-sponsors-tickets")!.parentElement!.textContent).toContain("John Allsopp");
  expect([...section.querySelectorAll("#rk-sponsors-tools + ul h4")].map(h => h.textContent)).toEqual(["Prune", "Exa", "AutoHand AI"]);
  expect(section.querySelector("#rk-sponsors-venues")!.parentElement!.textContent).toContain("University of Technology Sydney");
  expect([...section.querySelectorAll("#rk-sponsors-community + ul h4")].map(h => h.textContent)).toEqual([
    "Open Build", "UTS Tech Society", "UNSW No Code Society", "Collage Social", "Macquarie AI & Data Science Society",
  ]);
  const cards = [...section.querySelectorAll("li")];
  expect(cards).toHaveLength(13);
  for (const card of cards) {
    const img = card.querySelector("img")!;
    expect(img.alt).toBe("");
    expect(existsSync(new URL(`../public${img.getAttribute("src")}`, import.meta.url))).toBe(true);
    expect(card.querySelector("h4 a")!.getAttribute("href")).toMatch(/^https:\/\//);
    expect(card.querySelector("p")!.textContent!.length).toBeGreaterThan(40);
  }
});
