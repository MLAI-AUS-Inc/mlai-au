import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { Window } from "happy-dom";
import KindnessPage from "../app/components/kindness/KindnessPage";
import { facts, meta } from "../app/data/kindness";

function page() {
  const window = new Window();
  window.document.body.innerHTML = renderToStaticMarkup(<KindnessPage />);
  return window.document;
}

test("three attendee tracks show confirmed venues and only confirmed AEDT times", () => {
  const document = page();
  const schedule = document.querySelector("#kindness-schedule")!;
  const tracks = [...schedule.querySelectorAll(".rk-schedule__track")];
  expect(tracks.map(track => track.querySelector("h4")!.textContent)).toEqual(["Sydney", "Melbourne", "Online"]);
  expect(tracks[0].textContent).toContain("UTS Central (Building 2), Level 6, Room 150 (CB02.06.150), 61 Broadway, Ultimo NSW 2007");
  expect(tracks[1].textContent).toContain("Stone & Chalk (MLAI space), 121 King St, Melbourne VIC 3000");
  for (const [index, track] of tracks.entries()) {
    expect([...track.querySelectorAll("time")].map(time => time.getAttribute("datetime"))).toEqual([
      ...(index < 2 ? ["2026-12-04T17:30:00+11:00"] : []),
      "2026-12-04T18:30:00+11:00", "2026-12-05T09:00:00+11:00",
    ]);
    for (const dt of track.querySelectorAll("dt")) expect(dt.textContent).toContain("AEDT");
  }
  for (const track of tracks.slice(0, 2)) {
    expect(track.textContent).toContain("Dinner is provided");
    expect(track.textContent).toContain("Lunch and early dinner");
    expect(track.textContent).toContain("charger");
  }
  expect(tracks[2].textContent).toContain("registered online participants");
  expect(tracks[2].textContent).toContain("Online teams pitch to judges via Google Meet");
  expect(tracks[2].textContent).toContain("working mic and camera");
  expect(tracks[2].querySelector("a")).toBeNull();
  expect(schedule.textContent).not.toMatch(/trivia|workshop|breakfast|submission deadline|winners ceremony|pack.down|TBC/i);
});

test("team formation is scoped in the hero, steps, schedule and FAQ; Friday still includes online", () => {
  const document = page();
  for (const selector of [".rk-where__team", ".rk-schedule__notice", "#faq"]) {
    expect(document.querySelector(selector)!.textContent).toContain("Team formation happens only in person in Sydney and Melbourne");
    expect(document.querySelector(selector)!.textContent).toContain("Online attendees should organise a team beforehand");
  }
  expect(document.querySelector("#run-sheet")!.textContent).toContain("team formation is only in person");
  expect(document.querySelector("#kindness-schedule")!.textContent).toContain("The online briefing and onboarding still happen on Friday");
  expect(document.querySelector("#faq")!.textContent).toContain("Friday is optional if you already have a team");
  expect(document.body.textContent).not.toMatch(/5:45 pm|10:00 am|7:05 pm|7:35 pm|8:05 pm|11:45 am|1:30 pm|2:00 pm|5:15 pm|6:20 pm|find a team|team matching|fully catered/i);
});

test("the separate Monday stage and registration remain, with the finalist travel requirement", () => {
  const document = page();
  expect(document.body.textContent).toContain("Finalists pitch on stage at AI Engineer Sydney on Monday 7 December");
  expect(document.querySelector('.rk-weekend__days time[datetime="2026-12-07"]')).not.toBeNull();
  expect(document.querySelector(".rk-schedule__monday")!.textContent).toContain("At least one person from each finalist team must be in Sydney in person to pitch, including Melbourne and online teams");
  expect(document.querySelector(".rk-schedule__monday")!.textContent).toContain("livestream audience");
  expect(document.querySelectorAll('a[href="https://luma.com/n6q3mp7y"]').length).toBeGreaterThan(0);
  expect(facts.fridayKickoffAt).toBe("2026-12-04T18:30:00+11:00"); // Briefing kickoff, not doors.
  expect(facts.fridayStartAt).toBeNull(); // Do not freeze a relative countdown into the static document.
  expect(document.querySelector("[data-rk-countdown]")).toBeNull();
  expect(meta.description).toContain("Sydney, Melbourne and online");
  expect(document.body.innerHTML).not.toContain("docs.google.com/spreadsheets");
});
