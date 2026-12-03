import { afterEach, expect, test } from "bun:test";
import {
  isLocation,
  isoToSydneyLocal,
  locationLabel,
  shiftDeadline,
  shiftLabel,
  sydneyLocalToIso,
} from "../app/lib/kindness-app/organisers";
import { teamsCsv } from "../app/routes/kindness.app.organisers.teams-csv";
import { loader as layoutLoader } from "../app/routes/kindness.app";

const realFetch = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = realFetch;
});

test("Sydney wall time converts to the exact instant, in summer and winter", () => {
  expect(sydneyLocalToIso("2026-12-05T15:00")).toBe("2026-12-05T04:00:00.000Z"); // AEDT, UTC+11
  expect(sydneyLocalToIso("2026-07-01T09:30")).toBe("2026-06-30T23:30:00.000Z"); // AEST, UTC+10
  expect(isoToSydneyLocal("2026-12-05T04:00:00Z")).toBe("2026-12-05T15:00");
  expect(isoToSydneyLocal("2026-12-05T15:00:00+11:00")).toBe("2026-12-05T15:00");
});

test("bad exact times are refused", () => {
  for (const bad of ["", "2026-12-05", "2026-02-30T10:00", "2026-12-05T24:00", "tomorrow"]) {
    expect(sydneyLocalToIso(bad)).toBeNull();
  }
});

test("deadline shifts move by whole minutes", () => {
  expect(shiftDeadline("2026-12-05T04:00:00Z", 15)).toBe("2026-12-05T04:15:00.000Z");
  expect(shiftDeadline("2026-12-05T15:00:00+11:00", -30)).toBe("2026-12-05T03:30:00.000Z");
  expect(shiftLabel(30)).toBe("+30 min");
  expect(shiftLabel(-15)).toBe("−15 min");
});

test("only the three locations are accepted", () => {
  expect(["sydney", "melbourne", "virtual"].every(isLocation)).toBe(true);
  expect(isLocation("perth")).toBe(false);
  expect(isLocation("Sydney")).toBe(false);
  expect(locationLabel("virtual")).toBe("Virtual");
  expect(locationLabel(null)).toBe("Not chosen");
});

test("team CSV quotes commas and blocks spreadsheet formulas", () => {
  const csv = teamsCsv({
    participants: { with_location: 1, by_location: {}, without_team: 0 },
    teams: [
      {
        id: 1,
        team_name: "Kind, Coders",
        code: "KQMWRT",
        created_at: "",
        member_count: 1,
        pending_requests: 0,
        members: [{ id: 1, full_name: "=HYPERLINK(1)", email: "a@example.com", role: "leader", location: "sydney" }],
      },
    ],
  });
  expect(csv).toBe(
    'Team,Code,Name,Email,Role,Location\r\n"Kind, Coders",KQMWRT,\'=HYPERLINK(1),a@example.com,leader,Sydney\r\n',
  );
});

function mockBackend(user: object, participant: Response) {
  globalThis.fetch = (async (input: RequestInfo | URL) => {
    const url = String(input);
    if (url.endsWith("/auth/me/")) return Response.json(user);
    if (url.endsWith("/app/me/")) return participant.clone();
    return Response.json(null);
  }) as typeof fetch;
}

const request = (path: string) =>
  new Request(`http://localhost${path}`, { headers: { Cookie: "access_token=fixture" } });

async function layout(path: string) {
  try {
    return await layoutLoader({ request: request(path), params: {}, context: {} } as never);
  } catch (thrown) {
    return thrown as Response;
  }
}

test("participants without a location are sent to choose one first", async () => {
  mockBackend({ id: 1, email: "p@example.com" }, Response.json({ location: null }));
  const response = (await layout("/kindness/app/briefs")) as Response;
  expect(response.status).toBe(302);
  expect(response.headers.get("Location")).toBe("/kindness/app/location?next=%2Fkindness%2Fapp%2Fbriefs");
});

test("the location page itself, organisers and backend outages are not held up", async () => {
  mockBackend({ id: 1, email: "p@example.com" }, Response.json({ location: null }));
  expect((await layout("/kindness/app/location")) instanceof Response).toBe(false);
  mockBackend({ id: 2, email: "s@example.com", is_staff: true }, Response.json({ location: null }));
  expect((await layout("/kindness/app")) instanceof Response).toBe(false);
  mockBackend({ id: 1, email: "p@example.com" }, Response.json({ error: "Not found" }, { status: 404 }));
  expect((await layout("/kindness/app")) instanceof Response).toBe(false);
});

test("participants with a location carry on", async () => {
  mockBackend({ id: 1, email: "p@example.com" }, Response.json({ location: "melbourne" }));
  const result = (await layout("/kindness/app/team")) as { data: { location: string } };
  expect(result.data.location).toBe("melbourne");
});
