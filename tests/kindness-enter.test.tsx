import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { Window } from "happy-dom";
import KindnessPage from "../app/components/kindness/KindnessPage";

test("the public page leads into the signed-in hackathon area", () => {
  const window = new Window();
  window.document.body.innerHTML = renderToStaticMarkup(<KindnessPage />);
  const first = window.document.querySelector(".rk-top-links a");
  expect(first?.textContent).toContain("ENTER THE HACKATHON");
  expect(first?.getAttribute("href")).toBe("/kindness/app");
  expect(first?.className).toContain("rk-chip--enter");
  expect(first?.hasAttribute("target")).toBe(false);
  expect(window.document.querySelector('a[href="/kindness/app/team"]')?.textContent).toContain("Register your team");
});
