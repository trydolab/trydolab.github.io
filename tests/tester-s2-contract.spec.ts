// Separate tester (S2 contract): rendering defects found on the fixed head that the critic did not list.
import { test, expect } from '@playwright/test';
import { BASE } from '../playwright.config';

const V2 = `${BASE}/labs/sample-mission-v2/`;

for (const colorScheme of ['light', 'dark'] as const) {
  test(`the numbered outline sits on the picture in ${colorScheme} mode`, async ({ browser }) => {
    const context = await browser.newContext({ colorScheme });
    const page = await context.newPage();
    await page.goto(V2);
    const theme = await page.evaluate(() => document.documentElement.dataset.theme);
    const link = page.locator('#exercise-1-step-1 [data-shot] > .bb-shot-link');
    const img = await link.locator(`img.bb-shot-${theme}`).boundingBox();
    const layer = await link.locator(`.bb-shot-boxes.bb-shot-${theme}`).boundingBox();
    expect(img).not.toBeNull();
    expect(layer).not.toBeNull();
    // The box layer and the picture must be the same rectangle, or every outline points at the wrong place.
    expect(Math.abs(layer!.y - img!.y)).toBeLessThanOrEqual(1);
    expect(Math.abs(layer!.height - img!.height)).toBeLessThanOrEqual(1);
    await context.close();
  });
}
