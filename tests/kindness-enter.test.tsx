import { createMemoryRouter, RouterProvider } from "react-router";
import KindnessAppLayout from "../app/routes/kindness.app";
import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { Window } from "happy-dom";
import KindnessPage from "../app/components/kindness/KindnessPage";
import { meta } from "../app/data/kindness";
import { PUBLIC_DOCUMENTS } from "../app/lib/public-documents";

test("the public recap thanks the community and lists only team names in showcase order", () => {
  const document = new Window().document;
  document.body.innerHTML = renderToStaticMarkup(<KindnessPage />);
  expect(document.querySelector("h1")?.textContent).toBe("Thank you!");
  for (const role of ["participants", "volunteers", "mentors", "judges", "partners"]) {
    expect(document.body.textContent).toContain(role);
  }
  expect([...document.querySelectorAll("ul li")].map(li => li.textContent)).toEqual([
    "More Hacks Less Yachts", "Fable and Astra", "The Silk Road Squad",
  ]);
  expect([...document.querySelectorAll("a")].map(a => a.getAttribute("href"))).toEqual([
    "https://youtu.be/foA3Iio0Uzs?t=6965", "/",
  ]);
  expect(document.querySelector("a")?.textContent).toBe("Watch the finalist pitches at AI Engineer Sydney");
  expect(document.body.textContent).toContain("starts at Dr Sam’s introduction");
  expect(document.querySelector("ol, form, button, iframe, video, embed, object")).toBeNull();
  expect(document.body.textContent + meta.title + meta.description).not.toMatch(/ticket|register|join|submit|portal|brief|@|score|winner|first|second|third/i);
  expect(meta.title).toContain("2026 finalists");
  expect([...PUBLIC_DOCUMENTS].filter(path => path.startsWith("/kindness"))).toEqual(["/kindness"]);
});

test("the retained event layout links only to the recap and authorised screens", () => {
  const router = createMemoryRouter([
    { id: "layout", path: "/kindness/app/organisers", Component: KindnessAppLayout },
  ], {
    initialEntries: ["/kindness/app/organisers"],
    hydrationData: { loaderData: { layout: { name: "Fixture", isStaff: true, isJudge: true } } },
  });
  const document = new Window().document;
  document.body.innerHTML = renderToStaticMarkup(<RouterProvider router={router} />);
  expect([...document.querySelectorAll("a")].map(a => a.getAttribute("href"))).toEqual([
    "/kindness", "/kindness/app/judging", "/kindness/app/organisers",
  ]);
  expect(document.querySelector("form")?.getAttribute("action")).toBe("/kindness/logout");
  router.dispose();
});
