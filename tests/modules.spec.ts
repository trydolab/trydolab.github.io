import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { BASE } from '../playwright.config';
import { modules } from '../src/data/modules';
import { platformNames, platformsFor } from '../src/lib/module-catalogue';

const catalogue = `${BASE}/labs/`;
const cards = '#modules [data-module]:visible';
const progressKey = 'copilot-skills-labs:progress:v1';

test('short phones show a complete start and keep exercise headings below the header', async ({ page, isMobile }) => {
  await page.setViewportSize(isMobile ? { width: 390, height: 844 } : { width: 360, height: 740 });
  await page.goto(`${catalogue}#modules`);
  await page.evaluate(() => document.fonts.ready);
  await expect(page.locator(`${cards} .go`).first()).toBeInViewport({ ratio: 1 });
  await page.goto(`${BASE}/modules/studio-reviewed-workflows/#exercise-2`);
  await page.evaluate(() => document.fonts.ready);
  const header = page.getByRole('banner');
  const visibleHeading = async (n: number) => {
    const heading = page.locator(`#exercise-${n} .heading`);
    const current = page.locator('.sequence [aria-current="step"]');
    await expect(page.locator(`#exercise-${n}`)).toBeFocused();
    await expect(current).toHaveAttribute('href', `#exercise-${n}`);
    await expect(current).toBeInViewport({ ratio: 1 });
    await expect.poll(async () => (await current.boundingBox())!.y).toBeGreaterThanOrEqual((await header.boundingBox())!.height);
    const topics = page.locator('.topics');
    await expect.poll(() => topics.evaluate((el) => el.getBoundingClientRect().bottom)).toBeLessThanOrEqual((await header.boundingBox())!.height);
    await expect(heading).toBeInViewport({ ratio: 1 });
    await expect.poll(async () => (await heading.boundingBox())!.y).toBeGreaterThanOrEqual((await header.boundingBox())!.height);
  };
  await visibleHeading(2);
  await page.getByRole('link', { name: /^Next:/ }).click();
  await visibleHeading(3);
  await page.goBack();
  await visibleHeading(2);
});

test('each product leads to the tagged modules and an empty topic can be cleared', async ({ page }) => {
  test.setTimeout(90_000);
  await page.goto(`${BASE}/modules/`);
  await expect(page).toHaveURL(`${catalogue}#modules`);
  const finder = page.locator('#modules');
  const filter = finder.getByRole('navigation');
  const search = finder.getByLabel('Find a topic');
  const visible = page.locator(cards);
  const expand = filter.getByRole('button', { name: 'All 12 platforms' });
  await expect(search).toBeVisible();
  if (await expand.isVisible()) await expand.click();
  for (const product of platformNames) {
    const link = filter.getByRole('link', { name: product, exact: true });
    await link.click();
    await expect(link).toHaveAttribute('aria-current', 'true');
    const matches = modules.filter((m) => platformsFor(m).includes(product));
    await expect(visible.first().locator('.bb-platform')).toHaveText(product);
    await expect(finder.getByRole('status')).toContainText(`of ${matches.length} module`);
    while (await finder.locator('[data-more]').isVisible()) await finder.locator('[data-more]').click();
    const found = await visible.evaluateAll((items) => items.map((item) => item.getAttribute('data-module')));
    expect(found.sort()).toEqual(matches.map((m) => m.slug).sort());
  }
  await search.fill('nothing matches 00000');
  await expect(visible).toHaveCount(0);
  await expect(finder.getByRole('status')).toContainText('No modules found');
  await finder.getByRole('button', { name: 'Clear filters' }).click();
  await expect(search).toHaveValue('');
  await expect(filter.getByText('All modules')).toHaveAttribute('aria-current', 'true');
  await expect(visible.first()).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
  const result = await new AxeBuilder({ page }).include('#modules').withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
  expect(result.violations.map((v) => [v.id, v.nodes[0].target])).toEqual([]);
});

test('a topic survives Back; each exercise has independent feedback and never awards lab credit', async ({ page }) => {
  const lesson = modules.find((m) => m.exercises.length >= 2)!;
  await page.goto(catalogue);
  await page.locator('#modules nav').getByText(lesson.platform, { exact: true }).click();
  const search = page.getByLabel('Find a topic');
  await search.fill(lesson.title);
  const card = page.locator(`[data-module="${lesson.slug}"]`);
  await expect(card.locator('.bb-platform')).toHaveText(lesson.platform);
  const before = await page.evaluate((key) => localStorage.getItem(key), progressKey);
  await card.getByRole('link').click();
  await expect(page).toHaveURL(`${BASE}/modules/${lesson.slug}/`);
  await expect(page.locator('.trail .bb-platform')).toHaveText(lesson.platform);
  const first = page.locator('#exercise-1');
  const second = page.locator('#exercise-2');
  await expect(first.locator('dl dt')).toHaveCount(lesson.exercises[0].evidence.length);
  await first.getByRole('button', { name: 'Check my work' }).click();
  await expect(first.getByRole('status')).toContainText('Not yet.');
  await first.getByText('Compare with a worked answer').click();
  await expect(first.getByText(lesson.exercises[0].why, { exact: true })).toBeVisible();
  await first.getByRole('link', { name: /^Next:/ }).click();
  await expect(second).toBeFocused();
  await expect(second.getByRole('status')).toBeEmpty();
  await expect(first).toBeHidden();
  await page.goBack();
  await expect(first.getByRole('status')).toContainText('Not yet.');
  await expect(first).toBeFocused();
  await expect(first.getByRole('heading', { level: 2 })).toBeInViewport();
  expect(await page.evaluate((key) => localStorage.getItem(key), progressKey)).toBe(before);
  await page.goBack();
  await expect(search).toHaveValue(lesson.title);
  await expect(card).toBeVisible();
});

test('related products appear in the exercise, not just in search aliases or topics', async ({ page }) => {
  for (const m of modules) {
    const brief = m.exercises.flatMap((e) => [e.situation, ...e.evidence.flat(), ...e.steps, e.action]).join(' ');
    for (const product of platformsFor(m).filter((p) => p !== m.platform)) {
      expect(brief, `${m.slug}: Also uses ${product}`).toContain(product);
    }
  }
  await page.goto(`${catalogue}#modules`);
  const finder = page.locator('#modules');
  const tutor = finder.locator('[data-module="builder-web-tutor"]');
  await expect(tutor).not.toContainText('Also uses: Copilot Studio');
  await expect(finder.locator('option[value="Copilot Studio Lite"]')).toHaveCount(0);
  const topic = finder.getByLabel('Find a topic');
  await topic.fill('Copilot Studio Lite');
  await expect(tutor).toBeVisible();
  await expect(tutor.locator('.bb-platform')).toHaveText('Agent Builder');
  await tutor.getByRole('link').click();
  await expect(page.locator('[data-lesson]')).not.toContainText('Copilot Studio Lite');
  await page.goBack();
  await expect(topic).toHaveValue('Copilot Studio Lite');
  await topic.clear();
  await finder.getByRole('link', { name: 'Copilot Studio', exact: true }).click();
  const primary = modules.filter((m) => m.platform === 'Copilot Studio').length;
  await expect(finder.getByRole('status')).toContainText(`Copilot Studio: ${primary} primary · 3 related.`);
  await topic.fill('tutor');
  await expect(tutor).toBeHidden();
  await topic.fill('Fabric');
  await expect(finder.locator('[data-module="fabric-counts"]')).toContainText('Also uses: Copilot Studio');
  await finder.getByRole('button', { name: 'Clear filters' }).click();
  await topic.fill('Dynamics 365 Sales');
  await expect(finder.locator('[data-module="lead-review"] p').first()).toContainText('Dynamics 365 Sales');
  await topic.fill('Azure AI Foundry');
  const trial = finder.locator('[data-module="model-trial"]');
  await expect(trial).toBeVisible();
  await expect(trial).not.toContainText('Microsoft Azure');
  await expect(finder.locator('option[value="Azure AI Foundry"]')).toHaveCount(0);
  await topic.clear();
  const expand = finder.getByRole('button', { name: 'All 12 platforms' });
  if (await expand.isVisible()) await expand.click();
  await finder.getByRole('link', { name: 'Microsoft Azure', exact: true }).click();
  await expect(trial).toBeHidden();
  await expect(finder.getByRole('status')).toContainText('0 related.');
});

test('a SharePoint topic can match only a secondary use without relabelling the product', async ({ page }) => {
  await page.goto(`${catalogue}#modules`);
  const finder = page.locator('#modules');
  const expand = finder.getByRole('button', { name: 'All 12 platforms' });
  await expect(finder.getByLabel('Find a topic')).toBeVisible();
  if (await expand.isVisible()) await expand.click();
  await finder.getByRole('link', { name: 'SharePoint', exact: true }).click();
  await finder.getByLabel('Find a topic').fill('metadata filtering');
  await expect(finder.getByRole('status')).toContainText('SharePoint: 0 primary · 1 related.');
  const hit = page.locator(cards);
  await expect(hit.locator('.bb-platform')).toHaveText('Copilot Studio');
  await expect(hit).toContainText('Also uses: SharePoint');
});

test('the workflow keeps each decision separate, including a completed run without delivery proof', async ({ page }) => {
  await page.goto(`${BASE}/modules/studio-reviewed-workflows/`);
  const form = page.locator('section:visible > .desk form');
  const check = form.getByRole('button', { name: 'Check my work' });
  const next = page.getByRole('link', { name: /^Next:/ });
  const result = form.getByRole('status');
  await form.getByRole('textbox').fill('1');
  await form.getByRole('combobox').first().selectOption('10:00 to 10:30');
  await form.getByRole('combobox').last().selectOption('Task ID');
  await check.click();
  await expect(result).toContainText('matches the evidence');
  await next.click();
  await form.getByRole('checkbox', { name: /^Late rims: draft/ }).check();
  await form.getByRole('checkbox', { name: /^Vague quote: mark other/ }).check();
  await form.getByRole('checkbox', { name: /^Rack quote: check/ }).check();
  await check.click();
  await expect(result).toContainText('matches the evidence');
  await next.click();
  await form.getByRole('radio', { name: /^Rims are expected/ }).check();
  await form.getByRole('combobox').first().selectOption('Changes requested');
  await form.getByRole('combobox').last().selectOption('Proven');
  await check.click();
  await expect(result).toContainText('No delivery evidence');
  await form.getByRole('combobox').last().selectOption('Not proven');
  await check.click();
  await expect(result).toContainText('matches the evidence');
  await next.click();
  await form.getByRole('textbox').first().fill('90');
  await form.getByRole('textbox').last().fill('10');
  await form.getByRole('radio', { name: /^Hold for the rush/ }).check();
  await check.click();
  await expect(result).toContainText('matches the evidence');
  await page.locator('.sequence a').first().click();
  await expect(page.locator('#exercise-1')).toBeFocused();
  await expect(form.getByRole('textbox')).toHaveValue('1');
  await expect(result).toContainText('matches the evidence');
});

test('the evaluation case checks rates rather than raw counts', async ({ page }) => {
  await page.goto(`${BASE}/modules/studio-failure-review/`);
  const form = page.getByRole('form', { name: 'Investigation queue' });
  await form.getByRole('textbox').first().fill('10');
  await form.getByRole('textbox').last().fill('30');
  await form.getByRole('combobox').selectOption('Find a room');
  await form.getByRole('button', { name: 'Check my work' }).click();
  await expect(form.getByRole('status')).toContainText('Compare the shares');
  await form.getByRole('combobox').selectOption('Access after hours');
  await form.getByRole('button', { name: 'Check my work' }).click();
  await expect(form.getByRole('status')).toContainText('matches the evidence');
  await page.locator('.sequence a').last().click();
  await expect(page.locator('#exercise-3')).toBeVisible();
});

test('Back to mini labs returns to the chosen card, not the start of the grid', async ({ page }) => {
  await page.goto(`${catalogue}#mini-labs`);
  const card = page.locator('[data-mini="route-the-queue"] a');
  await card.click();
  await page.getByRole('link', { name: 'Back to mini labs' }).first().click();
  await expect(page).toHaveURL(`${catalogue}#mini-labs`);
  await expect(card).toBeFocused();
  await expect(card).toBeInViewport();
});

test('Back returns to the same scroll position, not only to the same card', async ({ page }) => {
  await page.goto(`${catalogue}#modules`);
  const card = page.locator(`${cards} a`).nth(4);
  // Leave the chosen card low in the window, where re-centring it would move the page.
  await card.evaluate((a) => scrollBy(0, a.getBoundingClientRect().bottom - innerHeight + 8));
  const before = await page.evaluate(() => scrollY);
  await card.click();
  await expect(page).toHaveURL(/\/modules\/[a-z-]+\/$/);
  await page.goBack();
  await expect(card).toBeFocused();
  await expect.poll(async () => Math.abs(await page.evaluate(() => scrollY) - before)).toBeLessThanOrEqual(2);
});

test('a product name on a module opens that product with its choice and count below the header', async ({ page, isMobile }) => {
  if (!isMobile) await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto(`${BASE}/modules/fabric-counts/`);
  await page.locator(`a[href^="${BASE}/labs/#platform-"]`).first().click();
  const status = page.locator('#modules [role=status]');
  await expect(status).toContainText('Microsoft Fabric');
  const headerHeight = (await page.getByRole('banner').boundingBox())!.height;
  await expect.poll(async () => (await page.locator('#modules [aria-current]').boundingBox())!.y).toBeGreaterThanOrEqual(headerHeight);
  await expect(status).toBeInViewport({ ratio: 1 });
});

test('Back to modules returns to the starting card and filter after several exercise jumps', async ({ page, isMobile }) => {
  if (!isMobile) await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto(`${catalogue}#modules`);
  await page.locator('#modules nav').getByText('Copilot Studio', { exact: true }).click();
  const search = page.getByLabel('Find a topic');
  await search.fill('workflow');
  const card = page.locator('[data-module="studio-reviewed-workflows"] a');
  await card.click();
  await expect(page.locator('.sequence a').first()).toHaveAttribute('aria-current', 'step');
  await page.locator('.sequence a').nth(1).click();
  await page.goBack();
  await expect(page.locator('#exercise-1')).toBeFocused();
  await expect(page.locator('#exercise-1 h2')).toBeInViewport({ ratio: 1 });
  await page.goForward();
  await page.locator('.sequence a').last().click();
  await page.getByRole('link', { name: 'Back to modules' }).last().click();
  await expect(search).toHaveValue('workflow');
  await expect(card).toBeInViewport();
  await expect(card).toBeFocused();
  await expect(page.locator('#modules nav [aria-current]')).toHaveText('Copilot Studio');
});

test.describe('without scripts', () => {
  test.use({ javaScriptEnabled: false });
  test('the catalogue and every exercise still work as reading material', async ({ page }) => {
    await page.goto(`${catalogue}#modules`);
    const lesson = modules[0];
    await page.locator(`[data-module="${lesson.slug}"] a`).click();
    for (const [i, exercise] of lesson.exercises.entries()) {
      const section = page.locator(`#exercise-${i + 1}`);
      await expect(section.getByRole('heading', { level: 2 })).toHaveText(exercise.title);
      await section.getByText('Compare with a worked answer').click();
      await expect(section.getByText(exercise.why, { exact: true })).toBeVisible();
    }
  });
});
