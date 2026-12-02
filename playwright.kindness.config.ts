import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: './e2e', testMatch: 'kindness-portal.pw.ts', workers: 1, fullyParallel: false,
  timeout: 60000, reporter: [['list']], outputDir: '.local/kindness-browser',
  use: { baseURL: 'http://127.0.0.1:4197', trace: 'retain-on-failure', launchOptions: { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE || undefined } },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1440, height: 1000 } } },
    { name: 'mobile', use: { viewport: { width: 320, height: 844 }, isMobile: true } },
  ],
  webServer: [
    { command: 'node e2e/fixtures/kindness-api.mjs', url: 'http://127.0.0.1:8017/health', reuseExistingServer: false },
    { command: 'bun run dev --host 127.0.0.1 --port 4197', url: 'http://127.0.0.1:4197/kindness/login', reuseExistingServer: false, timeout: 120000, env: { VITE_API_URL: 'http://127.0.0.1:8017', CLOUDFLARE_INSPECTOR_PORT: 'false', WRANGLER_SEND_METRICS: 'false' } },
  ],
});
