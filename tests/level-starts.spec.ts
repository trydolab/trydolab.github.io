// "Start Level N" always opens that level's own lab, even when a newer lab at the same level sorts first.
import { test, expect } from '@playwright/test';
import { BASE } from '../playwright.config';
import { LEVEL_START } from '../src/data/level-starts.mjs';
import { openHomeMore } from './helpers';

test('each "Start Level N" link points to its LEVEL_START lab', async ({ page }) => {
  // Pilot preview (#72): Phase 16's header has no level menu (.bb-levelnav), and the home ladder waits behind
  // "More ways to learn" (critic fix 10). Every level's start link still opens its LEVEL_START lab, and each shows.
  await page.goto(`${BASE}/`);
  await openHomeMore(page);
  for (const [level, slug] of Object.entries(LEVEL_START)) {
    const start = page.getByRole('link', { name: `Start Level ${level}`, exact: true });
    await expect(start.first()).toBeVisible();
    for (const href of await start.evaluateAll((as) => as.map((a) => a.getAttribute('href')))) expect(href).toBe(`${BASE}/labs/${slug}/`);
  }
});