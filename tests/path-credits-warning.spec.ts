// The autonomous path page opens with its credits warning, inside the first screen (owner requirement, trunk #72).
// The words come from CREDITS_WARNING and CONTROLS in src/data/autonomous.mjs, through CreditsFirst.astro.
import { test, expect } from '@playwright/test';
import { BASE } from '../playwright.config';
import { CREDITS_WARNING, CONTROLS } from '../src/data/autonomous.mjs';

const SIZES = [
  { name: 'laptop', width: 1366, height: 768 },
  { name: 'phone', width: 390, height: 844 },
];

for (const size of SIZES) {
  test(`${size.name} ${size.width} x ${size.height}: the credits warning is at the top and ends inside the first screen`, async ({ page }) => {
    await page.setViewportSize({ width: size.width, height: size.height });
    await page.goto(`${BASE}/journeys/autonomous-agent/`);
    const box = page.locator('[data-credits-warning="path"]');
    await expect(box).toHaveCount(1);
    await expect(box).toBeVisible();
    const r = await box.evaluate((el) => el.getBoundingClientRect().toJSON());
    expect(r.top).toBeGreaterThanOrEqual(0);
    expect(r.bottom, 'the whole box is on the first screen').toBeLessThanOrEqual(size.height);
    // Nothing from the path itself comes before it: it sits above the "who it is for" lines and the start button.
    const whoTop = await page.locator('.jr-page-who').evaluate((el) => el.getBoundingClientRect().top);
    expect(r.top).toBeLessThan(whoTop);
    // Its words are the warning's own words.
    await expect(box.locator('h2')).toHaveText(CREDITS_WARNING.title);
    await expect(box).toContainText(CREDITS_WARNING.oneThing);
    // Route swap (#81): new evidence gives two numbers, our design's estimate and the newer designer's measure.
    await expect(box).toContainText('from about 8 credits (our design, estimated) to about 60 (measured on the newer designer)');
    await expect(box).toContainText('100 emails a day could be 800 to 6,000 credits');
    await expect(box).toContainText('being re-measured');
    await expect(box).toContainText('narrow filter');
    await expect(box).toContainText(CONTROLS.short);
    // The credit calculator is built (#81), so the box links it.
    await expect(box.locator('[data-credits-calc-link]')).toHaveAttribute('href', `${BASE}/autonomous/credits/`);
  });
}

test('the warning is on the autonomous path page only, and reads without JavaScript', async ({ browser, page }) => {
  await page.goto(`${BASE}/journeys/task-agent/`);
  await expect(page.locator('[data-credits-warning]')).toHaveCount(0);
  const context = await browser.newContext({ javaScriptEnabled: false });
  const plain = await context.newPage();
  await plain.goto(`${BASE}/journeys/autonomous-agent/`);
  await expect(plain.locator('[data-credits-warning="path"]')).toContainText(CREDITS_WARNING.oneThing);
  await context.close();
});