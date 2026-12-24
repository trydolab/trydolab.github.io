import { test, expect } from '@playwright/test';
import { createServer } from 'node:http';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { once } from 'node:events';
import { BASE } from '../playwright.config';
import { openReadingTools, pickTheme, searchReady } from './helpers';
import { buildServiceWorker } from '../scripts/pwa/pwa.mjs';

// The service worker is blocked in every other test. Here it is allowed on purpose.
test.use({ serviceWorkers: 'allow' });

test('the manifest is valid and uses the site base path', async ({ page, request }) => {
  await page.goto(`${BASE}/`);
  const href = await page.locator('link[rel="manifest"]').getAttribute('href');
  expect(href).toBe(`${BASE}/manifest.webmanifest`);
  const m = await (await request.get(href!)).json();
  const at = (u: string) => new URL(u, `http://x${href}`).pathname;
  expect(at(m.start_url)).toBe(`${BASE}/`);
  expect(at(m.scope)).toBe(`${BASE}/`);
  expect(m.display).toBe('standalone');
  for (const icon of m.icons) expect((await request.get(at(icon.src))).ok()).toBe(true);
});

test('the built service worker never keeps the downloadable pack or search files up front', () => {
  const sw = readFileSync('dist/sw.js', 'utf8');
  const list = JSON.parse(/const PRECACHE = (\[[\s\S]*?\]);/.exec(sw)![1]) as string[];
  expect(list.length).toBeGreaterThan(10);
  expect(list.every((u) => u.startsWith(`${BASE}/`))).toBe(true);
  expect(list.some((u) => /\/pack\/|\/pagefind\//.test(u))).toBe(false);
  for (const page of ['labs/level-50-see-it/', 'simulator/', 'prompts/', 'monday/']) expect(list).toContain(`${BASE}/${page}`);
});

test('after one visit, the labs, the simulator and the prompts open offline', async ({ page, context }, info) => {
  test.skip(info.project.name !== 'desktop', 'One browser is enough for the offline check.');
  test.setTimeout(90_000);
  await page.goto(`${BASE}/`);
  await page.waitForFunction(() => navigator.serviceWorker?.controller !== null, null, { timeout: 30_000 }).catch(() => undefined);
  await page.evaluate(async () => {
    const reg = await navigator.serviceWorker.ready;
    return reg.active?.state;
  });
  // The first visit installs everything up front. Wait for the shell cache to fill.
  await expect.poll(() => page.evaluate(async () => {
    const names = await caches.keys();
    const shell = names.find((n) => n.includes(':shell:'));
    return shell ? (await (await caches.open(shell)).keys()).length : 0;
  }), { timeout: 30_000 }).toBeGreaterThan(10);
  await expect(page.locator('.bb-update')).toContainText('work offline', { timeout: 10_000 });
  // A script still on its way when we leave a page would count as failed.
  await searchReady(page);

  const failed: string[] = [];
  page.on('requestfailed', (r) => failed.push(r.url()));
  await context.setOffline(true);
  for (const [path, heading] of [
    ['/labs/level-50-see-it/', /./],
    ['/simulator/', /./],
    ['/prompts/', /./],
    ['/monday/', /Monday Inbox/],
  ] as const) {
    await page.goto(`${BASE}${path}`);
    await expect(page.locator('h1')).toHaveText(heading);
    await searchReady(page);
  }
  // Scripts still run offline: the Monday puzzle starts.
  await expect(page.locator('[data-monday]')).toBeVisible();

  // Every script, style and font came from the offline copy. Pictures are kept only once they have loaded.
  expect(failed.filter((u) => /\/_astro\//.test(u))).toEqual([]);

  // Nothing private is in the caches.
  const keys = await page.evaluate(async () => {
    const out: string[] = [];
    for (const n of await caches.keys()) for (const r of await (await caches.open(n)).keys()) out.push(r.url);
    return out;
  });
  expect(keys.every((u) => new URL(u).pathname.startsWith(`${BASE}/`))).toBe(true);
  await context.setOffline(false);
});

test('pasted mail stays in its tab and out of requests, cookies and offline data', async ({ page, context }) => {
  const mark = 'Fictional bell note for the storage check';
  const key = 'copilot-skills-labs:byo:v1';
  const traffic: { url: string; method: string; body: string | null }[] = [];
  context.on('request', (r) => traffic.push({ url: r.url(), method: r.method(), body: r.postData() }));
  const sim = `${BASE}/simulator/#byo`;
  await page.goto(sim);
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  const shelf = await context.newPage();
  await shelf.goto(`${new URL(page.url()).origin}${BASE}/trophies/`);
  await shelf.getByRole('checkbox', { name: /Quiet mode/ }).check();
  await shelf.close();
  await pickTheme(page, 'dark');
  await openReadingTools(page);
  await page.getByRole('button', { name: 'Easy reading' }).click();
  const byo = page.locator('#byo');
  const add = async () => {
    await byo.getByLabel(/I took out names/).check();
    await byo.getByLabel('Subject').fill('= Practice subject');
    await byo.getByLabel('The email text').fill(mark);
    await byo.getByRole('button', { name: 'Add this email' }).click();
  };
  await add();
  const [file] = await Promise.all([page.waitForEvent('download'), byo.getByRole('button', { name: 'Download triage-log.csv' }).click()]);
  const csv = readFileSync((await file.path())!, 'utf8');
  expect(csv).toContain("'= Practice subject");
  expect(csv).not.toContain(mark);
  const storage = () => page.evaluate(() => ({
    local: Object.keys(localStorage).sort(),
    session: Object.keys(sessionStorage).sort(),
  }));
  expect(await storage()).toEqual({
    local: ['copilot-skills-labs:progress:v1', 'copilot-skills-labs:reading:v1', 'starlight-theme'],
    session: [key],
  });
  expect(await page.evaluate((k) => sessionStorage.getItem(k), key)).toContain(mark);
  expect(await context.cookies()).toEqual([]);
  await byo.getByRole('button', { name: 'Wipe my emails now' }).click();
  expect((await storage()).session).toEqual([]);
  await page.reload();
  await expect(byo.locator('.byo-item')).toHaveCount(0);
  await add();

  const cacheContents = await page.evaluate(async () => {
    const records: { url: string; body: string }[] = [];
    for (const name of await caches.keys()) {
      const cache = await caches.open(name);
      for (const req of await cache.keys()) {
        const res = await cache.match(req);
        const type = res?.headers.get('content-type') ?? '';
        records.push({ url: req.url, body: /text\/html|application\/json/.test(type) ? (await res?.text()) ?? '' : '' });
      }
    }
    return records;
  });
  expect(cacheContents.length).toBeGreaterThan(10);
  expect(JSON.stringify(cacheContents)).not.toContain(mark);
  expect(cacheContents.every((record) => !record.body.includes('"quiet":true'))).toBe(true);
  expect(cacheContents.every((record) => !new URL(record.url).search)).toBe(true);

  const origin = new URL(page.url()).origin;
  await context.setOffline(true);
  await page.close();
  const next = await context.newPage();
  await next.goto(origin + sim);
  await expect(next.locator('#byo .byo-item')).toHaveCount(0);
  expect(await next.evaluate(() => Object.keys(sessionStorage))).toEqual([]);
  expect(traffic.filter((r) => /^https?:/.test(r.url) && (new URL(r.url).origin !== origin || r.method !== 'GET' || r.body !== null || decodeURIComponent(r.url).includes(mark)))).toEqual([]);
});

test('one page that fails does not stop offline use, and a later visit fetches it', async ({ page, context }, info) => {
  test.skip(info.project.name !== 'desktop', 'One browser is enough for the offline check.');
  const dir = mkdtempSync(join(tmpdir(), 'bb-sw-miss-'));
  const register = readFileSync('public/sw-register.js', 'utf8');
  const template = readFileSync('scripts/pwa/sw-template.js', 'utf8');
  const base = `${BASE}/`;
  const html = (title: string) => `<!doctype html><main><h1>${title}</h1></main><script src="${base}sw-register.js" defer></script>`;
  writeFileSync(join(dir, 'index.html'), html('Home'));
  mkdirSync(join(dir, 'lab'));
  writeFileSync(join(dir, 'lab', 'index.html'), html('A lab'));
  const { sw } = buildServiceWorker({ dir, base, template });
  let broken = true;
  const server = createServer((req, res) => {
    const path = new URL(req.url ?? '/', 'http://localhost').pathname;
    const script = path === `${base}sw.js` || path === `${base}sw-register.js`;
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Content-Type', script ? 'text/javascript' : 'text/html');
    if (script) res.end(path === `${base}sw.js` ? sw : register);
    else if (path === base) res.end(html('Home'));
    else if (path === `${base}lab/` && !broken) res.end(html('A lab'));
    else { res.statusCode = 500; res.end('Down for now'); }
  });
  try {
    server.listen(0, '127.0.0.1');
    await once(server, 'listening');
    const address = server.address();
    if (!address || typeof address === 'string') throw new Error('No test server address');
    const url = `http://127.0.0.1:${address.port}${base}`;
    const kept = () => page.evaluate(async () => {
      const keys = await Promise.all((await caches.keys()).map(async (key) => (await caches.open(key)).keys()));
      return keys.flat().map((entry) => new URL(entry.url).pathname).sort();
    });
    await page.goto(url);
    await page.waitForFunction(() => !!navigator.serviceWorker.controller);
    expect(await kept()).toEqual([base]);
    // A page is missing, so the site must not say it works offline.
    await page.waitForTimeout(1000);
    await expect(page.getByText('work offline')).toHaveCount(0);
    broken = false;
    await page.reload();
    await expect.poll(kept).toEqual([base, `${base}lab/`]);
    await expect(page.getByText('These labs now work offline too.')).toBeVisible();
    // Once is enough.
    await page.reload();
    await page.waitForTimeout(1000);
    await expect(page.getByText('work offline')).toHaveCount(0);
    await context.setOffline(true);
    await page.goto(`${url}lab/`);
    await expect(page.getByRole('heading', { name: 'A lab' })).toBeVisible();
  } finally {
    server.closeAllConnections();
    server.close();
    rmSync(dir, { recursive: true, force: true });
  }
});

test('a new build waits for consent, then replaces its offline shell', async ({ page, context }) => {
  const dir = mkdtempSync(join(tmpdir(), 'bb-sw-update-'));
  const register = readFileSync('public/sw-register.js', 'utf8');
  const template = readFileSync('scripts/pwa/sw-template.js', 'utf8');
  const base = `${BASE}/`;
  const html = (version: string) => `<!doctype html><main><h1>${version}</h1></main><script src="${base}sw-register.js" defer></script>`;
  const build = (version: string) => {
    const document = html(version);
    writeFileSync(join(dir, 'index.html'), document);
    return { document, ...buildServiceWorker({ dir, base, template }) };
  };
  let live = build('First build');
  const original = live;
  const server = createServer((req, res) => {
    const path = new URL(req.url ?? '/', 'http://localhost').pathname;
    res.setHeader('Cache-Control', 'no-cache');
    if (path === `${base}sw.js` || path === `${base}sw-register.js`) {
      res.setHeader('Content-Type', 'text/javascript');
      res.end(path === `${base}sw.js` ? live.sw : register);
    } else if (path === base) {
      res.setHeader('Content-Type', 'text/html');
      res.end(live.document);
    } else {
      res.setHeader('Content-Type', 'text/plain');
      res.end('Not a built site file');
    }
  });
  try {
    server.listen(0, '127.0.0.1');
    await once(server, 'listening');
    const address = server.address();
    if (!address || typeof address === 'string') throw new Error('No test server address');
    const url = `http://127.0.0.1:${address.port}${base}`;
    await page.goto(url);
    await page.waitForFunction(() => !!navigator.serviceWorker.controller);
    expect(await page.evaluate(async () => (await navigator.serviceWorker.ready).scope)).toBe(url);

    await page.evaluate(async () => { await (await fetch('not-a-built-file')).text(); });
    await page.goto(`${url}?q=fictional-query`);
    await expect.poll(() => page.evaluate(async () => {
      const keys = await Promise.all((await caches.keys()).map(async (key) => (await caches.open(key)).keys()));
      return keys.flat().map((entry) => entry.url);
    })).toEqual([url]);

    live = build('Second build');
    expect(live.version).not.toBe(original.version);
    await page.evaluate(async () => { await (await navigator.serviceWorker.ready).update(); });
    const later = page.getByRole('button', { name: 'Later' });
    await expect(later).toBeVisible();
    await later.focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('heading', { name: 'First build' })).toBeFocused();
    await page.reload();
    await expect(page.getByRole('heading', { name: 'First build' })).toBeVisible();
    await page.getByRole('button', { name: 'Update now' }).click();
    await expect(page.getByRole('heading', { name: 'Second build' })).toBeVisible();
    expect(await page.evaluate(() => caches.keys())).toEqual([`bb-labs:${base}:shell:${live.version}`]);

    await context.setOffline(true);
    await page.reload();
    await expect(page.getByRole('heading', { name: 'Second build' })).toBeVisible();
    await page.evaluate(async () => {
      await (await navigator.serviceWorker.ready).unregister();
      await Promise.all((await caches.keys()).map((key) => caches.delete(key)));
      localStorage.clear();
      sessionStorage.clear();
    });
    await page.close();
    const cold = await context.newPage();
    await expect(cold.goto(url)).rejects.toThrow();
    await context.setOffline(false);
    await cold.goto(url);
    await expect(cold.getByRole('heading', { name: 'Second build' })).toBeVisible();
    await cold.waitForFunction(() => !!navigator.serviceWorker.controller);
  } finally {
    server.closeAllConnections();
    server.close();
    rmSync(dir, { recursive: true, force: true });
  }
});
