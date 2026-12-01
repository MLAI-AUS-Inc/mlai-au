import { expect, test } from "bun:test";

test("real root SSR emits no vendor SDK or noscript pixel on public/private documents", async () => {
  const child = Bun.spawn([process.execPath, "tests/fixtures/analytics-root-probe.tsx"], { stdout: "pipe", stderr: "pipe" });
  const [stdout, stderr, exit] = await Promise.all([new Response(child.stdout).text(), new Response(child.stderr).text(), child.exited]);
  expect({ exit, stderr }).toEqual({ exit: 0, stderr: "" });
  const records = JSON.parse(stdout);
  expect(records).toHaveLength(7);
  for (const record of records) {
    expect(record.status).toBe(200);
    expect(record.fixture).toBe(true);
    expect(record.thirdPartyAnalytics).toBe(false);
    expect(record.referrer).toBe(["/", "/community"].includes(record.path) ? "origin-when-cross-origin" : "no-referrer");
  }
});
