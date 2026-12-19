import { expect, test } from '@playwright/test';

const finalists = ['More Hacks Less Yachts', 'Fable and Astra', 'The Silk Road Squad'];

test('Kindness recap thanks attendees and lists the three finalists on every viewport', async ({ page }) => {
  await page.goto('/kindness');
  await expect(page).toHaveTitle(/Hacks of Kindness 2026 finalists/);
  const main = page.getByRole('main');
  await expect(main.getByRole('heading', { name: 'Thank you!', exact: true })).toBeVisible();
  await expect(main.getByText(/participants, volunteers, mentors, judges and partners/)).toBeVisible();
  const teams = main.getByRole('region', { name: 'The finalists' });
  await expect(teams.getByRole('listitem')).toHaveText(finalists);
  await expect(teams.locator('ol')).toHaveCount(0);
  await expect(main.locator('form, iframe, video')).toHaveCount(0);
  await expect(main.locator('a[href*="luma.com"], a[href^="/kindness/app"], a[href^="/kindness/login"]')).toHaveCount(0);
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /Sydney, Melbourne and online/);
  expect(await main.evaluate(el => ({
    page: document.documentElement.scrollWidth > innerWidth + 1,
    clipped: [...el.querySelectorAll('h1, h2, p, li, a')].filter(node => {
      const bounds = node.getBoundingClientRect();
      return bounds.left < -1 || bounds.right > innerWidth + 1;
    }).map(node => node.textContent),
  }))).toEqual({ page: false, clipped: [] });
});

test('old Kindness deep link reaches the recap and showcase is keyboard reachable', async ({ page }) => {
  await page.goto('/kindness/app/team?next=old-bookmark');
  await expect(page).toHaveURL(/\/kindness$/);
  const showcase = page.getByRole('link', { name: 'Watch the finalist pitches at AI Engineer Sydney' });
  await expect(showcase).toHaveAttribute('href', 'https://youtu.be/foA3Iio0Uzs?t=6965');
  await showcase.focus();
  await expect(showcase).toBeFocused();
  await showcase.click({ trial: true });
  await page.keyboard.press('Tab');
  const back = page.getByRole('link', { name: /Back to MLAI/ });
  await expect(back).toBeFocused();
  await expect(back).toHaveAttribute('href', '/');
});
