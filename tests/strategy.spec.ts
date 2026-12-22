import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { BASE } from '../playwright.config';
import { sitePages } from './helpers';

const KEY = 'copilot-skills-labs:progress:v1';
const labPages = sitePages().filter((p) => p.path.startsWith('/labs/') && p.path !== '/labs/');

test('every step on every lab page has exactly one Report this step link with the right fields', async ({ page }) => {
  // Every path is built now (#72): this walks every lab page once, so it needs more than the default 30 seconds.
  test.setTimeout(120_000);
  expect(labPages.length).toBeGreaterThan(0);
  for (const p of labPages) {
    await page.goto(`${BASE}${p.path}`);
    const wholeLab = new URL(await page.locator('a[data-report-lab]').getAttribute('href') ?? '');
    expect(new URL(wholeLab.searchParams.get('page') ?? '').pathname).toBe(`${BASE}${p.path}`);
    // The question and the link read as two phrases, not "out of date?Report".
    expect(await page.locator('.bb-lab-issue').evaluate((el) => el.textContent!.replace(/\s+/g, ' ').trim()), p.path)
      .toBe('Something wrong or out of date? Report an issue with this lab.');
    const steps = await page.locator('.bb-steps > li').evaluateAll((items) => items.map((item) => ({
      stepId: item.id,
      hrefs: Array.from(item.querySelectorAll('a[data-report-step]'), (link) => link.getAttribute('href')),
    })));
    expect(steps.length).toBeGreaterThan(0);
    for (const { stepId, hrefs } of steps) {
      expect(hrefs, `${p.path}#${stepId}`).toHaveLength(1);
      const url = new URL(hrefs[0] ?? '');
      expect(url.pathname).toMatch(/\/issues\/new$/);
      expect(url.searchParams.get('template')).toBe('step-broken.yml');
      expect(url.searchParams.get('lab')).toBe(p.path.split('/').filter(Boolean).pop());
      expect(url.searchParams.get('step')).toBe(stepId);
      expect(new URL(url.searchParams.get('page') ?? '').pathname).toBe(`${BASE}${p.path}`);
      expect(url.searchParams.get('verified')).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(url.searchParams.get('commit')).toBeTruthy();
      expect(url.searchParams.get('labels')).toContain('bug');
    }
  }
});

test('the Report this step link sits in the same place in every step', async ({ page }) => {
  await page.goto(`${BASE}/labs/sample-placeholder/`);
  const positions = await page.$$eval('.bb-steps > li', (lis) =>
    lis.map((li) => li.querySelector('[data-report-step]')?.parentElement?.className.split(' ')[0]),
  );
  expect(new Set(positions)).toEqual(new Set(['bb-stephelp-foot']));
});

test('every report link opens an issue form that exists', () => {
  const form = readFileSync('.github/ISSUE_TEMPLATE/step-broken.yml', 'utf8');
  for (const id of ['lab', 'step', 'page', 'verified', 'commit']) expect(form).toMatch(new RegExp(`id: ${id}\\b`));
  expect(readFileSync('.github/ISSUE_TEMPLATE/config.yml', 'utf8')).toContain('blank_issues_enabled: false');
});

test('freshness chip shows the date, the surface and a word, not just a colour', async ({ page }) => {
  await page.goto(`${BASE}/labs/level-50-see-it/`);
  const chip = page.locator('[data-fresh]');
  await expect(chip).toContainText('Verified');
  await expect(chip).toContainText('13 December 2026');
  await expect(chip).toContainText('Copilot Chat (web) and Cowork (web)');
  await expect(chip.locator('[data-fresh-word]')).toHaveText(/Fresh|Check soon|May be out of date/);
});

test('a lab older than 90 days shows the stale banner', async ({ page }) => {
  await page.clock.install({ time: new Date('2027-06-01T09:00:00Z') });
  await page.goto(`${BASE}/labs/level-50-see-it/`);
  await expect(page.locator('[data-fresh]')).toHaveAttribute('data-state', 'stale');
  await expect(page.getByText('This page may be out of date.')).toBeVisible();
});

test('the lab shows the first-win promise and uses the label manifest text', async ({ page }) => {
  await page.goto(`${BASE}/labs/sample-placeholder/`);
  await expect(page.getByText('Within 5 minutes')).toBeVisible();
  await expect(page.getByText('Open Copilot Chat. Paste this prompt')).toBeVisible();
});

test('privacy and accessibility pages are linked and readable', async ({ page }) => {
  for (const name of ['privacy', 'accessibility']) {
    await page.goto(`${BASE}/${name}/`);
    await expect(page.locator('h1')).toBeVisible();
  }
});

test('the site serves one set of English pages', async ({ page }) => {
  await page.goto(`${BASE}/safety/`);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('starlight-lang-select')).toHaveCount(0);
  const alternateLink = ['href', 'lang'].join('');
  await expect(page.locator(`[lang]:not([lang="en"]), [${alternateLink}]`)).toHaveCount(0);
});

// Pagefind renders a type="text" input (role textbox) inside a role="search" form, not a searchbox.
const searchInput = (dialog: import('@playwright/test').Locator) =>
  dialog.getByRole('search', { name: 'Search this site' }).getByRole('textbox', { name: 'Search' });

test('built search still returns results', async ({ page }) => {
  await page.goto(`${BASE}/`);
  await page.getByRole('button', { name: /^Search/ }).first().click();
  const search = page.getByRole('dialog', { name: 'Search', exact: true });
  await searchInput(search).fill('Inbox simulator');
  await expect(search.getByRole('link', { name: /Inbox simulator/i }).first()).toBeVisible();
  await searchInput(search).fill('zzqqxx');
  await expect(search.getByText('No results for zzqqxx')).toBeVisible();
});

test('search works with the keyboard only', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Ctrl+K is a desktop shortcut');
  await page.goto(`${BASE}/`);
  // The shortcut works once the search script has loaded and Pagefind has built its input.
  // Starlight builds it when the browser is idle; pressing Ctrl+K before then cannot focus it.
  await expect(page.getByRole('button', { name: /^Search/ }).first()).toBeEnabled();
  await expect(page.locator('#starlight__search input')).toBeAttached();
  await page.keyboard.press('Control+k');
  const search = page.getByRole('dialog', { name: 'Search', exact: true });
  await expect(searchInput(search)).toBeFocused();
  await page.keyboard.type('Inbox simulator');
  const first = search.getByRole('link', { name: /Inbox simulator/i }).first();
  await expect(first).toBeVisible();
  for (let i = 0; i < 5 && !(await first.evaluate((el) => el === document.activeElement)); i++) await page.keyboard.press('Tab');
  await expect(first).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/simulator\//);
  await expect(page.getByRole('button', { name: /^Search/ }).first()).toBeEnabled();
  await expect(page.locator('#starlight__search input')).toBeAttached();
  await page.keyboard.press('Control+k');
  await expect(search).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(search).toBeHidden();
});

test.describe('progress backup', () => {
  test('exports a file and imports it back, and rejects a bad file', async ({ page }) => {
    await page.goto(`${BASE}/trophies/`);
    await page.evaluate((k) => localStorage.setItem(k, JSON.stringify({ v: 1, labs: { 'sample-placeholder': { ticks: {}, checks: {}, quiz: { best: 3, last: 3, total: 3, attempts: 1, passed: true, at: '2026-12-10T10:00:00Z' } } }, days: [] })), KEY);
    await page.reload();
    const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Save progress to a file' }).click()]);
    expect(download.suggestedFilename()).toMatch(/^copilot-skills-labs-progress-\d{4}-\d{2}-\d{2}\.json$/);
    const path = await download.path();
    const saved = JSON.parse(readFileSync(path!, 'utf8'));
    expect(saved.labs['sample-placeholder'].quiz.passed).toBe(true);

    await page.evaluate((k) => localStorage.removeItem(k), KEY);
    await Promise.all([
      page.waitForEvent('framenavigated', (frame) => frame === page.mainFrame()),
      page.locator('[data-import]').setInputFiles(path!),
    ]);
    await expect(page.locator('[data-coin][data-title="Sample lab - sort one email"]')).toHaveAttribute('data-state', 'earned');
    const back = await page.evaluate((k) => JSON.parse(localStorage.getItem(k)!), KEY);
    expect(back.labs['sample-placeholder'].quiz.best).toBe(3);

    for (const broken of [
      '{"nope":1}',
      '{"v":1,"days":[],"labs":null}',
      '{"v":1,"days":[],"labs":{"sample-placeholder":{"checks":{}}}}',
    ]) {
      await page.locator('[data-import]').setInputFiles({ name: 'bad.json', mimeType: 'application/json', buffer: Buffer.from(broken) });
      await expect(page.locator('[data-backup-status]')).toContainText('not a progress file');
      const still = await page.evaluate((k) => JSON.parse(localStorage.getItem(k)!), KEY);
      expect(still.labs['sample-placeholder'].quiz.best).toBe(3);
    }
  });

  test('the privacy page names what the progress file really holds', async ({ page }) => {
    await page.goto(`${BASE}/trophies/`);
    await page.evaluate((k) => localStorage.setItem(k, JSON.stringify({ v: 1, labs: {}, days: [], you: { name: 'Sam', email: 'sam@example.com' }, pilot: { hand: '300' } })), KEY);
    await page.reload();
    const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Save progress to a file' }).click()]);
    const saved = JSON.parse(readFileSync((await download.path())!, 'utf8'));
    expect(saved.you.email).toBe('sam@example.com');
    expect(saved.pilot.hand).toBe('300');
    await page.goto(`${BASE}/privacy/`);
    const line = page.locator('main li', { hasText: 'A progress file' });
    await expect(line).toContainText('prompt library details');
    await expect(line).toContainText('pilot card numbers');
  });

  test('recovers from a damaged stored lab and lets the learner tick an exercise', async ({ page }) => {
    await page.addInitScript((k) => localStorage.setItem(k, '{"v":1,"days":[],"labs":{"sample-placeholder":{}}}'), KEY);
    await page.goto(`${BASE}/labs/sample-placeholder/`);
    await expect(page.locator('[data-summary]')).toContainText('0 of 2');
    await page.locator('input[data-tick]').first().check();
    await expect(page.locator('[data-summary]')).toContainText('1 of 2');
  });

  test('does not claim to import if local storage rejects the write', async ({ page }) => {
    await page.addInitScript((k) => {
      const set = Storage.prototype.setItem;
      Storage.prototype.setItem = function (key, value) {
        if (key === k) throw new DOMException('Storage is full', 'QuotaExceededError');
        return set.call(this, key, value);
      };
    }, KEY);
    await page.goto(`${BASE}/trophies/`);
    await page.locator('[data-import]').setInputFiles({
      name: 'progress.json',
      mimeType: 'application/json',
      buffer: Buffer.from('{"v":1,"days":[],"labs":{}}'),
    });
    await expect(page.locator('[data-backup-status]')).toContainText('could not save your progress');
    expect(await page.evaluate((k) => localStorage.getItem(k), KEY)).toBeNull();
  });

  test('shows a visible ring on the file picker when tabbing past export', async ({ page }) => {
    await page.goto(`${BASE}/trophies/`);
    await page.getByRole('button', { name: 'Save progress to a file' }).focus();
    await page.keyboard.press('Tab');
    await expect(page.locator('[data-import]')).toBeFocused();
    await expect(page.getByText('Load progress from a file', { exact: true })).toHaveCSS('outline-style', 'solid');
  });
});
