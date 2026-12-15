import { test, expect } from '@playwright/test';
import { BASE } from '../playwright.config';
import { openHomeMore, openStepHelp, sitePages } from './helpers';

const slug = 'level-50-see-it';
const key = 'copilot-skills-labs:progress:v1';
const quiz = { best: 3, last: 2, total: 3, attempts: 2, passed: true, at: '2026-01-05T10:00:00Z' };
const backup = (ticks: Record<string, boolean>) => ({ v: 1, days: [], labs: { [slug]: { ticks, checks: {}, quiz } } });

test('an old quiz and a partial imported checklist cannot grant the lab certificate', async ({ page }) => {
  await page.goto(`${BASE}/trophies/`);
  const slot = page.locator(`[data-slot="${slug}"]`);
  const count = Number(await slot.getAttribute('data-exercises'));
  const ticks = Object.fromEntries(Array.from({ length: count }, (_, i) => [`exercise-${i + 1}`, true]));
  ticks['exercise-1'] = false;
  ticks['retired-step'] = true;
  await page.evaluate(([k, data]) => localStorage.setItem(k, data), [key, JSON.stringify(backup({}))]);
  await page.reload();
  await expect(slot.locator('[data-status]')).toContainText('Exercises ticked: 0');
  await Promise.all([page.waitForNavigation(), page.locator('[data-import]').setInputFiles({
    name: 'practice.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(backup(ticks))),
  })]);
  await expect(slot.locator('[data-cert]')).toHaveText('Make a quiz certificate');
  await slot.locator('[data-cert]').click();
  await expect(page.locator('[data-cert-text]')).toHaveValue(/I passed the practice quiz/);
  await expect(page.locator('[data-cert-text]')).not.toHaveValue(/finished|practised sorting|ticked every exercise/i);
  await expect(page.locator('[data-cert-card]')).toHaveAttribute('alt', /Quiz passed/);
  await page.goto(`${BASE}/progress/`);
  // S7: Levels 200 and 300 are contract v2 drafts, left off progress until walked (isDraft).
  await expect(page.locator('[data-stat="levels"]')).toHaveText('0 of 4'); // Levels 50 to 300: A3 left draft in waves 13a and 13b, and A0b (Level 200) in wave 13e (#72).
  await expect(page.locator('[data-labs] li').first()).toContainText(`${count - 1} of ${count}`);
  await page.goto(`${BASE}/labs/${slug}/`);
  await page.locator('[data-tick="exercise-1"]').check();
  await page.goto(`${BASE}/trophies/`);
  await slot.getByRole('button', { name: 'Make a lab certificate' }).click();
  await expect(page.locator('[data-cert-card]')).toHaveAttribute('alt', /exercises self-checked/);
  await expect(page.locator('[data-cert-text]')).toHaveValue(/Nobody checked my work/);
});

test('a zero-attempt file cannot replace an earned quiz', async ({ page }) => {
  await page.goto(`${BASE}/trophies/`);
  const data = backup({});
  const invalid = { ...data, labs: { [slug]: { ...data.labs[slug], quiz: { ...quiz, attempts: 0 } } } };
  await page.evaluate(([k,v]) => localStorage.setItem(k,v), [key, JSON.stringify(data)]);
  await page.locator('[data-import]').setInputFiles({
    name: 'practice.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(invalid)),
  });

  await expect(page.locator('[data-backup-status]')).toContainText('Nothing was changed');
  expect(await page.evaluate(k => JSON.parse(localStorage.getItem(k)!), key)).toEqual(data);
});

test('only current practice emails count towards the inbox certificate and time', async ({ page }) => {
  await page.goto(`${BASE}/trophies/`);
  const items = Object.fromEntries(Array.from({ length: 10 }, (_, i) => [i + 2, { done: true }]));
  const data = { ...backup({}), sim: { items, elapsedMs: 90000, finishedAt: quiz.at, traps: {} } };
  await Promise.all([page.waitForNavigation(), page.locator('[data-import]').setInputFiles({
    name: 'practice.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(data)),
  })]);
  await expect(page.locator('[data-inbox-cert]')).toBeHidden();
  await expect(page.locator('[data-receipts]')).toContainText('Sorted 9 practice emails by hand');
  await page.goto(`${BASE}/progress/`);
  await expect(page.locator('[data-stat="sort"]')).toHaveText('9 of 10 sorted');
});

test('every file action has adjacent guidance, including generated files before use', async ({ page }) => {
  test.setTimeout(120_000);
  const actions = 'a[download],a[href*="/downloads/"],button[data-ics],button[data-export],button[data-download],button[data-byo-csv],button[data-fb-export],button[data-fk-zip]';
  for (const { path } of sitePages()) {
    await page.goto(BASE + path);
    const missing = await page.locator(actions).evaluateAll(els => els.filter(el => {
      let next = el.nextElementSibling;
      while (next?.matches('br, .fk-meta')) next = next.nextElementSibling;
      return !next?.matches('[data-file-hint]') || !next.textContent?.trim();
    }).map(el => el.textContent?.trim()));
    expect(missing, path).toEqual([]);
  }
});

test('unsure is not Chat entitlement; the first decision unlocks the pack', async ({ page }) => {
  await page.goto(`${BASE}/`);
  // Calm home (#72): the access check waits behind "More ways to learn".
  await openHomeMore(page);
  const form = page.locator('#access-home');
  await form.locator('[data-access-none]').click();
  await expect(form).not.toContainText('Always');
  await form.getByLabel('Copilot Studio credits').check();
  await expect(form.locator('[data-verdict="studio"]')).toContainText('Ask your IT team');
  await expect(form).not.toContainText('Every floor path is open');
  await page.goto(`${BASE}/how-to-use/`);
  await expect(page.locator('main')).toContainText('Levels 200 and 300 need Copilot Studio');
  await page.goto(`${BASE}/labs/${slug}/`);
  // On a Use page the first decision sits in the closed Details fold (critic-u0-u1-users.md, fix 1).
  const details = page.locator('[data-mission-details]');
  if (await details.count()) await details.locator(':scope > summary').click();
  const block = page.locator('[data-first-decision]');
  await expect(block.getByRole('link', {name:'Download all ten'})).toHaveCount(0);
  for (const pick of ['now','later','skip']) {
    const choice = block.locator(`[data-pick="${pick}"]`);
    await choice.locator('summary').click();
    await expect(choice.getByRole('link', { name:'Download all ten' })).toHaveAttribute('href', /\.zip$/);
    await choice.locator('summary').click();
  }
  // Calm layout (#72): a step's click-by-click help waits behind its one Help button.
  await openStepHelp(page);
  const help = page.locator('.bb-stephelp').first();
  await help.locator('summary').click();
  await expect(help.locator('a').first()).toHaveAttribute('href', `${BASE}/try-one/`);
});

test('blank goals stay blank and clearing cancels pending local saves', async ({ page }) => {
  await page.goto(`${BASE}/briefing-builder/`);
  await page.clock.install();
  await page.locator('#bf-role').fill('I check orders');
  await expect(page.locator('[data-brief-out="daily"]')).not.toContainText('My goals:');
  await page.locator('[data-brief-clear]').click();
  await page.clock.fastForward(1000);
  await page.reload();
  await expect(page.locator('#bf-role')).toHaveValue('');
});
