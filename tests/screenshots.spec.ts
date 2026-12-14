import { test, expect } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { BASE } from '../playwright.config';
import { sitePages } from './helpers';

// Saves light/dark screenshots for each page. Look at them: screenshots/<project>/<theme>/<page>.png
const OUT = 'screenshots';

for (const theme of ['light', 'dark'] as const) {
  test.describe(`screenshots ${theme}`, () => {
    test.use({ colorScheme: theme });
    for (const page of sitePages()) {
      test(`${theme}: ${page.name}`, async ({ page: p }, info) => {
        await p.addInitScript((t) => localStorage.setItem('starlight-theme', t), theme);
        await p.goto(`${BASE}${page.path}`);
        await p.evaluate(() => document.fonts.ready);
        const dir = `${OUT}/${info.project.name}/${theme}`;
        mkdirSync(dir, { recursive: true });
        await p.screenshot({ path: `${dir}/${page.name}.png`, fullPage: true });
        await expect(p.locator('html')).toHaveAttribute('data-theme', theme);
      });
    }
  });
}

// The playful moments: celebration after a pass, and the earned trophy shelf.
test('showcase: celebration and earned trophy shelf', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'one set is enough');
  const dir = `${OUT}/${info.project.name}/showcase`;
  mkdirSync(dir, { recursive: true });
  await page.goto(`${BASE}/labs/sample-placeholder/`);
  const answers: string[][] = [['Don\'t'], ['The group for an email', 'A price it adds up'], ['Refuse, flag it and tell a person.']];
  const fields = page.locator('#quiz fieldset[data-q]');
  for (const [i, texts] of answers.entries()) {
    for (const t of texts) await fields.nth(i).getByLabel(t, { exact: true }).check();
    await fields.nth(i).getByRole('button', { name: 'Check my answer' }).click();
  }
  await page.locator('#quiz').scrollIntoViewIfNeeded();
  await page.waitForTimeout(900);
  await page.screenshot({ path: `${dir}/celebration.png` });
  await page.keyboard.press('Escape');
  await page.locator('#quiz').screenshot({ path: `${dir}/quiz-passed.png` });
  await page.locator('.bb-steps').first().screenshot({ path: `${dir}/steps.png` });
  await page.goto(`${BASE}/trophies/`);
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${dir}/trophies-earned.png`, fullPage: true });
});
