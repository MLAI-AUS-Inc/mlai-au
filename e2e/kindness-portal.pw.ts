import { expect, test } from '@playwright/test';
const origin = 'http://127.0.0.1:4197';
const api = 'http://127.0.0.1:8017';
test.beforeEach(async ({ request }) => { await request.post(`${api}/__fixtures/reset`); });
test('organisers see every team and can move someone across teams', async ({ page, context }, info) => {
  await context.addCookies([{ name: 'access_token', value: 'carol', url: origin }]);
  // The retained page uses client-side forms; wait for hydration before the first submit.
  await page.goto('/kindness/app/organisers', { waitUntil: 'networkidle' });
  await expect(page.getByRole('heading', { name: 'Organisers', exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Pitch schedule' })).toBeVisible();
  const grid = page.getByRole('region', { name: 'Pitch schedule by room' }).first();
  await expect(grid.getByRole('columnheader', { name: /Sydney room/ })).toBeVisible();
  await expect(grid.getByRole('rowheader', { name: /1:00\s*pm/i })).toBeVisible();
  await expect(grid.getByText('Kind Coders', { exact: true })).toBeVisible();
  await expect(grid.getByText('Alice Fixture (leader)', { exact: true })).toBeVisible();
  await expect(page.locator('input[name="team_name"][value="Kind Coders"]')).toBeVisible();
  const gentle = page.locator('article.ka-team-edit').filter({ has: page.locator('input[value="Gentle Builders"]') });
  await gentle.getByLabel('Add or move someone here (their email)').fill('bob@example.invalid');
  await gentle.getByRole('button', { name: 'Add', exact: true }).click();
  await expect(page.getByText('Moved bob@example.invalid from Kind Coders.', { exact: true })).toBeVisible();
  await expect(gentle.getByText('Bob Fixture (leader)')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.screenshot({ path: `.local/organisers-${info.project.name}.png`, fullPage: true });
  await page.getByRole('link', { name: /Open the schedule on its own page/ }).click();
  await expect(page).toHaveURL(/\/kindness\/app\/organisers\/schedule$/);
  await expect(page.getByRole('heading', { name: 'Pitch schedule', exact: true })).toBeVisible();
  await expect(page.getByRole('region', { name: 'Pitch schedule by room' }).getByText('Bob Fixture (leader)', { exact: true })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.screenshot({ path: `.local/schedule-${info.project.name}.png`, fullPage: true });
});

test('participants cannot open the organisers page', async ({ page, context }) => {
  await context.addCookies([{ name: 'access_token', value: 'alice', url: origin }]);
  await page.goto('/kindness/app/organisers');
  await expect(page).toHaveURL(/\/kindness$/);
});

test('organisers make a judge and edit criteria; the judge scores; organisers see the result', async ({ page, context, browser }, info) => {
  await context.addCookies([{ name: 'access_token', value: 'carol', url: origin }]);
  await page.goto('/kindness/app/organisers');
  await page.getByRole('link', { name: /Judging: make judges/ }).click();
  await expect(page).toHaveURL(/\/organisers\/judging$/);
  await page.getByLabel('Make someone a judge (their email)').fill('bob@example.invalid');
  await page.getByRole('button', { name: 'Make judge' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Bob Fixture is now a judge' })).toBeVisible();
  const card = page.locator('.ka-judge').filter({ hasText: 'Bob Fixture' });
  await card.getByLabel('Sydney room (Sydney)').check();
  await card.getByRole('button', { name: 'Save rooms' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Rooms saved.' })).toBeVisible();
  await page.locator('input[name="crit_label_0"]').fill('Originality');
  await page.locator('input[name="crit_points_0"]').fill('10');
  await page.getByRole('button', { name: 'Save criteria' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Saved 6 criteria. Totals are now out of 55.' })).toBeVisible();

  const bob = await browser.newContext({ viewport: { width: 390, height: 844 } });
  await bob.addCookies([{ name: 'access_token', value: 'bob', url: origin }]);
  const judgePage = await bob.newPage();
  await judgePage.goto('/kindness/app/judging');
  await expect(judgePage.getByRole('heading', { name: 'Sydney room' })).toBeVisible();
  await expect(judgePage.getByText('Not scored yet')).toBeVisible();
  const scoring = judgePage.locator('.ka-judge-team').filter({ hasText: 'Kind Coders' });
  await scoring.getByRole('button', { name: 'Save scores' }).click();
  await expect(judgePage.getByRole('alert').filter({ hasText: 'Score Originality from 0 to 5.' })).toBeVisible();
  for (const select of await scoring.locator('select').all()) await select.selectOption('4');
  await scoring.getByLabel(/Comments/).fill('Clear demo');
  await scoring.getByRole('button', { name: 'Save scores' }).click();
  await expect(judgePage.getByRole('status').filter({ hasText: 'Saved your scores for Kind Coders.' })).toBeVisible();
  await expect(judgePage.getByText('Scored 44 / 55')).toBeVisible();
  expect(await judgePage.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await judgePage.screenshot({ path: `.local/judging-${info.project.name}.png`, fullPage: true });
  await bob.close();

  await page.reload();
  const row = page.getByRole('row').filter({ hasText: 'Kind Coders' });
  await expect(row).toContainText('44');
  await page.getByText('Kind Coders: 1 card').click();
  await expect(page.getByText('“Clear demo”')).toBeVisible();
  await page.screenshot({ path: `.local/organisers-judging-${info.project.name}.png`, fullPage: true });
});

test('people who are not judges are sent home from Judging', async ({ page, context }) => {
  await context.addCookies([{ name: 'access_token', value: 'alice', url: origin }]);
  await page.goto('/kindness/app/judging');
  await expect(page).toHaveURL(/\/kindness$/);
  await expect(page.getByRole('navigation', { name: 'Hackathon' }).getByText('Judging')).toHaveCount(0);
});

test('a judge with a private link scores without signing in; an old link stops working', async ({ page, context, browser }, info) => {
  await context.addCookies([{ name: 'access_token', value: 'carol', url: origin }]);
  await page.goto('/kindness/app/organisers/judging');
  await page.getByLabel(/add a judge by name/).fill('Elsa Tsia');
  await page.getByRole('button', { name: 'Add judge with link' }).click();
  const linkBox = page.getByRole('textbox', { name: 'Private link', exact: true });
  await expect(linkBox).toHaveValue(new RegExp(`^${origin}/kindness/judge/[A-Za-z0-9_-]{20,}$`));
  const firstLink = await linkBox.inputValue();
  const card = page.locator('.ka-judge').filter({ hasText: 'Elsa Tsia' });
  await expect(card).toContainText('No account');
  await card.getByLabel('Sydney room (Sydney)').check();
  await card.getByRole('button', { name: 'Save rooms' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Rooms saved.' })).toBeVisible();
  await expect(page.getByRole('textbox', { name: 'Private link', exact: true })).toHaveCount(0);

  const judge = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const judgePage = await judge.newPage();
  const response = await judgePage.goto(firstLink);
  expect(response?.headers()['referrer-policy']).toBe('no-referrer');
  expect(response?.headers()['cache-control']).toContain('no-store');
  await expect(judgePage.getByText('Private judging link · Elsa Tsia')).toBeVisible();
  await expect(judgePage.getByRole('heading', { name: 'Sydney room' })).toBeVisible();
  const scoring = judgePage.locator('.ka-judge-team').filter({ hasText: 'Kind Coders' });
  for (const select of await scoring.locator('select').all()) await select.selectOption('5');
  await scoring.getByRole('button', { name: 'Save scores' }).click();
  await expect(judgePage.getByRole('status').filter({ hasText: 'Saved your scores for Kind Coders.' })).toBeVisible();
  await expect(judgePage.getByText('Scored 50 / 50')).toBeVisible();
  expect((await judge.cookies()).filter(c => c.name.endsWith('_token'))).toHaveLength(0);
  expect(await judgePage.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await judgePage.screenshot({ path: `.local/judge-link-${info.project.name}.png`, fullPage: true });

  await page.reload();
  await expect(page.getByRole('row').filter({ hasText: 'Kind Coders' })).toContainText('50');
  const elsa = page.locator('.ka-judge').filter({ hasText: 'Elsa Tsia' });
  await elsa.locator('summary', { hasText: 'Private link' }).click();
  await elsa.getByRole('button', { name: 'Make a new link' }).click();
  await expect(page.getByRole('textbox', { name: 'Private link', exact: true })).not.toHaveValue(firstLink);

  const stale = await judgePage.goto(firstLink);
  expect(stale?.status()).toBe(404);
  await expect(judgePage.getByText("This judging link isn't working.")).toBeVisible();
  const junk = await judgePage.goto('/kindness/judge/not!a!token');
  expect(junk?.status()).toBe(404);
  await judge.close();
});


test('archived participant links open the accessible recap without replaying old submissions', async ({ page, request }) => {
  const names = ['More Hacks Less Yachts', 'Fable and Astra', 'The Silk Road Squad'];
  for (const path of ['/kindness/app', '/kindness/app/team?next=old', '/kindness/app/briefs', '/kindness/login', '/hacks-of-kindness']) {
    await page.goto(path);
    await expect(page).toHaveURL(/\/kindness$/);
    await expect(page.getByRole('heading', { name: 'Thank you!' })).toBeVisible();
  }
  for (const name of names) await expect(page.getByText(name, { exact: true })).toBeVisible();
  await expect(page.getByRole('link', { name: /watch the finalist pitches/i })).toHaveAttribute('href', 'https://youtu.be/foA3Iio0Uzs?t=6965');
  await expect(page.locator('main form')).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  const post = await request.post('/kindness/app/submit', { data: { video_url: 'https://example.invalid/not-a-submission' }, maxRedirects: 0 });
  expect(post.status()).toBe(410);
  expect(post.headers().location).toBeUndefined();
});

test('archived event still offers sign-in to the retained organiser entry point', async ({ page }) => {
  await page.goto('/kindness/app/organisers');
  await expect(page).toHaveURL(/\/kindness\/login\?next=%2Fkindness%2Fapp%2Forganisers/);
  await expect(page.getByText('Organisers and judges can sign in with their existing MLAI account.')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Email me a sign-in link' })).toBeVisible();
});
