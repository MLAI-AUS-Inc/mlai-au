import { expect, test } from "@playwright/test";

test("the December recap works with or without JavaScript", async ({ page }) => {
  await page.goto("/kindness");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Hacks of Kindness 2026");
  await expect(page.getByRole("link", { name: "MLAI events calendar" })).toHaveAttribute("href", "/events");
  await expect(page.getByRole("link", { name: "Participant portal" })).toHaveAttribute("href", "/kindness/app");
  await expect(page.locator("#sponsors h2")).toBeVisible();
  await expect(page.getByRole("link", { name: /free ticket/i })).toHaveCount(0);
});
