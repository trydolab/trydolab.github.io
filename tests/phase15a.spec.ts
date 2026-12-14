import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { mkdirSync } from 'node:fs';
import { BASE } from '../playwright.config';
import { pickTheme } from './helpers';
// @ts-expect-error plain JS module shared with the site
import { LENSES, OWNER } from '../src/data/lenses/index.mjs';
// @ts-expect-error plain JS module shared with the site
import { roundItems, REPLY_IDS } from '../src/lib/lenses.mjs';

// Phase 15a: "Pick your desk". The same traps, seen as a CFO, a COO or a head of sales.
// The shop owner stays the default. Nothing is stored. Nothing is sent. Nothing ticks a lab.
type Item = { id: string; right: number; category: string; urgency: string; action: string; outcome: string };
type Lens = { id: string; title: string; items: Item[]; tryOne: { fix: string } };
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const SHOTS = 'screenshots/phase15a';
const DESKS = (LENSES as Lens[]).map((l) => l.id);
const PICKER_PAGES = [
  { path: '/try-one/', surface: 'try-one', anchor: '#try-one' },
  { path: '/monday/', surface: 'monday', anchor: '#monday' },
  { path: '/simulator/', surface: 'sort', anchor: '#sort' },
];

const shot = async (page: Page, project: string, name: string) => {
  mkdirSync(`${SHOTS}/${project}`, { recursive: true });
  await page.screenshot({ path: `${SHOTS}/${project}/${name}.png`, fullPage: true, animations: 'disabled' });
};
const axe = async (page: Page) => {
  const r = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  expect(r.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
};
// Starlight writes these two on every page; the privacy page lists them (phase9.spec.ts). Anything else is new storage.
const FRAMEWORK_KEYS = ['sl-sidebar-state', 'starlight-theme'];
const storageKeys = (page: Page) => page.evaluate((skip) => [...Object.keys(localStorage), ...Object.keys(sessionStorage)].filter((k) => !skip.includes(k)).sort(), FRAMEWORK_KEYS);
const lens = (id: string) => (LENSES as Lens[]).find((l) => l.id === id)!;
const wrongAction = (i: Item & { alsoOk?: string[] }) => (REPLY_IDS as string[]).find((r) => r !== i.action && !(i.alsoOk ?? []).includes(r))!;

test.describe('Pick your desk is optional and the default is unchanged', () => {
  for (const p of PICKER_PAGES) {
    test(`${p.path} offers the shop owner first, marked as here, then CFO, COO and head of sales`, async ({ page }) => {
      await page.goto(`${BASE}${p.path}`);
      const picker = page.locator(`[data-desk-picker="${p.surface}"]`);
      await expect(picker).toHaveCount(1);
      await expect(picker).toContainText('Pick your desk');
      await expect(picker).toContainText('(optional)');
      await expect(picker).toContainText('does not save your desk choice');
      await expect(picker).not.toContainText('Nothing is saved');
      const links = picker.locator('a[data-desk]');
      expect(await links.evaluateAll((a) => a.map((x) => x.getAttribute('data-desk')))).toEqual([OWNER.id, ...DESKS]);
      await expect(links.first()).toContainText('Shop owner (the original)');
      await expect(links.first()).toHaveAttribute('aria-current', 'page');
      await expect(picker.locator('[aria-current]')).toHaveCount(1);
      for (const d of DESKS) await expect(picker.locator(`a[data-desk="${d}"]`)).toHaveAttribute('href', `${BASE}/desks/${d}/${p.anchor}`);
    });
  }

  test('the original first email is still the shop email, with its own ending', async ({ page }) => {
    await page.goto(`${BASE}/try-one/`);
    await expect(page.locator('.t1-mail').first()).toContainText('[Bright Bikes]');
    await expect(page.locator('[data-desk-page]')).toHaveCount(0);
  });
});

test.describe('Each desk works end to end', () => {
  test('closing a wrong answer quickly cannot turn it into a correct first pick', async ({ page }) => {
    await page.goto(`${BASE}/desks/cfo/#monday`);
    const first = page.locator('[data-round-item]').first();
    await first.evaluate(card => {
      const wrong = card.querySelector<HTMLElement>('[data-right="no"] > summary')!;
      wrong.click();
      wrong.click();
      card.querySelector<HTMLElement>('[data-right="yes"] > summary')!.click();
    });
    await expect(first).toHaveAttribute('data-first-pick', 'wrong');
    for (const card of (await page.locator('[data-round-item]').all()).slice(1)) {
      await card.locator('[data-right="yes"] > summary').press('Enter');
    }
    await expect(page.locator('[data-round-score]')).toHaveText('First picks: 2 of 3 right.');
  });

  test('switching desks keeps the current exercise, including the return to the original shop', async ({ page }) => {
    for (const [id, label, owner] of [
      ['try-one', 'Try one email', 'try-one'], ['monday', 'Monday round', 'monday'], ['sort', 'Sort all five', 'simulator'],
    ]) {
      await page.goto(`${BASE}/desks/coo/#${id}`);
      const picker = page.locator(`section#${id}`).getByRole('navigation', { name: `Pick your desk: ${label} (optional)` });
      await picker.getByRole('link', { name: /^CFO\b/ }).press('Enter');
      await expect(page).toHaveURL(new RegExp(`/desks/cfo/#${id}$`));
      await picker.getByRole('link', { name: /^Shop owner/ }).press('Enter');
      await expect(page).toHaveURL(new RegExp(`/${owner}/$`));
    }
  });
  for (const id of DESKS) {
    test(`${id}: try one ends honestly, the round counts first picks, the sort counts the first check`, async ({ page }, info) => {
      const l = lens(id);
      await page.goto(`${BASE}/desks/${id}/`);
      await expect(page.locator('[data-desk-plate]')).toContainText('You are the');
      await expect(page.locator('[data-desk-picker="try-one"] a[aria-current="page"]')).toHaveAttribute('data-desk', id);

      // Try one: the wrong sentence opens the fix; the fix shows the promise beside the repair.
      await page.locator('details[data-desk-sentence][data-wrong="yes"] > summary').click();
      await page.locator('details[data-desk-fix] > summary').click();
      const finish = page.locator('[data-desk-finish]');
      await expect(finish).toBeVisible();
      await expect(finish.locator('[data-t1-supports] dd')).toHaveText(l.tryOne.fix);
      await expect(finish.locator('[data-desk-practice-only]')).toHaveText('Practice only. Nothing was sent.');

      // Round: a wrong first pick then the right one still scores the first pick.
      const items = roundItems(l) as Item[];
      const [a, b, c] = items;
      const card = (i: Item) => page.locator(`[data-round-item="${i.id}"]`);
      await card(a).locator(`details[data-round-pick="${(a.right + 1) % 3}"] > summary`).click();
      await card(a).locator(`details[data-round-pick="${a.right}"] > summary`).click();
      await expect(card(a).locator('[data-round-first]')).toContainText('Your first pick:');
      for (const i of [b, c]) await card(i).locator(`details[data-round-pick="${i.right}"] > summary`).click();
      await expect(page.locator('[data-round-score]')).toHaveText('First picks: 2 of 3 right.');
      await expect(page.locator('[data-round-kept] li')).toHaveText([b.outcome, c.outcome]);
      await expect(page.locator('[data-round-status]')).toContainText('Your round is done.');

      // Sort: an empty check gives a hint; a perfect first check keeps every outcome; a later check cannot raise it.
      await page.locator('[data-sort-actions] button').click();
      await expect(page.locator('[data-sort-hint]')).toContainText('still on "Pick one"');
      await expect(page.locator('[data-sort-result]')).toBeHidden();
      for (const i of l.items) {
        const row = page.locator(`[data-sort-item="${i.id}"]`);
        await row.locator('select[data-sort-pick="category"]').selectOption(i.category);
        await row.locator('select[data-sort-pick="urgency"]').selectOption(i.urgency);
        await row.locator('select[data-sort-pick="action"]').selectOption(i.id === l.items[0].id ? wrongAction(i) : i.action);
      }
      await page.locator('[data-sort-actions] button').click();
      await expect(page.locator('[data-sort-score]')).toHaveText('First check: 14 of 15 right.');
      await expect(page.locator('[data-sort-kept] li')).toHaveCount(4);
      const first = page.locator(`[data-sort-item="${l.items[0].id}"]`);
      await first.locator('select[data-sort-pick="action"]').selectOption(l.items[0].action);
      await page.locator('[data-sort-actions] button').click();
      await expect(page.locator('[data-sort-score]')).toHaveText('Your first check still counts: 14 of 15. This check: 15.');

      expect(await storageKeys(page)).toEqual([]);
      await shot(page, info.project.name, `desk-${id}`);
    });
  }

  test('the overview lists every desk and the shop owner', async ({ page }, info) => {
    await page.goto(`${BASE}/desks/`);
    for (const d of [OWNER.id, ...DESKS]) {
      const link = page.locator(`[data-desk-card="${d}"] a`);
      await expect(link).toBeVisible();
      const target = await link.boundingBox();
      expect(target!.height).toBeGreaterThanOrEqual(24);
      expect(target!.width).toBeGreaterThanOrEqual(24);
    }
    await expect(page.locator('main')).toContainText('Shop owner (the original)');
    await shot(page, info.project.name, 'desks-overview');
  });
});

test.describe('Desks are accessible, private and quiet', () => {
  const PAGES = ['/desks/', ...DESKS.map((d) => `/desks/${d}/`), '/try-one/', '/monday/', '/simulator/'];
  for (const path of PAGES) {
    test(`${path} passes axe in light and dark`, async ({ page }) => {
      await page.goto(`${BASE}${path}`);
      await pickTheme(page, 'light');
      await axe(page);
      await pickTheme(page, 'dark');
      await axe(page);
    });
  }

  for (const path of ['/desks/', ...DESKS.map((d) => `/desks/${d}/`)]) {
    test(`${path} has no sideways scroll at 200 percent zoom`, async ({ page }, info) => {
      test.skip(info.project.name !== 'desktop', 'zoom is a desktop check');
      await page.setViewportSize({ width: 640, height: 450 });
      await page.goto(`${BASE}${path}`);
      const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(over).toBeLessThanOrEqual(1);
    });
  }

  test('keyboard only: reach the desk, open the fix, and finish the round', async ({ page }, info) => {
    test.skip(info.project.name !== 'desktop', 'keyboard is a desktop check');
    await page.goto(`${BASE}/try-one/`);
    const cfoLink = page.locator('[data-desk-picker="try-one"] a[data-desk="cfo"]');
    await cfoLink.focus();
    await expect(cfoLink).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/\/desks\/cfo\/#try-one$/);
    const l = lens('cfo');
    const wrong = page.locator('details[data-desk-sentence][data-wrong="yes"] > summary');
    await wrong.focus();
    await page.keyboard.press('Enter');
    const fix = page.locator('details[data-desk-fix] > summary');
    await fix.focus();
    await page.keyboard.press('Space');
    await expect(page.locator('[data-desk-practice-only]')).toBeVisible();
    for (const i of roundItems(l) as Item[]) {
      const s = page.locator(`[data-round-item="${i.id}"] details[data-round-pick="${i.right}"] > summary`);
      await s.focus();
      await page.keyboard.press('Enter');
    }
    await expect(page.locator('[data-round-score]')).toHaveText('First picks: 3 of 3 right.');
    // The sort can be filled and checked from the keyboard too.
    const sel = page.locator('select[data-sort-pick]').first();
    await sel.focus();
    await expect(sel).toBeFocused();
  });

  test('desk pages make no request outside the site and store nothing', async ({ page }) => {
    const outside: string[] = [];
    page.on('request', (r) => outside.push(r.url()));
    await page.goto(`${BASE}/desks/sales/`);
    const origin = new URL(page.url()).origin;
    await page.locator('details[data-desk-sentence][data-wrong="yes"] > summary').click();
    await page.locator('details[data-desk-fix] > summary').click();
    await page.goto(`${BASE}/desks/coo/#monday`);
    expect(outside.filter((u) => !u.startsWith(origin) && !u.startsWith('data:'))).toEqual([]);
    expect(await storageKeys(page)).toEqual([]);
  });

  test('desks still work offline once loaded, with no network at all', async ({ page, context }) => {
    await page.goto(`${BASE}/desks/coo/`);
    await context.setOffline(true);
    const i = roundItems(lens('coo'))[0] as Item;
    await page.locator(`[data-round-item="${i.id}"] details[data-round-pick="${i.right}"] > summary`).click();
    await expect(page.locator(`[data-round-item="${i.id}"] [data-round-first]`)).toContainText('That matches the helper.');
    await context.setOffline(false);
  });

  test('without JavaScript every email and answer can still be read', async ({ browser }) => {
    const ctx = await browser.newContext({ javaScriptEnabled: false });
    const page = await ctx.newPage();
    await page.goto(`${BASE}/desks/cfo/`);
    await expect(page.locator('[data-sort-nojs]')).toBeVisible();
    await expect(page.locator('[data-sort-controls]').first()).toBeHidden();
    const answer = page.locator('details[data-sort-answer]').first();
    await answer.locator('summary').click();
    await expect(answer).toContainText('The trap:');
    await expect(page.locator('[data-desk-picker="try-one"] a')).toHaveCount(4);
    await ctx.close();
  });

  test('reduced motion: the result card does not animate', async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    await page.goto(`${BASE}/desks/cfo/`);
    for (const i of roundItems(lens('cfo')) as Item[]) await page.locator(`[data-round-item="${i.id}"] details[data-round-pick="${i.right}"] > summary`).click();
    const anim = await page.locator('[data-round-result]').evaluate((el) => getComputedStyle(el).animationName);
    expect(anim).toBe('none');
    await ctx.close();
  });
});

test.describe('Labs and tools point to the desks without changing', () => {
  for (const slug of ['level-50-see-it', 'level-100-ask-and-delegate']) {
    test(`${slug} has one optional "See it from another desk" note`, async ({ page }) => {
      await page.goto(`${BASE}/labs/${slug}/`);
      const note = page.locator('[data-desk-callout]');
      await expect(note).toHaveCount(1);
      await expect(note).toContainText('See it from another desk.');
      await expect(note).toContainText('Optional.');
      await expect(note.locator(`a[href="${BASE}/desks/"]`)).toHaveCount(1);
    });
  }

  test('Level 200 and Level 300 labs do not show the desk note', async ({ page }) => {
    for (const slug of ['level-200-build-a-helper', 'level-300-measure-and-scale']) {
      await page.goto(`${BASE}/labs/${slug}/`);
      await expect(page.locator('[data-desk-callout]')).toHaveCount(0);
    }
  });

  test('the Skill Worth Calculator has one illustrative example per desk, and it loads', async ({ page }) => {
    await page.goto(`${BASE}/skill-worth/`);
    const group = page.locator('#sw-desk-example option[data-desk-example]');
    await expect(group).toHaveCount(DESKS.length);
    await expect(page.locator('[data-example] option[data-desk-example]')).toHaveCount(0);
    const before = await storageKeys(page);
    const first = await group.first().getAttribute('value');
    await page.locator('#sw-desk-example').selectOption(first!);
    await expect(page.locator('#sw-task')).not.toHaveValue('');
    await expect(page.locator('[data-desk-examples] tbody tr')).toHaveCount(DESKS.length);
    await expect(page.locator('[data-desk-examples]')).toContainText('Nobody measured them.');
    // The calculator keeps only its own existing key, if any.
    expect((await storageKeys(page)).filter((k) => !before.includes(k)).every((k) => k.startsWith('copilot-skills-labs:'))).toBe(true);
  });
});

test.describe('Search finds the desks and keeps beginners safe', () => {
  const urls = (page: Page, q: string) =>
    page.evaluate(async (q) => {
      const pf = await import(/* @vite-ignore */ `${location.pathname.split('/').slice(0, 2).join('/')}/pagefind/pagefind.js`);
      const s = await pf.search(q);
      return Promise.all(s.results.slice(0, 3).map(async (r: { data: () => Promise<{ url: string }> }) => (await r.data()).url));
    }, q);

  test('CFO, COO, sales, role and executive find a desk in the top three', async ({ page }) => {
    await page.goto(`${BASE}/`);
    const misses: string[] = [];
    for (const q of ['CFO', 'COO', 'head of sales', 'sales', 'role', 'executive', 'pick your desk']) {
      const top = await urls(page, q);
      if (!top.some((u) => u.includes('/desks/'))) misses.push(`"${q}": ${top.join(', ')}`);
    }
    expect(misses).toEqual([]);
  });

  test('beginner queries still open on the beginner pages, not a desk', async ({ page }) => {
    await page.goto(`${BASE}/`);
    for (const q of ['beginner', 'what is copilot', 'no sign in', 'no licence']) {
      const top = await urls(page, q);
      expect(top[0], q).not.toContain('/desks/');
    }
    const firstEmail = (await urls(page, 'first email')).slice(0, 2);
    expect(firstEmail[0]).not.toContain('/desks/');
    expect(firstEmail).toContain(`${BASE}/try-one/`);
  });
});
