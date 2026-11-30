import { describe, expect, test } from "bun:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import Volunteers from "../app/routes/volunteers";
import { STEPS, FAQS } from "../app/data/volunteers";
import { memberJoinUrl } from "../app/lib/member-entry";

describe("public recruitment to the existing Volunteer portal", () => {
  test("recruitment actions enter joining with a bounded Volunteer choice", () => {
    const html = renderToStaticMarkup(<Volunteers />);
    expect(html.match(/href="\/join\?intent=volunteer"/g)?.length).toBe(2);
    expect(html).toContain(`href="${memberJoinUrl("volunteer").replaceAll("&", "&amp;")}"`);
    expect(html).toContain("Open Volunteer");
    expect(html).toContain("Prefer Slack? Join the conversation");
  });

  test("opportunities remain expressions of interest rather than task assignments", () => {
    expect(STEPS[0].title).toBe("Join MLAI");
    expect(STEPS[2].body).toContain("does not reserve a shift or assign a task");
    expect(STEPS[3].body).toContain("current review and award rules");
    expect(FAQS.find(row => row.q === "Where do I apply?")?.a).toContain("Volunteer in the member app");
  });
});
