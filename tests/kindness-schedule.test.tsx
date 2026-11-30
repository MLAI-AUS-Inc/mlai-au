import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { Window } from "happy-dom";
import KindnessPage from "../app/components/kindness/KindnessPage";
import { facts } from "../app/data/kindness";

function page() {
  const window = new Window();
  window.document.body.innerHTML = renderToStaticMarkup(<KindnessPage />);
  return window.document;
}

test("the public Sydney timetable renders all confirmed activities in order with AEDT instants", () => {
  const document = page();
  const schedule = document.querySelector("#kindness-schedule")!;
  expect(schedule.textContent).toContain("Planned Sydney timetable");
  expect(schedule.textContent).toContain("All times are AEDT and apply to Sydney only");
  expect(schedule.textContent).toContain("Melbourne and online details will be shared through confirmed registration information as announced");
  const days = [...schedule.querySelectorAll(".rk-schedule__day")];
  expect(days).toHaveLength(2);
  const rows = days.map(day => [...day.querySelectorAll(".rk-schedule__entry")].map(row => [
    row.querySelector("dt")!.textContent, row.querySelector("dd")!.textContent,
  ]));
  expect(rows).toEqual([
    [
      ["5:45 pm", "Doors and check-in, welcome and networking"],
      ["6:30 pm", "Trivia"], ["7:05 pm", "Dinner"], ["7:35 pm", "More trivia"],
      ["8:05 pm to 9:00 pm", "Networking and team formation"],
    ],
    [
      ["10:00 am", "Doors and check-in"], ["10:30 am", "Opening and challenge briefing"],
      ["11:00 am", "Final team matching"], ["11:45 am", "Hacking"], ["1:30 pm", "Lunch"],
      ["2:00 pm", "Hacking resumes"], ["5:15 pm", "Semifinal judging"],
      ["6:00 pm", "Break and finalists announced"], ["6:20 pm to 7:00 pm", "Final pitches and judging"],
    ],
  ]);
  for (const [index, day] of days.entries()) {
    const times = [...day.querySelectorAll("time")].map(time => time.getAttribute("datetime")!);
    for (const time of times) expect(time).toMatch(new RegExp(`^2026-12-0${index + 4}T\\d{2}:\\d{2}:00\\+11:00$`));
    expect(times.map(Date.parse)).toEqual(times.map(Date.parse).toSorted((a, b) => a - b));
  }
  expect(schedule.textContent).not.toMatch(/workshop|breakfast|submission deadline|winners ceremony|pack.down|TBC/i);
});

test("the schedule keeps Friday briefs, the separate Monday stage and registration unchanged", () => {
  const document = page();
  expect(document.body.textContent).toContain("Friday night. A for-purpose business tells you what's broken");
  expect(document.body.textContent).toContain("Finalists pitch on stage at AI Engineer Sydney on Monday 7 December");
  expect(document.querySelector('.rk-weekend__days time[datetime="2026-12-07"]')).not.toBeNull();
  expect(document.querySelectorAll('a[href="https://luma.com/n6q3mp7y"]').length).toBeGreaterThan(0);
  expect(facts.fridayStartAt).toBeNull(); // Sydney doors must not become a shared brief-release clock.
  expect(document.body.innerHTML).not.toContain("docs.google.com/spreadsheets");
  expect(document.querySelector(".rk-weekend__days")!.textContent).not.toMatch(/MORNING|ARVO/);
});
