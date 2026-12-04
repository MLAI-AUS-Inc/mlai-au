import { describe, expect, test } from "bun:test";
import { founderMemberEntryEnabled, memberJoinUrl } from "../app/lib/member-entry";

describe("compatible founder entrance rollout", () => {
  test("only explicit enablement adopts the member entrance", () => {
    expect(founderMemberEntryEnabled("true")).toBe(true);
    for (const value of ["false", "", "1", "TRUE"]) expect(founderMemberEntryEnabled(value)).toBe(false);
  });
  test("the member entrance preserves existing company context instead of forcing a new company", () => {
    const url = new URL(memberJoinUrl("startup", "https://127.0.0.1:14420"));
    expect(url.pathname).toBe("/my-startup");
    expect(url.searchParams.has("new")).toBe(false);
    expect(url.searchParams.has("company_id")).toBe(false);
    expect(url.searchParams.get("intent")).toBe("startup");
  });
});
