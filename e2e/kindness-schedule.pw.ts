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
  await expect(schedule.getByRole('heading', { name: 'Times, venues and tracks' })).toBeVisible();
  await expect(schedule.locator('.rk-schedule__track')).toHaveCount(3);
  await expect(schedule.locator('.rk-schedule__entry')).toHaveCount(8);
  await expect(schedule).toContainText('All times are AEDT');
  await expect(schedule).toContainText('CB02.06.150');
  await expect(schedule).toContainText('121 King St');
  await expect(schedule).toContainText('5:30 pm AEDT');
  await expect(schedule).toContainText('6:30 pm AEDT');
  await expect(schedule).toContainText('9:00 am AEDT');
  await expect(schedule).toContainText('Online attendees should organise a team beforehand');
  await expect(schedule).toContainText('including Melbourne and online teams');
  await expect(page.locator('.rk-where__team')).toContainText('Team formation happens only in person');
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /Sydney, Melbourne and online/);
  const heroOverflow = await page.locator('.rk-where').evaluate(element =>
    [...element.querySelectorAll('p')].filter(row => row.scrollWidth > row.clientWidth + 1).map(row => row.textContent));
  expect(heroOverflow).toEqual([]);
  const overflow = await schedule.evaluate(element => ({
    page: document.documentElement.scrollWidth > innerWidth,
    rows: [...element.querySelectorAll('h3, h4, h5, p, dt, dd')].filter(row => {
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
