// ABOUTME: Playwright config for the site: the full build served by wrangler's Pages emulator, so the tests see
// ABOUTME: the same headers, redirects and 404 the deployed site answers with. Chromium at 1440 × 900.
import { defineConfig } from '@playwright/test';

export const PORT = 8814;

export default defineConfig({
  testDir: './tests/site',
  timeout: 120_000,
  fullyParallel: true,
  reporter: [['list']],
  use: {
    baseURL: `http://127.0.0.1:${PORT}`,
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
  },
  webServer: {
    command: `bun run build && npx wrangler pages dev build --port ${PORT} --ip 127.0.0.1 --show-interactive-dev-session=false`,
    url: `http://127.0.0.1:${PORT}/`,
    reuseExistingServer: true,
    timeout: 240_000,
    stdout: 'ignore',
    stderr: 'pipe',
  },
  projects: [{ name: 'chromium', use: { browserName: 'chromium' } }],
});
