import { afterEach, expect, test } from "bun:test";
import { loader as pitchLoader, pitchView } from "../app/routes/kindness.app.pitch";
import { loader as submitLoader } from "../app/routes/kindness.app.submit";
import { isMeetingLink, parseRoomRows } from "../app/lib/kindness-app/organisers";
import { teamsCsv } from "../app/routes/kindness.app.organisers.teams-csv";
import { scheduleGrid } from "../app/lib/kindness-app/schedule-grid";
import { linkParts } from "../app/lib/kindness-app/linkify";

const realFetch = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = realFetch;
});

const ZOOM = "https://zoom.us/j/123456789?pwd=SECRET";
const published = {
  published: true as const,
  room: { name: "Room 2", url: ZOOM },
  pitch_at: "2026-12-05T02:16:00Z",
  order: 3,
  room_size: 6,
  minutes: 8,
};

test("pitch view: no team, not released, released", () => {
  expect(pitchView(null, null)).toEqual({ state: "no_team" });
  expect(pitchView("Kind Coders", { published: false })).toEqual({ state: "unpublished", teamName: "Kind Coders" });
  // Pitch API missing (not deployed yet) reads as not released, not as "join a team".
  expect(pitchView("Kind Coders", null)).toEqual({ state: "unpublished", teamName: "Kind Coders" });
  expect(pitchView("Kind Coders", published)).toEqual({
    state: "published",
    teamName: "Kind Coders",
    roomName: "Room 2",
    roomUrl: ZOOM,
    pitchAt: "2026-12-05T02:16:00Z",
    order: 3,
    roomSize: 6,
    minutes: 8,
  });
});

function backend(routes: Record<string, () => Response>) {
  globalThis.fetch = (async (input: RequestInfo | URL) => {
    const path = new URL(String(input)).pathname;
    if (path.endsWith("/auth/me/")) return Response.json({ id: 1, email: "a@example.com" });
    for (const [suffix, respond] of Object.entries(routes)) if (path.endsWith(suffix)) return respond();
    return Response.json({ error: "No fixture route" }, { status: 404 });
  }) as typeof fetch;
}

const request = () => new Request("http://localhost/kindness/app/pitch", { headers: { Cookie: "access_token=fixture" } });
const run = async () => (await pitchLoader({ request: request(), params: {}, context: {} } as never)) as unknown as { data: { view: { state: string }; hasTeam: boolean } };

test("pitch loader hides the Zoom link until published", async () => {
  backend({ "/app/team/": () => Response.json({ team_name: "Kind Coders" }), "/app/team/pitch/": () => Response.json({ published: false }) });
  const result = await run();
  expect(result.data.view.state).toBe("unpublished");
  expect(JSON.stringify(result.data)).not.toContain("zoom.us");
  expect(result.data.hasTeam).toBe(true);
});

test("pitch loader shows the slot once published", async () => {
  backend({ "/app/team/": () => Response.json({ team_name: "Kind Coders" }), "/app/team/pitch/": () => Response.json(published) });
  const result = await run();
  expect(result.data.view).toMatchObject({ state: "published", roomUrl: ZOOM, order: 3 });
});

test("pitch loader: no team, missing pitch API and backend outage", async () => {
  backend({ "/app/team/": () => Response.json(null) });
  expect((await run()).data.view.state).toBe("no_team");
  backend({ "/app/team/": () => Response.json({ team_name: "Kind Coders" }) });
  expect((await run()).data.view.state).toBe("unpublished");
  backend({ "/app/team/": () => Response.json({ error: "down" }, { status: 502 }) });
  expect((await run()).data.view.state).toBe("failed");
});

test("old Submit links go to the pitch page", () => {
  const response = submitLoader() as Response;
  expect(response.status).toBe(302);
  expect(response.headers.get("Location")).toBe("/kindness/app/pitch");
});

function form(entries: Record<string, string>) {
  const data = new FormData();
  for (const [key, value] of Object.entries(entries)) data.set(key, value);
  return data;
}

test("room rows: links only, lettered A, B, C in order, ids kept", () => {
  expect(
    parseRoomRows(
      form({
        room_id_0: "7",
        room_url_0: " https://zoom.us/j/1 ",
        room_location_0: "sydney",
        room_location_2: "perth",
        room_url_2: "https://zoom.us/j/3",
        room_id_5: "9",
        room_url_5: "https://us02web.zoom.us/j/2?pwd=x",
      }),
    ),
  ).toEqual({
    rooms: [
      { id: 7, name: "Room A", url: "https://zoom.us/j/1", location: "sydney" },
      { name: "Room B", url: "https://zoom.us/j/3", location: "virtual" },
      { id: 9, name: "Room C", url: "https://us02web.zoom.us/j/2?pwd=x", location: "virtual" },
    ],
  });
  expect(parseRoomRows(form({}))).toEqual({ error: "Add at least one Zoom link." });
  expect(parseRoomRows(form({ room_url_0: "https://zoom.us/j/1", room_url_1: "zoom.us/j/1" }))).toEqual({
    error: "Room B needs a full Zoom link starting with https://",
  });
  const twelve: Record<string, string> = {};
  for (let i = 0; i < 21; i++) twelve[`room_url_${i}`] = `https://zoom.us/j/${i}`;
  const parsed = parseRoomRows(form(twelve));
  expect("rooms" in parsed && parsed.rooms.map(room => room.name).at(-1)).toBe("Room T");
});

test("meeting links must be https without credentials", () => {
  expect(isMeetingLink("https://zoom.us/j/1")).toBe(true);
  for (const bad of ["http://zoom.us/j/1", "javascript:alert(1)", "https://user:pw@zoom.us/j/1", "https://localhost/x", "nope"]) {
    expect(isMeetingLink(bad)).toBe(false);
  }
});

test("team CSV includes each team's pitch slot", () => {
  const csv = teamsCsv({
    participants: { with_location: 0, by_location: {}, without_team: 0 },
    teams: [
      {
        id: 1,
        team_name: "Kind Coders",
        code: "KQMWRT",
        created_at: "",
        member_count: 1,
        pending_requests: 0,
        pitch: { room_id: 3, room_name: "Room 2", pitch_at: "2026-12-05T02:16:00Z", order: 3 },
        members: [{ id: 1, full_name: "Alice", email: "a@example.com", role: "leader", location: "virtual" }],
      },
    ],
  });
  const row = csv.split("\r\n")[1];
  expect(row).toContain("Kind Coders,KQMWRT,Room 2,");
  expect(row).toMatch(/1:16\s*pm/i);
  expect(row).toContain(",3,Alice,a@example.com,leader,Virtual");
});

test("schedule grid lays teams out by time and room", () => {
  const team = (id: number, room_id: number | null, pitch_at: string | null) => ({
    id,
    team_name: `T${id}`,
    member_count: 1,
    members: [{ id, full_name: `P${id}`, leader: true }],
    location: "sydney",
    pitch: room_id && pitch_at ? { room_id, room_name: `R${room_id}`, pitch_at, order: 1 } : null,
  });
  const grid = scheduleGrid({
    published: false,
    minutes: 8,
    rooms: [
      { id: 1, name: "R1", url: "https://zoom.us/j/1", location: "sydney" },
      { id: 2, name: "R2", url: "https://zoom.us/j/2", location: "virtual" },
    ],
    teams: [
      team(1, 1, "2026-12-05T02:08:00Z"),
      team(2, 2, "2026-12-05T02:00:00Z"),
      team(3, 1, "2026-12-05T02:00:00Z"),
      team(4, null, null),
    ],
  });
  expect(grid.rows.map(row => row.at)).toEqual(["2026-12-05T02:00:00Z", "2026-12-05T02:08:00Z"]);
  expect(grid.rows.map(row => row.cells.map(cell => cell?.team_name ?? null))).toEqual([
    ["T3", "T2"],
    ["T1", null],
  ]);
});

test("update messages link https URLs only, without trailing punctuation", () => {
  expect(linkParts("Map: https://example.com/map. Thanks")).toEqual([
    { text: "Map: " },
    { text: "https://example.com/map", href: "https://example.com/map" },
    { text: ". Thanks" },
  ]);
  expect(linkParts("javascript:alert(1) and http://x.com stay text")).toEqual([
    { text: "javascript:alert(1) and http://x.com stay text" },
  ]);
  expect(linkParts("")).toEqual([]);
});

test("room judges: listed by room name, empty for unknown rooms", async () => {
  const { judgeList, roomJudges } = await import("../app/lib/kindness-app/room-judges");
  expect(judgeList(roomJudges("Room C"))).toBe("John, Jeremy and Daniel (Autohand)");
  expect(judgeList(roomJudges("Room A"))).toBe("Rodger Liang, Dr Sam Donegan and Andrew Scott");
  expect(roomJudges("Room Z")).toEqual([]);
  expect(roomJudges(null)).toEqual([]);
});

test("break: teams after the chosen slot move later, latest first", async () => {
  const { breakMoves } = await import("../app/lib/kindness-app/organisers");
  const t = (id: number, room: number, order: number, at: string) => ({ id, pitch: { room_id: room, order, pitch_at: at } });
  const moves = breakMoves(
    [
      t(1, 1, 1, "2026-12-05T04:00:00Z"),
      t(2, 1, 2, "2026-12-05T04:08:00Z"),
      t(3, 1, 3, "2026-12-05T04:16:00Z"),
      t(4, 2, 3, "2026-12-05T04:16:00Z"),
      { id: 5, pitch: null },
    ],
    2,
    10,
  );
  expect(moves).toEqual([
    [3, 1, "2026-12-05T04:26:00.000Z"],
    [4, 2, "2026-12-05T04:26:00.000Z"],
  ]);
});
