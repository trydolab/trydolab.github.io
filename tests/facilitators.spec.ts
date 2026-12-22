import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { strFromU8, unzipSync } from 'fflate';
import { BASE } from '../playwright.config';

const at = (p: string) => `${BASE}${p}`;

test.describe('facilitator kit', () => {
  test('the hub links to every guide and tool', async ({ page }) => {
    await page.goto(at('/facilitators/'));
    await expect(page.locator('h1')).toHaveCount(1);
    for (const href of ['level-50', 'level-100', 'level-100-catch-up', 'level-100-skills', 'level-200', 'level-300', 'manager-15', 'workshop-pack', 'pilot-kit']) {
      await expect(page.locator(`main a[href*="/facilitators/${href}/"]`).first()).toBeAttached();
    }
    // The site is English only, so no page has a language picker.
    await expect(page.locator('starlight-lang-select')).toHaveCount(0);
  });

  test('the length picker swaps run sheets and remembers the choice', async ({ page }) => {
    await page.goto(at('/facilitators/level-100/'));
    const picker = page.locator('[data-fk-picker]');
    await expect(picker).toBeVisible();
    await expect(page.locator('[data-fk-len="90"]').first()).toBeVisible();
    await expect(page.locator('[data-fk-len="60"]').first()).toBeHidden();
    await picker.getByLabel(/60/).check();
    await expect(page.locator('[data-fk-len="60"]').first()).toBeVisible();
    await expect(page.locator('[data-fk-len="90"]').first()).toBeHidden();
    await expect(page.locator('[data-fk-len-link]')).toHaveAttribute('href', /run-sheet-level-100-60\.md$/);
    await page.reload();
    await expect(picker.getByLabel(/60/)).toBeChecked();
    await expect(page.locator('[data-fk-len="60"]').first()).toBeVisible();
  });

  test('a checklist keeps its ticks after a reload and can be cleared', async ({ page }) => {
    await page.goto(at('/facilitators/level-50/'));
    const list = page.locator('[data-fk-list]').first();
    const id = await list.getAttribute('data-fk-list');
    const first = list.locator('input[type="checkbox"]').first();
    await first.check();
    await page.reload();
    await expect(first).toBeChecked();
    await page.locator(`[data-fk-reset="${id}"]`).click();
    await expect(first).not.toBeChecked();
    await page.reload();
    await expect(first).not.toBeChecked();
  });

  test('the workshop pack builds a real zip', async ({ page }) => {
    await page.goto(at('/facilitators/workshop-pack/'));
    const form = page.locator('[data-fk-pack]');
    await expect(form).toBeVisible();
    await form.locator('[data-fk-level]').selectOption({ index: 1 });
    await form.getByLabel(/60/).first().check();
    await expect(page.locator('[data-fk-sheet-preview][data-length="60"]:visible')).toHaveCount(1);
    const checked = await form.locator('input[name="file"]:checked').count();
    expect(checked).toBeGreaterThan(0);
    const [download] = await Promise.all([page.waitForEvent('download'), form.locator('[data-fk-zip]').click()]);
    expect(download.suggestedFilename()).toMatch(/^bright-bikes-workshop-.+-60\.zip$/);
    const files = unzipSync(readFileSync((await download.path())!));
    expect(Object.keys(files)).toEqual(expect.arrayContaining([
      'workshop-pack/run-sheet-level-100-60.md',
      'workshop-pack/slides-level-100.html',
      'workshop-pack/answer-key.md',
    ]));
    expect(Object.keys(files)).toHaveLength(checked + 1);
    expect(Object.values(files).every((file) => file.length > 0)).toBe(true);
    await page.reload();
    await expect(form.getByLabel(/60/).first()).toBeChecked();
  });

  test('the workshop picker shows only the session files until asked', async ({ page }) => {
    await page.goto(at('/facilitators/workshop-pack/'));
    const form = page.locator('[data-fk-pack]');
    const boxes = form.locator('input[name="file"]');
    const total = await boxes.count();
    const ticked = await form.locator('input[name="file"]:checked').count();
    expect(ticked).toBeLessThan(total);
    await expect(boxes.filter({ visible: true })).toHaveCount(ticked);
    const row = form.locator('.fk-files li:visible').first();
    expect(await row.evaluate((li) => (li as HTMLElement).offsetHeight - li.querySelector('label')!.offsetHeight)).toBeLessThan(8);
    await expect(page.locator('details.fk-every[open]')).toHaveCount(0);

    await form.getByRole('button', { name: `Show all ${total} files` }).click();
    await expect(boxes.filter({ visible: true })).toHaveCount(total);
    // A pack file says what it is, then its file name.
    await expect(form.getByRole('checkbox', { name: 'Level 300 answer key l300-answer-key.md' })).toBeVisible();
    await form.getByRole('button', { name: 'Show fewer files' }).click();
    await expect(boxes.filter({ visible: true })).toHaveCount(ticked);
  });

  test('Manager 15 downloads a 15-minute pack without changing the saved workshop length', async ({ page }) => {
    await page.goto(at('/facilitators/workshop-pack/'));
    const form = page.locator('[data-fk-pack]');
    await form.getByLabel(/120/).first().check();
    await form.locator('[data-fk-level]').selectOption('manager');
    await expect(form.locator('[data-fk-pack-length]')).toBeHidden();
    const [download] = await Promise.all([page.waitForEvent('download'), form.locator('[data-fk-zip]').click()]);
    expect(download.suggestedFilename()).toBe('bright-bikes-workshop-manager-15.zip');
    const files = unzipSync(readFileSync((await download.path())!));
    expect(Object.keys(files).sort()).toEqual([
      'README.md', 'manager-15.md', 'safe-to-try-charter.md', 'slides-manager-15.html', 'team-challenge.md',
    ].map((file) => `workshop-pack/${file}`));
    expect(strFromU8(files['workshop-pack/manager-15.md'])).toContain('Open the card for email 7');
    await page.goto(at('/facilitators/level-50/'));
    await expect(page.locator('[data-fk-picker]').getByLabel(/120/)).toBeChecked();
  });

  test('a manager can reach the invoice trap without sorting every email', async ({ page }) => {
    await page.goto(at('/facilitators/manager-15/'));
    await page.getByRole('link', { name: 'Jump to the trap cards' }).click();
    await expect(page.getByRole('heading', { name: 'Spot the trap' })).toBeVisible();
    await expect(page.locator('[data-compare-wait]')).toBeVisible();
    const trap = page.getByRole('article', { name: 'The bill that looks fine' });
    await trap.getByRole('button', { name: 'No. The brake pads cost $2 too much a pair.' }).click();
    await expect(trap.getByText(/\$40 too much/)).toBeVisible();
  });

  test('slides move with the keyboard and show notes on N', async ({ page }) => {
    await page.goto(at('/facilitators/slides/level-200/'));
    const status = page.locator('[data-deck-status]');
    await expect(status).toHaveText(/^Slide 1 of \d+/);
    await expect(page.locator('.slide:visible')).toHaveCount(1);
    await page.keyboard.press('ArrowRight');
    await expect(status).toHaveText(/^Slide 2 of/);
    await expect(page).toHaveURL(/#slide-2$/);
    await page.keyboard.press('End');
    const total = Number((await status.textContent())!.match(/of (\d+)/)![1]);
    await expect(status).toHaveText(new RegExp(`^Slide ${total} of ${total}`));
    await page.keyboard.press('Home');
    await expect(status).toHaveText(/^Slide 1 of/);
    await expect(page.locator('.slide.is-current .slide-notes')).toBeHidden();
    await page.keyboard.press('n');
    await expect(page.locator('.slide.is-current .slide-notes')).toBeVisible();
    await expect(page.locator('[data-deck-notes]')).toHaveAttribute('aria-pressed', 'true');
    const before = await page.evaluate(() => document.documentElement.dataset.theme);
    await page.locator('[data-deck-theme]').click();
    expect(await page.evaluate(() => document.documentElement.dataset.theme)).not.toBe(before);
  });

  test('a deck link to a slide number opens that slide', async ({ page }) => {
    await page.goto(at('/facilitators/slides/manager-15/#slide-3'));
    await expect(page.locator('[data-deck-status]')).toHaveText(/^Slide 3 of/);
    await page.getByRole('link', { name: 'Skip to the first slide' }).focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('[data-deck-status]')).toHaveText(/^Slide 1 of/);
    await expect(page.locator('.slide.is-current h2')).toBeFocused();
  });

  test('printing one sheet shows that sheet, not a blank page', async ({ page }) => {
    await page.addInitScript(() => (window.print = () => {}));
    await page.goto(at('/facilitators/pilot-kit/'));
    await page.getByRole('button', { name: 'Print the consent text' }).click();
    await page.emulateMedia({ media: 'print' });
    await expect(page.locator('#fk-consent')).toBeVisible();
    await expect(page.locator('#fk-invite')).toBeHidden();
    await expect(page.locator('.bb-reading')).toBeHidden();
  });

  test('printing a whole guide keeps its title', async ({ page }) => {
    await page.goto(at('/facilitators/level-50/'));
    await page.emulateMedia({ media: 'print' });
    await expect(page.locator('h1')).toBeVisible();
    await expect(page.locator('.bb-reading')).toBeHidden();
  });

  test('the pilot invitation uses only made-up addresses', async ({ page }) => {
    await page.goto(at('/facilitators/pilot-kit/'));
    const text = await page.locator('#fk-invite').innerText();
    expect(text).toContain('[Bright Bikes]');
    for (const m of text.match(/[\w.+-]+@[\w.-]+/g) ?? []) expect(m).toMatch(/@example\.com$|\.invalid$/);
  });
});
