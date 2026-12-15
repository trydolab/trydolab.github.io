import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { strFromU8, unzipSync } from 'fflate';
import { BASE } from '../playwright.config';
import { openPhoneFold } from './helpers';
import { LOG_COLUMNS, toCsv } from '../src/lib/triage-log.mjs';

const at = (p: string) => `${BASE}${p}`;

test.describe('Phase 11a honesty fixes', () => {
  test('the pilot card holds Go until both safety rules are tested', async ({ page }) => {
    await page.goto(at('/pilot-card/'));
    await page.locator('#pc-hand').fill('60');
    await page.locator('#pc-helper').fill('20');
    await page.locator('#pc-week').fill('30');
    await page.locator('#pc-right').fill('10');
    await page.locator('input[name="call"][value="go"]').check({ force: true });
    const call = page.locator('[data-out="call"]');
    await expect(call).toHaveText('Not yet. Test both safety rules first.');
    await expect(page.locator('[data-out="rules"]')).toContainText('Not tested yet.');
    await page.locator('input[name="person"]').check({ force: true });
    await expect(call).toHaveText('Not yet. Test both safety rules first.');
    await page.locator('input[name="traps"]').check({ force: true });
    await expect(call).toHaveText('Go. Run a small, watched pilot.');
    await page.locator('#pc-right').fill('8');
    await expect(call).toHaveText('Not yet. The numbers do not show Go.');
  });

  test('an old imported Go stays held and an invalid score cannot unlock it', async ({ page }) => {
    await page.goto(at('/trophies/'));
    const progress = {
      v: 1, labs: {}, days: [],
      pilot: { hand: '60', helper: '20', week: '30', right: '9', call: 'go', real: 'on' },
    };
    await page.locator('#import-file').setInputFiles({
      name: 'old-progress.json', mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify(progress)),
    });
    await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('copilot-skills-labs:progress:v1') ?? '{}').pilot?.call)).toBe('go');
    await page.goto(at('/pilot-card/'));
    const call = page.locator('[data-out="call"]');
    await expect(call).toHaveText('Not yet. Test both safety rules first.');
    await expect(page.locator('[data-rule-state]').filter({ hasText: 'Not tested yet.' })).toHaveCount(2);
    await page.locator('#pc-right').fill('8.9');
    for (const rule of ['person', 'traps']) {
      await page.locator(`input[name="${rule}"]`).focus();
      await page.keyboard.press('Space');
    }
    await expect(call).toHaveText('Not yet. The numbers do not show Go.');
    await page.locator('#pc-right').fill('9');
    await expect(call).toHaveText('Go. Run a small, watched pilot.');
    await page.locator('input[name="person"]').focus();
    await page.keyboard.press('Space');
    await expect(call).toHaveText('Not yet. Test both safety rules first.');
  });

  test('the pilot card holds Go while the weekly estimate is missing or impossible', async ({ page }) => {
    await page.goto(at('/pilot-card/'));
    await page.locator('#pc-hand').fill('60');
    await page.locator('#pc-helper').fill('20');
    await page.locator('#pc-right').fill('10');
    for (const rule of ['person', 'traps']) await page.locator(`input[name="${rule}"]`).check();
    await page.locator('input[name="call"][value="go"]').check();
    const call = page.locator('[data-out="call"]');
    await expect(call).toHaveText('Not yet. The numbers do not show Go.');
    await page.locator('#pc-week').fill('100000');
    await expect(page.locator('[data-out="saved-note"]')).toContainText('A week is not that long');
    await expect(call).toHaveText('Not yet. The numbers do not show Go.');
    await page.locator('#pc-week').fill('30');
    await expect(call).toHaveText('Go. Run a small, watched pilot.');
  });

  test('Level 200 rows pass self-check without calling unrecorded minutes zero', async ({ page }) => {
    const rows = [
      ['T-0001', '2026-12-07', 'Customer', '[Bright Bikes] Quote', 'Quote', 'Normal', 'Approved', '', '', 'Y', 'draft_reply'],
      ['T-0002', '2026-12-07', 'Customer', '[Bright Bikes] Quote retry', 'Quote', 'Normal', 'Rejected', '', '', 'Y', 'draft_reply'],
      ['T-0003', '2026-12-07', 'Customer', '[Bright Bikes] Escalate', 'Escalate', 'High', 'None', '', '', 'Y', 'human_only'],
      ['T-0004', '2026-12-07', 'Customer', '[Bright Bikes] Quote pending', 'Quote', 'Normal', 'Draft', '', '', 'N', 'draft_reply'],
    ];
    await page.goto(at('/self-check/'));
    await page.locator('[data-sc-file]').setInputFiles({
      name: 'triage-log.csv', mimeType: 'text/csv', buffer: Buffer.from(toCsv([LOG_COLUMNS, ...rows])),
    });
    await expect(page.locator('[data-sc-head]')).toHaveText('Your log passes');
    await expect(page.locator('[data-sc-summary]')).toContainText('4 rows');
    const notes = page.locator('[data-sc-group="notes"]');
    await expect(notes).toContainText('4 rows have no "by hand" minutes yet');
    await expect(notes).toContainText('4 rows have no "new way" minutes yet');
  });

  test('the workshop picker warns before download when 60 minutes changes the finish line', async ({ page }) => {
    await page.goto(at('/facilitators/workshop-pack/'));
    const form = page.locator('[data-fk-pack]');
    await form.locator('[data-fk-level]').selectOption('level-200');
    const box = page.locator('[data-fk-finish-box]');
    await expect(box.locator('[data-fk-finish]:visible')).toHaveCount(1);
    await expect(box.locator('[data-fk-finish-warn]:visible')).toHaveCount(0);
    await form.getByLabel(/60/).first().check();
    const warn = box.locator('[data-fk-finish-warn]:visible');
    await expect(warn).toContainText('Heads up: 60 minutes changes the finish line.');
    await expect(warn).toContainText('Guard, Publish and Connect');
    await expect(box.locator('[data-fk-finish-text]:visible')).toContainText('It is not ready to use.');
    const [download] = await Promise.all([page.waitForEvent('download'), form.locator('[data-fk-zip]').click()]);
    const files = unzipSync(readFileSync((await download.path())!));
    const readme = strFromU8(files['workshop-pack/README.md']);
    expect(readme).toContain('Heads up: 60 minutes changes the finish line.');
    expect(readme).toContain('Finish line at 60 minutes:');
    expect(strFromU8(files['workshop-pack/run-sheet-level-200-60.md'])).toContain('**Finish line at 60 minutes:**');
  });

  test('the manager why slide keeps the study caveat visible', async ({ page }) => {
    await page.goto(at('/facilitators/slides/manager-15/'));
    const caveat = page.locator('[data-slide-caveat]').first();
    await page.getByRole('button', { name: 'Next' }).click();
    await expect(caveat).toBeVisible();
    await expect(caveat).toContainText('not a prediction');
  });

  test('the pilot kit says it is a learner usability pilot, not a business pilot', async ({ page }) => {
    await page.goto(at('/facilitators/pilot-kit/'));
    await expect(page.locator('[data-fk-pilot-kind]')).toContainText('It is not a business pilot.');
  });

  // Critic fix 7 (#81): 0.13 credits a step is a standard-harness rate, misapplied to this harness.
  // The box now quotes the measured cost of one email instead.
  test('Level 200 shows a cost box', async ({ page }) => {
    await page.goto(at('/labs/level-200-build-a-helper/'));
    // A v2 autonomous step (#81): on a phone the cost box sits in the closed Details box (PhoneFold, #72).
    await openPhoneFold(page);
    const box = page.locator('[data-cost-box]');
    await expect(box).toBeVisible();
    await expect(box).toContainText('6.78 credits metered');
  });

  // S7: the mail-trigger step moved from Level 200 to the trigger lab (module spec A0b and A1).
  test('the trigger lab explains that the email trigger checks for a tag anywhere in the subject', async ({ page }) => {
    await page.goto(at('/labs/autonomous-trigger/'));
    const step = page.locator('.bb-steps > li').filter({ hasText: 'Set Subject Filter to [Bright Bikes TEST]' });
    await expect(step).toContainText('The tag can appear anywhere in the subject.');
  });
});
