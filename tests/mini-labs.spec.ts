import { expect, test, type Locator } from '@playwright/test';
import { BASE } from '../playwright.config';
import { JOURNEYS } from '../src/data/journeys';
import { MINI_LABS } from '../src/data/mini-labs';
import { modules } from '../src/data/modules';

// Work the examples independently of the answers used by the checker.
type Entry = string | boolean;
const examples: Record<string, Entry[]> = {
  'repair-a-quote': ['45', 'Parts cost extra if needed.', 'Max will check the diary.'],
  'trim-the-handover': [false, true, false, true],
  'trace-a-deadline': ['24', 'Laptop policy', 'Desk note'],
  'answer-half': ['The hours policy sets core hours of 10:00 to 16:00.', 'Pay is not listed. Ask the office manager.'],
  'shape-a-skill': ['List each pasted order and date.', 'Mark “Check date” and stop for review.', 'Check date'],
  'sync-the-welcome': ['Meet at 09:30 in Room 2B.', '09:50', '10:00'],
  'preview-an-order': ['HDS-01', '150', '0'],
  'route-the-queue': ['Ask the lead', 'Refuse', 'Log'],
  'catch-a-repeat': [true, false, false, true],
  'stop-the-drill': ['4', '5', '1', '3', '2'],
  'pack-the-solution': [false, true, true, false, true],
  'bind-the-test-room': ['test-log', '300', 'Ask the lead'],
};

async function enter(row: Locator, value: Entry, wrong = false) {
  if (typeof value === 'boolean') {
    await row.getByRole('checkbox').setChecked(wrong ? !value : value);
  } else if (await row.getByRole('textbox').count()) {
    await row.getByRole('textbox').fill(wrong ? `${value}1` : value);
  } else if (await row.getByRole('combobox').count()) {
    const select = row.getByRole('combobox');
    const other = (await select.locator('option').allTextContents()).slice(1).find((v) => v !== value)!;
    await select.selectOption(wrong ? other : value);
  } else {
    const radio = wrong ? row.locator(`input[type=radio]:not([value="${value}"])`).first()
      : row.getByRole('radio', { name: value, exact: true });
    await radio.check();
  }
}

for (const mini of MINI_LABS) {
  const url = `${BASE}/mini-labs/${mini.slug}/`;
  test(`mini lab: ${mini.slug} checks each decision and links to the full exercise`, async ({ page, isMobile }) => {
    await page.goto(url);
    const form = page.getByRole('form', { name: mini.result });
    const status = form.getByRole('status');
    const check = form.getByRole('button', { name: 'Check my work' });
    const rows = form.locator('.choices > *');
    const example = examples[mini.slug];
    const progress = () => page.evaluate(() => localStorage.getItem('copilot-skills-labs:progress:v1'));
    const before = await progress();
    await expect(rows).toHaveCount(example.length);
    await check.click();
    await expect(status).toContainText('Not yet.');
    await form.getByText('Show a hint').click();
    await expect(form.getByText(mini.hint)).toBeVisible();
    for (const [i, value] of example.entries()) await enter(rows.nth(i), value);
    for (const [i, value] of example.entries()) {
      await enter(rows.nth(i), value, true);
      await check.click();
      await expect(status).toHaveText(/^Not yet\. .+/);
      await expect(form.getByText(mini.why)).toBeHidden();
      await enter(rows.nth(i), value);
    }
    await check.press('Enter');
    await expect(status).toContainText('matches the evidence');
    await expect(form.getByText(mini.why)).toBeVisible();
    if (isMobile) await page.evaluate(() => { document.documentElement.style.zoom = '2'; });
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
    if (isMobile) await page.evaluate(() => { document.documentElement.style.zoom = ''; });
    await enter(rows.first(), example[0], true);
    await expect(status).toBeEmpty();
    await expect(form.getByText(mini.why)).toBeHidden();
    await form.getByRole('button', { name: 'Start over' }).click();
    await expect(form.locator('input:checked, details[open]')).toHaveCount(0);
    for (const field of await form.locator('input[type=text], select').all()) await expect(field).toHaveValue('');
    expect(await progress()).toBe(before);

    const full = page.getByRole('link', { name: /^Full lab/ });
    const step = JOURNEYS.find((j) => j.id === mini.journey)?.steps.find((s) => s.id === mini.step);
    await expect(full).toHaveAttribute('href', `${BASE}/labs/${step?.lab}/?journey=${mini.journey}#exercise-${mini.exercise}`);
    await full.click();
    await expect(page.locator(`#exercise-${mini.exercise}`)).toBeVisible();
  });
}

test('a reload keeps answers and results on mini labs and module exercises', async ({ page }) => {
  const mini = MINI_LABS[0];
  await page.goto(`${BASE}/mini-labs/${mini.slug}/`);
  const form = page.getByRole('form', { name: mini.result });
  const rows = form.locator('.choices > *');
  for (const [i, value] of examples[mini.slug].entries()) await enter(rows.nth(i), value);
  await form.getByRole('button', { name: 'Check my work' }).click();
  await page.reload();
  await expect(form.getByRole('status')).toContainText('matches the evidence');
  await expect(rows.first().getByRole('textbox')).toHaveValue(examples[mini.slug][0] as string);
  await form.getByRole('button', { name: 'Start over' }).click();
  await page.reload();
  await expect(form.getByRole('status')).toBeEmpty();
  await expect(rows.first().getByRole('textbox')).toHaveValue('');

  await page.goto(`${BASE}/modules/${modules[0].slug}/`);
  await page.getByRole('navigation', { name: 'Exercises' }).getByRole('link').nth(1).click();
  const second = page.locator('#exercise-2 form');
  const first = second.locator('.choices :is(input, select)').first();
  if (await first.evaluate((el) => el instanceof HTMLSelectElement)) await first.selectOption({ index: 1 });
  else if ((await first.getAttribute('type')) === 'text') await first.fill('7');
  else await first.check();
  const state = () => first.evaluate((el) => (el as HTMLInputElement).type === 'text' || el instanceof HTMLSelectElement
    ? (el as HTMLInputElement).value : String((el as HTMLInputElement).checked));
  const chosen = await state();
  await second.getByRole('button', { name: 'Check my work' }).click();
  const result = await second.getByRole('status').textContent();
  await page.reload();
  await expect(second.getByRole('status')).toHaveText(result!);
  expect(await state()).toBe(chosen);
});

test('tick lists do not reward the first box, and options do not start with codes', () => {
  const tasks = [...MINI_LABS, ...modules.flatMap((m) => m.exercises)].map((t) => t.task);
  const lists = tasks.flatMap((t) => (t.kind === 'keep' ? [t.rows] : []));
  expect(lists.filter((list) => list[0].keep).length).toBeLessThanOrEqual(lists.length / 2);
  const labels = tasks.flatMap((t) => t.kind === 'keep' ? t.rows.map((r) => r.text)
    : t.kind === 'order' ? t.steps.map((s) => s.text)
      : t.fields.flatMap((f) => (f.kind === 'number' ? [f.label] : [f.label, ...f.options])));
  expect(labels.filter((label) => /^[A-Z]\d:/.test(label))).toEqual([]);
});

test('dropdown answers are not cut off on a small phone', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'Phone layout only');
  await page.setViewportSize({ width: 360, height: 740 });
  const dropdown = (t: (typeof MINI_LABS)[number]['task']) => t.kind === 'build' && t.fields.some((f) => f.kind === 'select');
  const paths = [
    ...MINI_LABS.filter((m) => dropdown(m.task)).map((m) => `mini-labs/${m.slug}`),
    ...modules.filter((m) => m.exercises.some((e) => dropdown(e.task))).map((m) => `modules/${m.slug}`),
  ];
  const cut: string[] = [];
  for (const path of paths) {
    await page.goto(`${BASE}/${path}/`);
    cut.push(...await page.locator('form[data-mini-task] select').evaluateAll((selects, path) => selects.flatMap((el) => {
      // Modules show one exercise at a time. Open this one so it can be measured.
      el.closest('section')?.removeAttribute('hidden');
      const room = el.parentElement!.clientWidth;
      // Left alone, a select is as wide as its longest option.
      Object.assign((el as HTMLSelectElement).style, { maxWidth: 'none', flexShrink: '0' });
      return el.getBoundingClientRect().width > room + 1 ? [`${path}: ${el.parentElement!.firstElementChild?.textContent}`] : [];
    }), path));
  }
  expect(cut).toEqual([]);
});

test.describe('mini labs without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('each worked example opens and native next links visit every task once, then the list ends', async ({ page }) => {
    test.setTimeout(90_000);
    await page.goto(`${BASE}/mini-labs/${MINI_LABS[0].slug}/`);
    for (const [i, mini] of MINI_LABS.entries()) {
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(mini.title);
      const form = page.getByRole('form', { name: mini.result });
      await expect(form.getByRole('button', { name: 'Check my work' })).toBeHidden();
      await form.getByText('Compare with a worked answer').click();
      await expect(form.getByText(mini.why)).toBeVisible();
      await expect(form.getByRole('listitem').first()).toBeVisible();
      await expect(page.getByRole('link', { name: 'Back to mini labs' }).first()).toHaveAttribute('href', `${BASE}/labs/#mini-labs`);
      if (i < MINI_LABS.length - 1) await page.getByRole('link', { name: /^Next mini lab:/ }).click();
    }
    // Navigation round: the last one says the list ends, without claiming every mini lab was done, and goes back to
    // the catalogue instead of silently starting again at the first one.
    await expect(page.getByRole('link', { name: /^Next mini lab:/ })).toHaveCount(0);
    await expect(page.locator('a[rel="next"]')).toHaveCount(0);
    await expect(page.locator('[data-mini-end]')).toHaveText('This is the last mini lab in the list. Pick another one, or try a full lab.');
    await expect(page.locator('main')).not.toContainText(/all (12|twelve|the mini labs) (done|finished|complete)|you finished/i);
    await expect(page.getByRole('link', { name: 'Browse full labs by path' })).toHaveAttribute('href', `${BASE}/labs/#full-labs`);
    await page.getByRole('link', { name: 'Back to all labs' }).click();
    await expect(page).toHaveURL(`${BASE}/labs/#mini-labs`);
  });
});
