import { expect, test } from '@playwright/test';
import { getArticlesSortedNewestFirst, resolveArticleRouteSlug } from '../app/articles/registry';

test.beforeEach(async ({ page }) => {
  if (process.env.CI) {
    await page.route('**/*', route => new URL(route.request().url()).origin === 'http://127.0.0.1:4198'
      ? route.continue() : route.abort());
  }
});

for (const path of ['/articles', '/articles?page=2', '/roo', '/vibe-raising']) {
  test(`${path} delivers exactly one canonical`, async ({ page }) => {
    const response = await page.goto(path, { waitUntil: 'domcontentloaded' });
    expect(response?.status()).toBe(200);
    await expect(page.locator('link[rel="canonical"]')).toHaveCount(1);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `https://mlai.au${path}`);
    expect(await page.locator('meta[name="robots"]').evaluateAll(nodes => nodes.map(node => node.getAttribute('content')).join(','))).not.toContain('noindex');
  });
}

test('page two contains its own articles and crawlable previous and next links', async ({ page }) => {
  await page.goto('/articles?page=2', { waitUntil: 'domcontentloaded' });
  const articles = getArticlesSortedNewestFirst().slice(10, 20);
  const list = page.locator('[data-cf-slot="article-list"]');
  const hrefs = await list.locator('[data-cf-slot="article-link"]').evaluateAll(nodes => nodes.map(node => node.getAttribute('href')));
  expect(hrefs).toEqual(articles.map(article => `/articles/${resolveArticleRouteSlug(article.slug)}`));
  const pagination = page.getByRole('navigation', { name: 'Pagination' });
  await expect(pagination.getByRole('link', { name: 'Previous' })).toHaveAttribute('href', '/articles#all-articles');
  await expect(pagination.getByRole('link', { name: 'Previous' })).toBeVisible();
  await expect(pagination.getByRole('link', { name: 'Next', exact: true })).toHaveAttribute('href', '/articles?page=3#all-articles');
  await expect(pagination.getByRole('link', { name: 'Next', exact: true })).toBeVisible();
});

test('signed-out homepage offers Join the community on the existing join page', async ({ page }) => {
  const response = await page.goto('/', { waitUntil: 'domcontentloaded' });
  expect(response?.status()).toBe(200);
  const join = page.getByRole('link', { name: 'Join the community' });
  await expect(join).toBeVisible();
  await expect(join).toHaveAttribute('href', '/join');
  await expect(page.getByRole('link', { name: 'Sign into community' })).toBeVisible();
  await join.click();
  await expect(page).toHaveURL(/\/join$/);
  await expect(page.getByRole('link', { name: 'Continue to MLAI' })).toHaveAttribute('href', 'https://chat.mlai.au/home?intent=explore');
  await expect(page.getByRole('link', { name: 'Member sign in' })).toHaveAttribute('href', 'https://chat.mlai.au/home');
});

test('member login hands navigation to Chat', async ({ request }) => {
  const response = await request.get('/platform/login', { maxRedirects: 0 });
  expect(response.status()).toBe(302);
  expect(response.headers().location).toBe('https://chat.mlai.au/');
});

test('invalid pagination returns a real HTTP 404 and aliases redirect permanently', async ({ request }) => {
  for (const path of ['/articles?page=999', '/articles?page=2garbage', '/articles?page=0']) {
    expect((await request.get(path)).status(), path).toBe(404);
  }
  for (const [path, destination] of [
    ['/articles?page=1', '/articles'],
    ['/articles/?page=02', '/articles?page=2'],
  ]) {
    const response = await request.get(path, { maxRedirects: 0 });
    expect(response.status(), path).toBe(301);
    expect(response.headers().location, path).toBe(destination);
  }
});

test('the malformed hackathon link reported by Google reaches the real page', async ({ request }) => {
  const redirect = await request.get('/hackathons):', { maxRedirects: 0 });
  expect(redirect.status()).toBe(301);
  expect(new URL(redirect.headers().location).pathname).toBe('/hackathons');
  const destination = await request.get('/hackathons');
  expect(destination.status()).toBe(200);
});
