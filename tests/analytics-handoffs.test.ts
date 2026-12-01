import { expect, test } from "bun:test";

test("real worksheet and article handlers survive the analytics document boundary", async () => {
  const child = Bun.spawn([process.execPath, "tests/fixtures/analytics-handoffs-probe.tsx"], { stdout: "pipe", stderr: "pipe" });
  const [stdout, stderr, exit] = await Promise.all([new Response(child.stdout).text(), new Response(child.stderr).text(), child.exited]);
  expect({ exit, stderr }).toEqual({ exit: 0, stderr: "" });
  expect(JSON.parse(stdout)).toEqual({ worksheetExportBeforeLeaving: true, noPrivateStorage: true, attributionBeforeNavigation: true, delegatedCapturePreserved: true, routerDefaultCancelled: true });
});
