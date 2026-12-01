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
      ...(index < 2 ? ["2026-12-04T17:30:00+11:00", "2026-12-04T18:30:00+11:00"] : []),
      "2026-12-05T09:00:00+11:00", "2026-12-05T09:30:00+11:00",
    ]);
    for (const dt of track.querySelectorAll("dt")) expect(dt.textContent).toContain("AEDT");
  }
  for (const track of tracks.slice(0, 2)) {
    expect(track.textContent).toContain("Dinner is provided");
    expect(track.textContent).toContain("Lunch and early dinner");
    expect(track.textContent).toContain("charger");
  }
  expect(tracks[2].textContent).toContain("registered online participants");
  expect(tracks[2].textContent).toContain("Every team pitches its semi-final on Google Meet");
  expect(tracks[2].textContent).toContain("working mic and camera");
  expect(tracks[2].querySelector("a")).toBeNull();
  for (const track of tracks) {
    expect(track.textContent).toContain("3-minute pitch followed by 4–5 minutes of questions");
    expect(track.textContent).toContain("three winning teams announced on the day");
  }
  expect(schedule.textContent).not.toMatch(/trivia|workshop|breakfast|submission deadline|winners ceremony|pack.down|TBC/i);
});

test("virtual ticket guidance preserves the approved wording, emphasis and usable email link", () => {
  const document = page();
  const notice = document.querySelector("#kindness-virtual-tickets")!;
  expect(notice.querySelector("h4")!.textContent).toBe("Virtual tickets & team formation");
  expect([...notice.querySelectorAll("p")].map(p => p.textContent)).toEqual([
    "Team formation on Friday 4 Dec is in person only, in Sydney or Melbourne. There’s no online team formation.",
    "If you need help finding a team, email us at yana@mlai.au before Friday team formation. Any remaining team gaps will be sorted on Saturday morning.",
    "Challenges are revealed at the end of team formation on Friday night, so you can start working on them straight away.",
  ]);
  expect([...notice.querySelectorAll("strong")].map(el => el.textContent)).toEqual([
    "in person only", "yana@mlai.au", "Friday team formation", "Challenges are revealed at the end of team formation on Friday night",
  ]);
  const email = notice.querySelector("a")!;
  expect(email.getAttribute("href")).toBe("mailto:yana@mlai.au");
  expect(email.textContent).toBe("yana@mlai.au");
  expect(email.hasAttribute("target")).toBe(false);
  expect(notice.textContent).not.toMatch(/[\[\]]|\d:\d{2}/);
});

test("Friday is in person only while reveals and virtual team help remain available", () => {
  const document = page();
  expect(document.querySelector(".rk-where__team")!.textContent).toContain("in person only, in Sydney or Melbourne");
  expect(document.querySelector("#run-sheet")!.textContent).toContain("challenges are revealed at the end of team formation");
  const kickoff = document.querySelector('#run-sheet time[datetime="2026-12-04T18:30:00+11:00"]')!;
  expect(kickoff.closest("li")!.textContent).toContain("Friday night: get onboarded");
  for (const selector of ["#briefs", "#what-you-do", "#faq", ".rk-schedule__track"]) {
    expect(document.querySelector(selector)!.textContent).toContain("Challenges are revealed at the end of team formation on Friday night");
  }
  expect(document.querySelector("#kindness-schedule")!.textContent).toContain("There is no online program on Friday");
  expect(document.querySelector("#faq")!.textContent).toContain("Any remaining team gaps will be sorted on Saturday morning");
  expect(document.querySelector("#faq")!.textContent).toContain("Friday attendance is optional if you already have a team");
  expect(document.body.textContent).not.toMatch(/organise a team beforehand|Friday night: hear the briefs|We open them together|Hear challenge briefs, get onboarded|5:45 pm|10:00 am|7:05 pm|7:35 pm|8:05 pm|11:45 am|1:30 pm|2:00 pm|5:15 pm|6:20 pm|team matching|fully catered/i);
});

test("Saturday judging and Monday winning videos replace live conference pitches without changing registration", () => {
  const document = page();
  expect(document.body.textContent).toContain("Their videos are shown on stage at AI Engineer Sydney on Monday 7 December");
  expect(document.querySelector('.rk-weekend__days time[datetime="2026-12-07"]')).not.toBeNull();
  expect(document.querySelector(".rk-schedule__monday")!.textContent).toContain("No one needs to travel to Sydney");
  expect(document.querySelector(".rk-schedule__monday")!.textContent).toContain("livestream audience");
  expect(document.querySelectorAll('a[href="https://luma.com/n6q3mp7y"]').length).toBeGreaterThan(0);
  expect(facts.fridayKickoffAt).toBe("2026-12-04T18:30:00+11:00"); // Onboarding kickoff, not the challenge reveal.
  expect(facts.fridayStartAt).toBeNull(); // Do not freeze a relative countdown into the static document.
  expect(document.querySelector("[data-rk-countdown]")).toBeNull();
  expect(meta.description).toContain("Sydney, Melbourne and online");
  expect(document.body.innerHTML).not.toContain("docs.google.com/spreadsheets");
  expect(document.body.textContent).toContain("record a short video on Sunday");
  expect(document.body.textContent).toContain("Winners who can be in Sydney are welcome to attend");
  expect(document.body.textContent).not.toMatch(/finalists pitch|every finalist|must be in Sydney|grand final|online onboarding|in person or online\. Challenges/i);
  expect(document.querySelector('a[href="/kindness/app/team"]')).not.toBeNull();
});


test("FAQ consolidates attendee guidance without widening ticket or timing promises", () => {
  const document = page();
  const cards = [...document.querySelectorAll("#faq details")];
  const questions = cards.map(card => card.querySelector(".rk-qa__text")!.textContent);
  expect(new Set(questions).size).toBe(questions.length);
  const answer = (question: string) => cards.find(card => card.querySelector(".rk-qa__text")!.textContent === question)!;
  expect(answer("When and where is it?").textContent).toContain(facts.venues.sydney);
  expect(answer("When and where is it?").textContent).toContain(facts.venues.melbourne);
  const team = answer("Do I need a team?");
  expect(team.textContent).toContain("up to six people");
  expect(team.textContent).toContain("Solo participation is allowed");
  expect(team.textContent).toContain("before Friday team formation");
  expect(team.querySelector('a[href="mailto:yana@mlai.au"]')).not.toBeNull();
  expect(answer("Do I need to attend Friday?").textContent).toContain("briefs will be emailed at the end of the night");
  const tickets = answer("What does it cost, and does everyone need a ticket?");
  expect(tickets.textContent).toContain("Every teammate must register separately");
  expect(tickets.textContent).toContain("current availability or waitlist status");
  expect(tickets.textContent).toContain("no plus-ones");
  expect(tickets.querySelector('a[href="https://luma.com/n6q3mp7y"]')).not.toBeNull();
  expect(answer("Can I join remotely or from overseas?").textContent).toContain("joining details will be emailed before Friday");
  const pitch = answer("How do teams pitch?");
  expect(pitch.textContent).toContain("around 3 pm and finals around 5 pm");
  expect(pitch.textContent).toContain("approximate times, not assigned slots");
  expect(pitch.textContent).toContain("3-minute pitch followed by 4–5 minutes of questions");
  expect(pitch.querySelector("time")).toBeNull();
  const winners = answer("What happens after Saturday?");
  expect(winners.textContent).toContain("If you win and happen to be in Sydney, you get a free conference ticket");
  expect(winners.textContent).toContain("No one needs to travel to Sydney");
  expect(answer("Are there tool credits?").textContent).toContain("Exa, Prune and Autohand");
  expect(answer("Are there tool credits?").querySelector("a")).toBeNull();
  expect(answer("What food is provided?").textContent).toContain("Reply to your event email");
  expect(answer("What if I booked the wrong city or cannot attend?").textContent).toContain("cancel your registration on Luma");
  expect(answer("What should I bring?").textContent).toContain("working microphone and camera");
  expect(document.querySelector('script[type="application/ld+json"]')).toBeNull(); // This route has no separate FAQ schema to drift.
});
