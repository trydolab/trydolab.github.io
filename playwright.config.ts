import { createHash } from 'node:crypto';
import { defineConfig, devices } from '@playwright/test';
import { siteEnv } from './scripts/lib/site-env.mjs';

/** The site folder with no trailing slash. Set BASE_PATH (or SITE_BASE) to the folder the build used. */
export const BASE = siteEnv().base;
// Each checkout gets its own stable port, so parallel worktrees never share, reuse or stall each other's
// preview server. Set PW_PORT to pick one yourself.
const PORT = Number(process.env.PW_PORT) || 4400 + (createHash('sha1').update(process.cwd().toLowerCase()).digest().readUInt16BE(0) % 500);
const ORIGIN = `http://127.0.0.1:${PORT}`;

export default defineConfig({
  testDir: './tests',
  outputDir: './test-results',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : [['list']],
  use: {
    baseURL: ORIGIN,
    trace: 'retain-on-failure',
    // Offline support would cache pages between tests. Only tests/offline.spec.ts turns it back on.
    serviceWorkers: 'block',
  },
  webServer: {
    command: `node node_modules/astro/bin/astro.mjs preview --port ${PORT} --host 127.0.0.1`,
    url: `${ORIGIN}${BASE}/`,
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 900 } } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
  ],
});
