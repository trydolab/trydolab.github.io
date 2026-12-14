import { expect, test, type Page } from '@playwright/test';
import { BASE } from '../playwright.config';
import { openReadingTools } from './helpers';

async function openReceipt(page: Page) {
  await page.goto(`${BASE}/try-one/`);
  await page.locator('[data-sentence="s2"] > summary').click();
  await page.locator('[data-t1-replace] > summary').click();
}

for (const item of ['receipt', 'desk'] as const) {
  test(`printing the ${item} uses one sheet of either size, not a document with blank pages`, async ({ page }) => {
    if (item === 'receipt') await openReceipt(page);
    else {
      await page.goto(`${BASE}/practice/match-a-point/`);
      await page.locator('[data-pick="m4"] > summary').click();
      await page.locator('[data-pick="date"] > summary').click();
    }
    // Let the real click handler choose the print target without opening a native dialog.
    await page.evaluate(() => { window.print = () => {}; });
    const print = page.locator(item === 'receipt' ? '[data-t1-print]' : '[data-desk-print]');
    const content = page.locator(item === 'receipt' ? '[data-t1-receipt]' : '[data-desk-card]');
    for (const format of ['A4', 'Letter'] as const) {
      await print.click();
      await page.emulateMedia({ media: 'print' });
      await expect(content).toBeVisible();
      await expect(page.locator('main h1')).toBeHidden();
      const pdf = await page.pdf({ format, displayHeaderFooter: false });
      expect(pdf.toString('latin1').match(/\/Type\s*\/Page\b/g), format).toHaveLength(1);
      await page.emulateMedia({ media: 'screen' });
      await expect(print).toBeVisible();
      await expect(page.locator('main h1')).toBeVisible();
    }
  });
}

test('the open receipt and text diff fit a zoomed phone with Easy reading', async ({ page }) => {
  await page.setViewportSize({ width: 412, height: 823 });
  await openReceipt(page);
  await openReadingTools(page);
  await page.getByRole('button', { name: 'Easy reading' }).click();
  await page.evaluate(() => { document.documentElement.style.zoom = '2'; });
  const caveat = page.locator('[data-t1-practice-only]');
  await expect(caveat).toBeVisible();
  expect(await caveat.evaluate(el =>
    Boolean(el.compareDocumentPosition(document.querySelector('[data-t1-receipt]')!) & Node.DOCUMENT_POSITION_FOLLOWING),
  )).toBe(true);
  // Open the optional word-by-word box too, so its contents are measured, not just its closed summary.
  await page.locator('[data-t1-diff] > summary').click();
  const widths = await page.evaluate(async () => {
    await document.fonts.ready;
    return ['html', '[data-t1-receipt]', '[data-t1-diff]'].map(selector => {
      const el = document.querySelector(selector)!;
      return el.scrollWidth - el.clientWidth;
    });
  });
  expect(widths).toEqual([0, 0, 0]);
});

test('a beginner can still find the introduction, sign-in reassurance and one-email task', async ({ page }) => {
  await page.goto(`${BASE}/`);
  const [email, intro, signedOut] = await page.evaluate(async base => {
    const pf = await import(/* @vite-ignore */ `${base}/pagefind/pagefind.js`);
    return Promise.all(['practice email', 'what is copilot', 'no sign in'].map(async query => {
      const results = (await pf.search(query)).results.slice(0, 3);
      return Promise.all(results.map(async (r: { data(): Promise<{ url: string }> }) => (await r.data()).url));
    }));
  }, BASE);
  expect(email).toContain(`${BASE}/try-one/`);
  expect(intro[0]).toBe(`${BASE}/`);
  expect(signedOut.slice(0, 2)).toContain(`${BASE}/`);
});

test('the practice shelf describes the same round the Monday link opens', async ({ page }) => {
  await page.goto(`${BASE}/practice/`);
  const link = page.locator('[data-practice-list]').getByRole('link', { name: 'Monday inbox', exact: true });
  await expect(link.locator('..')).toContainText('Sort three made-up emails.');
  await link.click();
  await expect(page.locator('[data-monday]')).toBeVisible();
});

test('the next shop rank is optional; the evidence is not', async ({ page }) => {
  await openReceipt(page);
  await page.goto(`${BASE}/trophies/`);
  await expect(page.locator('[data-receipts]')).toHaveText("No saved receipts yet. Checking Priya's email leaves no record.");
  const next = page.locator('[data-points] [data-next]');
  await expect(next).toBeHidden();
  await page.getByText('How you got them', { exact: true }).press('Enter');
  await expect(next).toContainText('Your next shop rank:');
  await expect(next).toBeVisible();
});

test('loading local receipts does not push the badges down a whole shelf', async ({ page }) => {
  await page.route('**/_astro/*.js', route => route.abort());
  await page.goto(`${BASE}/trophies/`);
  const shelf = page.locator('[data-points]');
  await expect(shelf).toBeHidden();
  const before = await shelf.evaluate(async el => {
    await document.fonts.ready;
    return el.getBoundingClientRect().height;
  });
  await page.unroute('**/_astro/*.js');
  await page.reload();
  await expect(shelf).toBeVisible();
  const after = await shelf.evaluate(async el => {
    await document.fonts.ready;
    return el.getBoundingClientRect().height;
  });
  expect(before).toBeGreaterThan(after / 2);
});
