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
  await expect(schedule.locator('.rk-schedule__entry')).toHaveCount(10);
  await expect(schedule).toContainText('All times are AEDT');
  await expect(schedule).toContainText('CB02.06.150');
  await expect(schedule).toContainText('121 King St');
  await expect(schedule).toContainText('5:30 pm AEDT');
  await expect(schedule).toContainText('6:30 pm AEDT');
  await expect(schedule).toContainText('9:00 am AEDT');
  await expect(schedule).toContainText('9:30 am AEDT');
  await expect(schedule).toContainText('There is no online program on Friday');
  await expect(schedule).toContainText('3-minute pitch followed by 4–5 minutes of questions');
  await expect(schedule.locator('.rk-schedule__track').last().locator('time[datetime^="2026-12-04"]')).toHaveCount(0);
  const virtual = schedule.locator('#kindness-virtual-tickets');
  await expect(virtual.getByRole('heading', { name: 'Virtual tickets & team formation' })).toBeVisible();
  await expect(virtual).toContainText('There’s no online team formation.');
  await expect(virtual).toContainText('Any remaining team gaps will be sorted on Saturday morning.');
  await expect(virtual).toContainText('Challenges are revealed at the end of team formation on Friday night');
  const email = virtual.getByRole('link', { name: 'yana@mlai.au', exact: true });
  await expect(email).toHaveAttribute('href', 'mailto:yana@mlai.au');
  await email.click({ trial: true }); // Verify clickability without launching a mail client.
  await email.focus();
  await expect(email).toBeFocused();
  await expect(schedule).toContainText('No one needs to travel to Sydney');
  await expect(page.locator('.rk-where__team')).toContainText('Friday’s program and team formation are in person only');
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
  await expect(page.locator('.rk-schedule__monday')).toContainText('record a short video on Sunday');
  await expect(page.getByRole('link', { name: 'Register your team', exact: false })).toHaveAttribute('href', '/kindness/app/team');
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


test('Kindness FAQ answers and links work from the page navigation', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/kindness');
  const faqLink = page.getByRole('link', { name: 'FAQ', exact: true });
  if (await faqLink.isVisible()) {
    await faqLink.focus();
    await faqLink.press('Enter');
  }
  const faq = page.locator('#faq');
  await faq.scrollIntoViewIfNeeded();
  const team = faq.locator('details').filter({ hasText: 'Do I need a team?' });
  await expect(team).toContainText('up to six people');
  const email = team.getByRole('link', { name: 'yana@mlai.au', exact: true });
  await expect(email).toHaveAttribute('href', 'mailto:yana@mlai.au');
  await email.click({ trial: true });
  const pitching = faq.locator('details').filter({ hasText: 'How do teams pitch?' });
  await pitching.locator('summary').focus();
  await pitching.locator('summary').press('Enter');
  await expect(pitching).not.toHaveAttribute('open');
  await pitching.locator('summary').press('Enter');
  await expect(pitching).toContainText('approximate times, not assigned slots');
  await expect(pitching).toHaveAttribute('open', '');
  const winners = faq.locator('details').filter({ hasText: 'What happens after Saturday?' });
  await expect(winners).toContainText('If you win and happen to be in Sydney, you get a free conference ticket');
  for (const link of await faq.getByRole('link', { name: /Luma/ }).all()) {
    await expect(link).toHaveAttribute('href', 'https://luma.com/n6q3mp7y');
  }
  const overflow = await faq.evaluate(el => ({
    page: document.documentElement.scrollWidth > innerWidth,
    text: [...el.querySelectorAll('.rk-qa__a')].filter(p => p.scrollWidth > p.clientWidth + 1).map(p => p.textContent),
  }));
  expect(overflow).toEqual({ page: false, text: [] });
});
