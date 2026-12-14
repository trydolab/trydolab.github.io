// S3: the Solution Explorer, the journey map and the tour pages F0, F1 and F7.
import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { BASE } from '../playwright.config';
import { openPhoneFold } from './helpers';

const SX = `${BASE}/solution-explorer/`;
const SX_BB = `${BASE}/solution-explorer/bright-bikes/`;
const TOUR = ['foundations-map', 'foundations-environments', 'foundations-export-import'].map((s) => `${BASE}/labs/${s}/`);
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

async function keys(page: Page) {
  return page.evaluate(() => ({ local: Object.keys(localStorage).sort(), session: Object.keys(sessionStorage).sort(), cookie: document.cookie }));
}

test.describe('Solution Explorer without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('every part reads, the gate shows three failed checks, and the outcomes stand in for the form', async ({ page }) => {
    await page.goto(SX);
    await expect(page.locator('.sx-lead')).toContainText('Finish line');
    for (const id of ['box', 'travels', 'rooms', 'import', 'layers', 'gate']) await expect(page.locator(`h2#${id}`)).toBeVisible();
    await expect(page.locator('[data-who-needs]')).toContainText('A retrieval agent in Agent Builder needs none of it');
    await expect(page.locator('[data-journey-map] svg')).toBeVisible();
    await expect(page.locator('[data-parts] code mark').first()).toHaveText('rqd_');
    await expect(page.locator('[data-rooms] tr[data-row="editable"] td')).toHaveText(['Yes', 'No', 'No']);
    await expect(page.locator('[data-rooms] tr[data-row="rqd_RequestDesk_SpendingLimit"] td strong')).toHaveText(['50', '500', '1000']);
    await expect(page.locator('[data-import-form]')).toBeHidden();
    await expect(page.locator('[data-outcome]')).toHaveCount(3);
    await expect(page.locator('[data-layer-stack] > li').first()).toHaveAttribute('data-layer', 'Unmanaged');
    await expect(page.locator('[data-gate-results] tr[data-status="failed"]')).toHaveCount(3);
    await expect(page.locator('[data-gate-results] tr[data-status="passed"]')).toHaveCount(17);
    expect(await page.locator('[data-gate-results] tr[data-status="failed"]').evaluateAll((els) => els.map((e) => (e as HTMLElement).dataset.check))).toEqual(['8', '9', '11']);
    await expect(page.locator('[data-gate-verdict]')).toContainText('Not ready. 3 checks failed');
    await expect(page.locator('[data-gate-failed] tbody tr')).toHaveCount(3);
    await expect(page.locator('[data-gate-all]')).not.toHaveAttribute('open', '');
    await expect(page.locator('[data-preferred]')).toContainText('Default Solution');
    await expect(page.locator('[data-delegated]')).toContainText('opt-in');
    await expect(page.locator('[data-managed-envs]')).toContainText('Managed Environments');
    await expect(page.locator('[data-import-mistake]')).toContainText('turn the workflow triggers off');
    await expect(page.locator('[data-live-checked]')).toContainText('keeps the state it was exported in');
    await expect(page.locator('[data-part="import"]')).not.toContainText(/turned the workflows on/i);
    await expect(page.locator('[data-gate-rerun]')).toBeHidden();
    // A fix choice still opens with no script, and says why.
    await page.locator('[data-fix-for="9"] details[data-right="yes"] summary').click();
    await expect(page.locator('[data-fix-for="9"] details[data-right="yes"] p')).toContainText('Right.');
    await page.locator('[data-gate-after] summary').click();
    await expect(page.locator('[data-gate-after]')).toContainText('All 20 checks passed');
    await expect(page.locator('body')).not.toContainText(/blocker/i);
  });

  test('the Bright Bikes variant reads too, and points to the gate on the main sample', async ({ page }) => {
    await page.goto(SX_BB);
    await expect(page.locator('[data-parts] code mark').first()).toHaveText('bb_');
    await expect(page.locator('[data-sample-link="bright-bikes"]')).toHaveAttribute('aria-current', 'page');
    await expect(page.locator('[data-part="gate"] a')).toHaveAttribute('href', `${SX}#gate`);
  });

  test('the tour pages read, with the diagram and its words', async ({ page }) => {
    for (const url of TOUR) {
      await page.goto(url);
      await expect(page.locator('[data-inline-diagram] svg')).toBeVisible();
      await expect(page.locator('.bb-model-diagram figcaption')).toContainText('The picture in words');
      await expect(page.locator('[data-banner="draft"]')).toContainText('Nobody has walked it');
      await expect(page.locator('[data-explorer-link] a')).toHaveAttribute('href', SX);
    }
  });
});

test.describe('Solution Explorer with a keyboard', () => {
  test('a skipped key fails the pretend import; both keys and values pass', async ({ page }) => {
    await page.goto(SX);
    const form = page.locator('[data-import-form]');
    await expect(form).toBeVisible();
    const selects = form.locator('select');
    await selects.first().focus();
    await page.keyboard.press('ArrowDown');
    await expect(selects.first()).toHaveValue('Request desk test account');
    await form.locator('input[data-value="rqd_RequestDesk_LogFileLocation"]').fill('Request log - test copy');
    await form.locator('input[data-value="rqd_RequestDesk_ApproverAddress"]').fill('you@example.com');
    await form.getByRole('button', { name: 'Run the pretend import' }).focus();
    await page.keyboard.press('Enter');
    const result = page.locator('[data-import-result]');
    await expect(result).toHaveAttribute('data-outcome', 'failed');
    await expect(result).toBeFocused();
    await expect(result.locator('[data-import-lines]')).toContainText('Request Desk - Ask Approver cannot run');
    await expect(page.locator('[data-import-status]')).toContainText('Practice result: failed');

    await selects.nth(1).selectOption('Request desk test account');
    await form.getByRole('button', { name: 'Run the pretend import' }).click();
    await expect(result).toHaveAttribute('data-outcome', 'passed');
    await expect(result.locator('[data-import-effective] tbody tr').first()).toContainText('500 (the default)');
  });

  test('the trap: dev values in the export fail, and test uses 50', async ({ page }) => {
    await page.goto(SX);
    const form = page.locator('[data-import-form]');
    for (const s of await form.locator('select').all()) await s.selectOption('Request desk test account');
    // The trap shows dev's value in the note, so a typed test value never vanishes unseen.
    const limit = form.locator('input[data-value="rqd_RequestDesk_SpendingLimit"]');
    await limit.fill('750');
    await form.getByLabel(/The trap/).check();
    await expect(limit).toHaveValue('50');
    await expect(limit).toHaveJSProperty('readOnly', true);
    await form.getByRole('button', { name: 'Run the pretend import' }).click();
    const result = page.locator('[data-import-result]');
    await expect(result).toHaveAttribute('data-outcome', 'failed');
    await expect(result.locator('[data-import-effective] tbody tr').first()).toContainText('50 (from dev)');
    await form.getByLabel(/The trap/).uncheck();
    await expect(limit).toHaveValue('750');
    await expect(limit).toHaveJSProperty('readOnly', false);
  });

  test('pick the three right fixes by keyboard, run the gate again, and every check passes', async ({ page }) => {
    await page.goto(SX);
    const before = await keys(page);
    for (const id of ['8', '9', '11']) {
      const summary = page.locator(`[data-fix-for="${id}"] details[data-right="yes"] summary`);
      await summary.focus();
      await page.keyboard.press('Enter');
      await expect(page.locator(`[data-fix-for="${id}"] details[data-right="yes"]`)).toHaveAttribute('open', '');
    }
    await page.getByRole('button', { name: 'Run the gate again with my fixes' }).focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('[data-gate-verdict]')).toContainText('All 20 checks passed');
    await expect(page.locator('[data-gate-results] tr[data-status="failed"]')).toHaveCount(0);
    await expect(page.locator('[data-gate-status]')).toContainText('All 20 checks passed');
    await expect(page.locator('[data-gate-failed]')).toContainText('No failed checks');
    // A wrong fix leaves its check failed.
    await page.locator('[data-fix-for="9"] details[data-right="no"] summary').first().click();
    await page.getByRole('button', { name: 'Run the gate again with my fixes' }).click();
    await expect(page.locator('[data-gate-results] tr[data-status="failed"]')).toHaveCount(1);
    await expect(page.locator('[data-gate-results] tr[data-check="9"]')).toHaveAttribute('data-status', 'failed');
    await expect(page.locator('[data-gate-results] tr[data-check="9"] [data-status-word]')).toHaveText('Failed');
    await expect(page.locator('[data-gate-failed] tr[data-failed-check]')).toHaveCount(1);
    // Closing the right fix's fold to read on keeps it as the pick.
    const right9 = page.locator('[data-fix-for="9"] details[data-right="yes"]');
    await right9.locator('summary').click();
    await right9.locator('summary').click();
    await expect(right9).not.toHaveAttribute('open', '');
    await page.getByRole('button', { name: 'Run the gate again with my fixes' }).click();
    await expect(page.locator('[data-gate-results] tr[data-status="failed"]')).toHaveCount(0);
    // Nothing is stored: no new storage keys and no cookies.
    expect(await keys(page)).toEqual(before);
    expect(before.cookie).toBe('');
  });
});

test('no third-party requests on the explorer and the tour', async ({ page }) => {
  const hosts = new Set<string>();
  page.on('request', (r) => hosts.add(new URL(r.url()).hostname));
  for (const url of [SX, SX_BB, ...TOUR]) await page.goto(url);
  expect([...hosts]).toEqual(['127.0.0.1']);
});

test.describe('axe', () => {
  for (const theme of ['light', 'dark'] as const) {
    for (const url of [SX, SX_BB, ...TOUR]) {
      test(`${url.replace(BASE, '')} has no violations (${theme})`, async ({ page }) => {
        test.setTimeout(60_000);
        await page.emulateMedia({ colorScheme: theme });
        await page.addInitScript((t) => localStorage.setItem('starlight-theme', t), theme);
        await page.goto(url);
        // Open every fold so hidden text is checked too.
        await page.evaluate(() => document.querySelectorAll('details').forEach((d) => { d.removeAttribute('name'); d.open = true; }));
        const r = await new AxeBuilder({ page }).withTags(TAGS).analyze();
        expect(r.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
      });
    }
  }
});

test.describe('phone, 390 x 844', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('the explorer and tour reflow: no sideways page scroll, finish line on the first screen', async ({ page }) => {
    for (const url of [SX, ...TOUR]) {
      await page.goto(url);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow, url).toBeLessThanOrEqual(0);
      const lead = page.locator(url === SX ? '.sx-lead' : '.bb-promise').first();
      const box = await lead.boundingBox();
      expect(box!.y, url).toBeLessThan(844);
    }
  });
});

test('the journey map is drawn in currentColor, with a text version', async ({ page }) => {
  await page.goto(TOUR[0]);
  // Parity fix 1 (#72): on a phone the map sits in the closed Details box after the story.
  await openPhoneFold(page);
  const map = page.locator('[data-journey-map]');
  await expect(map.getByRole('img', { name: /three stations, a Cowork branch, two bands/ })).toBeVisible();
  const svg = await map.locator('svg').innerHTML();
  expect(svg).toContain('currentColor');
  expect(svg).not.toMatch(/(fill|stroke)="#[0-9a-f]/i);
  for (const t of ['Retrieval', 'Cowork skills', 'Task', 'Autonomous']) await expect(map.locator('figcaption')).toContainText(t);
  await expect(map.locator('figcaption')).toContainText('need none of this');
});
