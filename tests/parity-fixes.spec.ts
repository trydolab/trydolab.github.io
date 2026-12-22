// The parity critic's final fixes on the trunk (docs/findings/parity-final.md on draft PR #97, scored at 17df7f9).
// Each test fails on the build before its fix.
import { test, expect } from '@playwright/test';
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { BASE } from '../playwright.config';
import { JOURNEYS } from '../src/data/journeys.ts';
import { withJourney } from '../src/lib/journeys.ts';
import { openPhoneFold } from './helpers';

const html = (path: string) => readFileSync(`dist${path}index.html`, 'utf8');
const ready = (j: (typeof JOURNEYS)[number]) => j.steps.filter((s) => s.soon === undefined).map((s) => ({ ...s, href: s.page ?? `/labs/${s.lab}/` }));

test.describe('Fix 1: the lab needs table on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('no answer wraps one letter per line, and T0 step 1 is within 3 screens', async ({ page }) => {
    // Before: the label column was pinned at 14rem, leaving a 37 px answer column; T0 step 1 sat 15.4 screens down.
    for (const slug of ['studio-setup-mission', 'foundations-publisher', 'autonomous-setup-import']) {
      await page.goto(`${BASE}/labs/${slug}/`);
      await openPhoneFold(page);
      const rows = page.locator('[data-what-you-need] .bb-need-table tbody tr');
      await page.evaluate(() => { for (const d of document.querySelectorAll<HTMLDetailsElement>('[data-need-rows]')) d.open = true; });
      expect(await rows.count(), slug).toBe(7);
      const cells = await rows.evaluateAll((trs) => trs.map((tr) => ({ td: tr.querySelector('td')!.getBoundingClientRect().width, row: tr.getBoundingClientRect().height })));
      for (const c of cells) {
        expect(c.td, `${slug}: the answer keeps most of the row`).toBeGreaterThan(150);
        expect(c.row, `${slug}: a row is a few lines, not a column of letters`).toBeLessThan(200);
      }
    }
    await page.goto(`${BASE}/labs/studio-setup-mission/?journey=task-agent`);
    const top = await page.locator('#exercise-1-title').evaluate((el) => el.getBoundingClientRect().top + window.scrollY);
    expect(top / 844, 'screens to T0 step 1').toBeLessThanOrEqual(3);
  });
});

test('Fix 2: no built lab page shows "Placeholder picture" as text', ({}, info) => {
  test.skip(info.project.name !== 'desktop', 'one scan of the built files is enough');
  // Before: 103 "Picture coming" notes read "It will show Placeholder picture. A real capture shows ...".
  // Alt text may keep the words (a screen reader hears them on the sample lab); the visible note may not.
  const labs = readdirSync('dist/labs', { withFileTypes: true }).filter((d) => d.isDirectory() && !d.name.startsWith('sample') && existsSync(`dist/labs/${d.name}/index.html`));
  expect(labs.length, 'the labs are built').toBeGreaterThan(30);
  const shown = labs.filter((d) => {
    const text = html(`/labs/${d.name}/`).replace(/<(script|style)[\s\S]*?<\/\1>/g, '').replace(/<[^>]*>/g, ' ');
    return /Placeholder picture/.test(text) || /It will (show|circle) (A|The) real/i.test(text);
  }).map((d) => d.name);
  expect(shown).toEqual([]);
});

test('Fix 3: on every path step, previous and next come only from the step bar, and agree with the path', ({}, info) => {
  test.skip(info.project.name !== 'desktop', 'one scan of the built files is enough');
  // Before: 12 of 13 Architect's tour steps also showed a front-matter "Previous lab / Next lab" card that disagreed.
  let checked = 0;
  for (const j of JOURNEYS) {
    const steps = ready(j);
    steps.forEach((s, i) => {
      if (!s.lab) return;
      const page = html(`/labs/${s.lab}/`);
      expect(page.includes('class="bb-prevnext"'), `${s.lab}: no front-matter card on a path step`).toBe(false);
      for (const place of ['top', 'end']) {
        const bar = new RegExp(`<nav[^>]*data-journey-place="${place}"[^>]*data-journey="${j.id}"[\\s\\S]*?</nav>`).exec(page)?.[0];
        expect(bar, `${s.lab}: a ${place} bar for ${j.id}`).toBeTruthy();
        const href = (attr: string) => new RegExp(`<a[^>]*href="([^"]*)"[^>]*${attr}`).exec(bar!)?.[1];
        expect(href('data-journey-prev'), `${j.id} ${s.id} previous`).toBe(i > 0 ? `${BASE}${withJourney(steps[i - 1].href, j.id)}` : undefined);
        expect(href('data-journey-next'), `${j.id} ${s.id} next`).toBe(i + 1 < steps.length ? `${BASE}${withJourney(steps[i + 1].href, j.id)}` : undefined);
      }
      checked++;
    });
  }
  expect(checked).toBeGreaterThan(40);
});

test('Fix 4: every path card shows its time, level and steps on one quiet line, still with one chip and one button', async ({ page }) => {
  await page.goto(`${BASE}/`);
  const cards = page.locator('[data-journey-card]');
  expect(await cards.count()).toBe(JOURNEYS.length);
  // Re-score issue 4: optional steps and optional time are both said apart from the path's size.
  for (const card of await cards.all()) {
    await expect(card.locator('[data-journey-meta]')).toHaveText(/^About [\d.]+ (minutes|hours?)(, plus about [\d.]+ (minutes|hours?) optional)? · Level \d+( to \d+)? · \d+ steps?(, plus \d+ optional)?$/);
    await expect(card.locator('[data-access-chip]')).toHaveCount(1);
    await expect(card.locator('a')).toHaveCount(1);
  }
  const task = JOURNEYS.find((j) => j.id === 'task-agent')!;
  const opt = ready(task).filter((s) => s.optional).length;
  expect(opt).toBeGreaterThan(0);
  const meta = await page.locator('[data-journey-card="task-agent"] [data-journey-meta]').textContent();
  expect(meta).toMatch(new RegExp(`, plus about [\\d.]+ (minutes|hours?) optional · .* · ${ready(task).length - opt} steps, plus ${opt} optional$`));
  // The card and the path page give the same time and the same step split.
  await page.goto(`${BASE}/journeys/task-agent/`);
  await expect(page.locator('[data-journey-time]')).toHaveText(meta!.split(' · ')[0]);
  await expect(page.locator('[data-journey-steps]')).toContainText(`${ready(task).length - opt} steps ready, plus ${opt} optional`);
});

test('Fix 5: Copilot Studio foundation pages name a harness, and the Task path says why standard', async ({ page }) => {
  for (const slug of ['foundations-publisher', 'foundations-solution', 'foundations-managed-unmanaged', 'foundations-data-policies', 'foundations-pipelines', 'foundations-solution-health',
    // Re-score issue 7: the tour reads F0, F1 and F7 too.
    'foundations-map', 'foundations-environments', 'foundations-export-import']) {
    await page.goto(`${BASE}/labs/${slug}/`);
    await openPhoneFold(page);
    await expect(page.locator('[data-mission-chips] [data-harness="any"]'), slug).toHaveText('Harness any (we build on standard)');
  }
  await page.goto(`${BASE}/journeys/task-agent/`);
  const why = page.locator('[data-harness-why]');
  await expect(why).toContainText('Why the standard harness?');
  await expect(why).toContainText('Microsoft Copilot harness differs');
  await expect(why.locator('a').first()).toHaveAttribute('href', 'https://learn.microsoft.com/microsoft-copilot-studio/guidance/choose-harness');
  // Row 8: the path page points to T5, which builds a small agent on the Microsoft Copilot harness.
  await expect(why.locator('[data-harness-try]')).toHaveText('Try it on the Microsoft Copilot harness in step T5');
  await expect(why.locator('[data-harness-try]')).toHaveAttribute('href', `${BASE}/labs/studio-agent-skill/?journey=task-agent`);
});

test('Row 8: T1 to T4 say, folded, how a step differs on the Microsoft Copilot harness, each with its Learn page and date', async ({ page }) => {
  for (const slug of ['studio-create-agent', 'studio-knowledge-instructions', 'studio-workflow-tool', 'studio-human-approval']) {
    await page.goto(`${BASE}/labs/${slug}/`);
    const notes = page.locator('[data-harness-note]');
    expect(await notes.count(), slug).toBeGreaterThan(0);
    for (const note of await notes.all()) {
      await expect(note.locator('> summary'), slug).toHaveText('On the Microsoft Copilot harness');
      await expect(note).not.toHaveAttribute('open', '');
      await expect(note.locator('[data-harness-note-source]'), slug).toHaveAttribute('href', /^https:\/\/learn\.microsoft\.com\//);
      await expect(note.locator('[data-harness-note-source]'), slug).toHaveText(/^From Microsoft Learn, \d{1,2} \w+ \d{4}$/);
    }
  }
});

test('Fix 6: the progress page and the home card name the same next step for a path in progress', async ({ page }) => {
  // Before: /progress/ said "Start with one made-up email" while the home card said "Continue: step 2 of 7".
  const retrieval = JOURNEYS.find((j) => j.id === 'retrieval-agent')!;
  const r0 = ready(retrieval)[0].lab!;
  // The same saved shape phase16.spec.ts uses: a quiz pass alone starts a path, it never finishes a step.
  const progress = { v: 1, days: ['2026-12-01'], labs: { [r0]: { ticks: {}, checks: {}, quiz: { best: 3, last: 3, total: 3, attempts: 1, passed: true, at: '2026-12-01T10:00:00.000Z' } } } };
  await page.addInitScript((v) => localStorage.setItem('copilot-skills-labs:progress:v1', v), JSON.stringify(progress));
  await page.goto(`${BASE}/`);
  const label = await page.locator('[data-journey-card="retrieval-agent"] [data-journey-label]').textContent();
  expect(label).toMatch(/^Continue: step \d+ of \d+$/);
  await page.goto(`${BASE}/progress/`);
  await expect(page.locator('[data-next-text]')).toHaveText(new RegExp(`^${label!.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}, ${retrieval.title}\\.$`));
});

test('the section rule under a heading is a short, calm bar, not a picture (owner decision)', async ({ page }) => {
  await page.goto(`${BASE}/labs/studio-create-agent/`);
  await openPhoneFold(page);
  const rule = await page.locator('#lab-details-title').evaluate((h) => {
    const s = getComputedStyle(h, '::after');
    return { image: s.backgroundImage, width: parseFloat(s.width), height: parseFloat(s.height) };
  });
  expect(rule.image).toBe('none');
  expect(rule.width).toBeGreaterThanOrEqual(40);
  expect(rule.width).toBeLessThanOrEqual(48);
  expect(rule.height).toBe(3);
});

test('learners never see the marker "TO VERIFY": no built page shows it as text (critic top-10 item 7)', ({}, info) => {
  test.skip(info.project.name !== 'desktop', 'one scan of the built files is enough');
  // Before: 215 markers on 88 pages. The source keeps them for the audit; the page says "not yet checked in our demo".
  const walk = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? (e.name === 'pagefind' ? [] : walk(`${dir}/${e.name}`)) : [`${dir}/${e.name}`]));
  const pages = walk('dist').filter((f) => f.endsWith('.html'));
  expect(pages.length).toBeGreaterThan(100);
  const shown = pages.filter((f) => /TO VERIFY/.test(readFileSync(f, 'utf8').replace(/<(script|style)[\s\S]*?<\/\1>/g, '').replace(/<[^>]*>/g, ' ')));
  expect(shown.map((f) => f.slice(4))).toEqual([]);
});

test('no built page title repeats the site name; the home reads "DoLab: Learn Copilot by doing"', ({}, info) => {
  test.skip(info.project.name !== 'desktop', 'one scan of the built files is enough');
  // Starlight writes "<page> | DoLab". The home's page title is DoLab itself, so it read "DoLab | DoLab" (live site,
  // 2026-12-15). The home sets its own title in its front matter head.
  const walk = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? (e.name === 'pagefind' ? [] : walk(`${dir}/${e.name}`)) : [`${dir}/${e.name}`]));
  const titles = walk('dist').filter((f) => f.endsWith('.html')).map((f) => [f.slice(4), /<title>([\s\S]*?)<\/title>/.exec(readFileSync(f, 'utf8'))?.[1] ?? ''] as const);
  expect(titles.length).toBeGreaterThan(100);
  expect(titles.filter(([, t]) => (t.match(/DoLab/g) ?? []).length > 1)).toEqual([]);
  expect(titles.find(([f]) => f === '/index.html')?.[1]).toBe('DoLab: Learn Copilot by doing');
  const labs = titles.filter(([f]) => f.startsWith('/labs/') && f !== '/labs/index.html');
  expect(labs.length).toBeGreaterThan(20);
  for (const [f, t] of labs) expect(t, f).toMatch(/^.+ \| DoLab$/);
});

test.describe('Final parity re-score fixes', () => {
  test('issue 1: a fold arrow is a whole chevron that turns when opened, not a 3 px tick', async ({ page }) => {
    await page.goto(`${BASE}/labs/studio-create-agent/`);
    // T1's harness note is a bb-help fold that sits in the step itself, not inside the closed step "Help" fold.
    const fold = page.locator('details.bb-help[data-harness-note]').first();
    await fold.scrollIntoViewIfNeeded();
    const arrow = () => fold.locator(':scope > summary').evaluate((s) => {
      const b = getComputedStyle(s, '::before');
      return { mask: b.maskImage || (b as any).webkitMaskImage, bg: b.backgroundImage, w: parseFloat(b.width), t: b.transform };
    });
    const shut = await arrow();
    expect(shut.mask).toBe('none');
    expect(shut.bg).toBe('none');
    expect(shut.w).toBeGreaterThan(5);
    await fold.locator(':scope > summary').click();
    expect((await arrow()).t).not.toBe(shut.t);
  });

  test('issue 3: the Task path end card is titled for the Task path only', async ({ page }) => {
    await page.goto(`${BASE}/labs/foundations-data-policies/`);
    await expect(page.locator('[data-path-end]').getByRole('heading', { name: 'After the Task path: ship it to test' })).toBeVisible();
    await expect(page.locator('[data-path-end]')).toContainText('When you finish the Task path, your helper lives in dev');
  });

  test('issue 5: no page says "label" next to the not-yet-checked badge', ({}, info) => {
    test.skip(info.project.name !== 'desktop', 'one scan of the built files is enough');
    for (const slug of ['autonomous-guardrails', 'autonomous-stop-and-rollback', 'level-200-build-a-helper', 'level-300-measure-and-scale']) {
      expect(readFileSync(`src/content/labs/${slug}.md`, 'utf8'), slug).not.toContain('(label TO VERIFY)');
      expect(html(`/labs/${slug}/`).replace(/<[^>]*>/g, ' '), slug).not.toMatch(/\(label\s+(From Microsoft Learn|Not yet checked)/i);
    }
  });

  test('issue 6: a draft with real pictures says they come from a real run; a draft with none keeps the Learn line', ({}, info) => {
    test.skip(info.project.name !== 'desktop', 'one scan of the built files is enough');
    const banner = (slug: string) => /data-banner="draft"[^>]*>([\s\S]*?)<\/div>/.exec(html(`/labs/${slug}/`))?.[1].replace(/<[^>]*>/g, '') ?? '';
    const labs = readdirSync('src/content/labs').map((f) => f.replace(/\.md$/, ''));
    let real = 0, none = 0;
    for (const slug of labs) {
      const text = banner(slug);
      if (!text || /placeholders/.test(text)) continue;
      const src = readFileSync(`src/content/labs/${slug}.md`, 'utf8').replace(/\r\n/g, '\n');
      const hasReal = /screenshot:\s*\n\s+light: \/screenshots\/(?!sample\/)[^\n]*\.webp/.test(src) && !/^\s+kind: drawing\s*$/m.test(src);
      if (hasReal) { expect(text, slug).toContain('The pictures come from a real run in our demo. A full lesson walk with a learner is still to come.'); real++; }
      else { expect(text, slug).toContain('Nobody has walked it as a real lesson yet.'); none++; }
    }
    expect(real + none).toBeGreaterThan(0);
  });

  test('issue 9: the learner lab list has no template sample labs', async ({ page }) => {
    await page.goto(`${BASE}/labs/`);
    await page.locator('#by-level > summary').click();
    await expect(page.locator('[data-lab-card]').first()).toBeVisible();
    const samples = readdirSync('src/content/labs').filter((f) => /^sample: true\s*$/m.test(readFileSync(`src/content/labs/${f}`, 'utf8'))).map((f) => f.replace(/\.md$/, ''));
    expect(samples.length).toBeGreaterThan(0);
    for (const slug of samples) await expect(page.locator(`[data-lab-card] a[href="${BASE}/labs/${slug}/"]`), slug).toHaveCount(0);
    await expect(page.locator('main')).not.toContainText('Placeholder lab');
  });
});
