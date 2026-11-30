import { expect, test } from '@playwright/test';

test('Kindness timetable is readable from the ticket entry point and keeps existing controls', async ({ page }, testInfo) => {
  // With scripts disabled the motion switch is unavailable. Use the page's
  // supported reduced-motion mode so CSS artwork cannot destabilise actions.
  if (testInfo.project.use.javaScriptEnabled === false) {
    await page.emulateMedia({ reducedMotion: 'reduce' });
  }
  await page.goto('/kindness');
  await expect(page).toHaveTitle(/Hacks of Kindness/);
  await page.getByRole('link', { name: 'Skip to tickets', exact: true }).focus();
  await page.getByRole('link', { name: 'Skip to tickets', exact: true }).press('Enter');
  const schedule = page.locator('#kindness-schedule');
  await schedule.scrollIntoViewIfNeeded();
  await expect(schedule.getByRole('heading', { name: 'Planned Sydney timetable' })).toBeVisible();
  await expect(schedule.locator('.rk-schedule__entry')).toHaveCount(14);
  await expect(schedule).toContainText('All times are AEDT and apply to Sydney only');
  await expect(schedule).toContainText('8:05 pm to 9:00 pm');
  await expect(schedule).toContainText('6:20 pm to 7:00 pm');
  const overflow = await schedule.evaluate(element => ({
    page: document.documentElement.scrollWidth > innerWidth,
    rows: [...element.querySelectorAll('h3, h4, dt, dd')].filter(row => {
      const rect = row.getBoundingClientRect();
      return rect.left < 0 || rect.right > innerWidth || row.scrollWidth > row.clientWidth + 1;
    }).map(row => row.textContent),
  }));
  expect(overflow).toEqual({ page: false, rows: [] });
  await expect(page.locator('.rk-weekend__days time[datetime="2026-12-07"]')).toBeVisible();
  await expect(page.getByRole('link', { name: 'FREE TICKET', exact: true })).toHaveAttribute('href', 'https://luma.com/n6q3mp7y');
  const question = page.locator('#faq summary').first();
  await question.focus();
  await question.press('Enter');
  await expect(page.locator('#faq details').first()).not.toHaveAttribute('open');
  await question.focus();
  await question.press('Enter');
  await expect(page.locator('#faq details').first()).toHaveAttribute('open', '');
  if (testInfo.project.use.javaScriptEnabled !== false) {
    const motion = page.locator('.rk-motion-btn');
    const label = await motion.innerText();
    await motion.click();
    await expect(motion).not.toHaveText(label);
  }
});
