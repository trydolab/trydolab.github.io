import { test, expect, type Page } from '@playwright/test';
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

test('a hung offline helper never holds up the page scripts', async ({ page }) => {
  await page.route('**/sw-register.js', () => {}); // never answered
  await page.goto(`${BASE}/labs/level-50-see-it/`, { waitUntil: 'domcontentloaded', timeout: 15_000 });
  // The lab script shows the progress line.
  await expect(page.locator('[data-summary]')).toBeVisible();
});

test('one page that fails does not stop offline use, and a later visit fetches it', async ({ page, context }, info) => {
  test.skip(info.project.name !== 'desktop', 'One browser is enough for the offline check.');
  const dir = mkdtempSync(join(tmpdir(), 'bb-sw-miss-'));
  const register = readFileSync('public/sw-register.js', 'utf8');
  const template = readFileSync('scripts/pwa/sw-template.js', 'utf8');
  const base = `${BASE}/`;
  const html = (title: string) => `<!doctype html><main><h1>${title}</h1></main><script src="${base}sw-register.js" async></script>`;
  writeFileSync(join(dir, 'index.html'), html('Home'));
  mkdirSync(join(dir, 'lab'));
  writeFileSync(join(dir, 'lab', 'index.html'), html('A lab'));
  writeFileSync(join(dir, 'sw-register.js'), register);
  mkdirSync(join(dir, 'screenshots'));
  writeFileSync(join(dir, 'screenshots', 'a.webp'), 'a picture');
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
    else if (path === `${base}screenshots/a.webp`) res.end('a picture');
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
      return keys.flat().map((entry) => new URL(entry.url).pathname + new URL(entry.url).search).sort();
    });
    await page.goto(url);
    await page.waitForFunction(() => !!navigator.serviceWorker.controller);
    expect(await kept()).toEqual([base, `${base}sw-register.js`]);
    // A page is missing, so the site must not say it works offline.
    await page.waitForTimeout(1000);
    await expect(page.getByText('work offline')).toHaveCount(0);
    broken = false;
    await page.reload();
    await expect.poll(kept).toEqual([base, `${base}lab/`, `${base}sw-register.js`]);
    await expect(page.getByText('These labs now work offline too.')).toBeVisible();
    // Once is enough.
    await page.reload();
    await page.waitForTimeout(1000);
    await expect(page.getByText('work offline')).toHaveCount(0);
    // A picture asked for again has a new address. It is kept under its usual one.
    await page.evaluate(async () => { await (await fetch('screenshots/a.webp?again=1')).text(); });
    await expect.poll(kept).toContain(`${base}screenshots/a.webp`);
    await context.setOffline(true);
    const helper = page.waitForResponse((r) => r.url().endsWith('/sw-register.js'));
    await page.goto(`${url}lab/`);
    await expect(page.getByRole('heading', { name: 'A lab' })).toBeVisible();
    expect((await helper).fromServiceWorker()).toBe(true);
  } finally {
    server.closeAllConnections();
    server.close();
    rmSync(dir, { recursive: true, force: true });
  }
});

// A small built site with two labs and a template lab. Its server can stop answering picture requests.
async function pictureSite() {
  const dir = mkdtempSync(join(tmpdir(), 'bb-sw-open-'));
  const base = `${BASE}/`;
  const register = readFileSync('public/sw-register.js', 'utf8');
  const template = readFileSync('scripts/pwa/sw-template.js', 'utf8');
  const script = `<script src="${base}sw-register.js" async></script>`;
  const shot = (theme: string, name: string) => `<img class="bb-shot-${theme}" loading="lazy" src="${base}screenshots/${name}.${theme}.webp" alt="${name} ${theme}">`;
  const pages: Record<string, string> = {
    [base]: `<!doctype html><main><h1>Home</h1></main>${script}`,
    [`${base}labs/one/`]: `<!doctype html><main data-lab><h1>One</h1>${shot('light', 'first')}${shot('dark', 'first')}${shot('light', 'second')}</main>${script}`,
    [`${base}labs/sample/`]: `<!doctype html><meta name="robots" content="noindex"><main data-lab>${shot('light', 'template')}</main>${script}`,
  };
  const others = Array.from({ length: 160 }, (_, i) => `other-${i}.webp`);
  const pictures = [...['first.light', 'first.dark', 'second.light', 'template.light'].map((n) => `${n}.webp`), ...others];
  for (const [path, html] of Object.entries(pages)) {
    const folder = join(dir, path.slice(base.length));
    mkdirSync(folder, { recursive: true });
    writeFileSync(join(folder, 'index.html'), html);
  }
  writeFileSync(join(dir, 'sw-register.js'), register);
  mkdirSync(join(dir, 'screenshots'));
  for (const name of pictures) writeFileSync(join(dir, 'screenshots', name), name);
  const site = { live: buildServiceWorker({ dir, base, template }), hang: false, asked: [] as string[], others };
  const server = createServer((req, res) => {
    const path = new URL(req.url ?? '/', 'http://localhost').pathname;
    res.setHeader('Cache-Control', 'no-cache');
    if (path.startsWith(`${base}screenshots/`)) {
      site.asked.push(path.slice(`${base}screenshots/`.length));
      if (site.hang) return; // never answered
      res.setHeader('Content-Type', 'image/svg+xml');
      res.end('<svg xmlns="http://www.w3.org/2000/svg" width="4" height="4"/>');
    } else if (path === `${base}sw.js` || path === `${base}sw-register.js`) {
      res.setHeader('Content-Type', 'text/javascript');
      res.end(path === `${base}sw.js` ? site.live.sw : register);
    } else {
      res.setHeader('Content-Type', 'text/html');
      res.end(pages[path]);
    }
  });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const address = server.address();
  if (!address || typeof address === 'string') throw new Error('No test server address');
  return {
    site,
    url: `http://127.0.0.1:${address.port}${base}`,
    // A new build of the same site.
    rebuild() {
      writeFileSync(join(dir, 'index.html'), pages[base].replace('Home', 'New home'));
      pages[base] = pages[base].replace('Home', 'New home');
      site.live = buildServiceWorker({ dir, base, template });
    },
    close() {
      server.closeAllConnections();
      server.close();
      rmSync(dir, { recursive: true, force: true });
    },
  };
}

// The pictures kept for offline use as a lab's opening picture.
const firsts = (page: Page) => page.evaluate(async () => {
  const name = (await caches.keys()).find((key) => key.includes(':opening:'));
  if (!name) return [];
  return (await (await caches.open(name)).keys()).map((entry) => new URL(entry.url).pathname.split('/').pop()).sort();
});
const width = (page: Page) => page.locator('img[alt="first light"]').evaluate((img) => (img as HTMLImageElement).naturalWidth);

test('each lab\'s first picture is ready before the lab is opened, and other pictures never push it out', async ({ page }) => {
  const { site, url, close } = await pictureSite();
  try {
    await page.goto(url);
    await expect.poll(() => firsts(page)).toEqual(['first.light.webp']);
    // Only the first picture, only the theme on screen, and no template lab.
    expect(site.asked).toEqual(['first.light.webp']);
    await page.evaluate(() => { document.documentElement.dataset.theme = 'dark'; });
    await expect.poll(() => firsts(page)).toEqual(['first.dark.webp', 'first.light.webp']);
    await page.evaluate((names) => Promise.all(names.map(async (name) => (await fetch(`screenshots/${name}`)).text())), site.others);
    await expect.poll(() => page.evaluate(async () => {
      const runtime = (await caches.keys()).find((key) => key.includes(':runtime:'))!;
      return (await (await caches.open(runtime)).keys()).length;
    })).toBe(150);
    site.hang = true;
    await page.goto(`${url}labs/one/`, { waitUntil: 'domcontentloaded' });
    await expect.poll(() => width(page), { timeout: 5_000 }).toBeGreaterThan(0);
  } finally {
    close();
  }
});

test('with data saving on, no opening pictures are fetched', async ({ page }) => {
  const { site, url, close } = await pictureSite();
  try {
    await page.addInitScript(() => Object.defineProperty(navigator, 'connection', { value: { saveData: !localStorage.getItem('saver-off') } }));
    await page.goto(url);
    await page.waitForFunction(() => !!navigator.serviceWorker.controller);
    await page.reload();
    await page.waitForTimeout(1500);
    expect(site.asked).toEqual([]);
    // The same visit without data saver does fetch them.
    await page.evaluate(() => localStorage.setItem('saver-off', 'yes'));
    await page.reload();
    await expect.poll(() => firsts(page)).toEqual(['first.light.webp']);
  } finally {
    close();
  }
});

test('an opening picture that hangs never holds back an update', async ({ page }) => {
  const { site, url, rebuild, close } = await pictureSite();
  try {
    site.hang = true;
    await page.goto(url);
    await expect.poll(() => site.asked).toEqual(['first.light.webp']);
    // The "works offline" note does not wait for it.
    await expect(page.getByText('These labs now work offline too.')).toBeVisible();
    rebuild();
    await page.evaluate(async () => { await (await navigator.serviceWorker.ready).update(); });
    await page.getByRole('button', { name: 'Update now' }).click();
    await expect(page.getByRole('heading', { name: 'New home' })).toBeVisible();
  } finally {
    close();
  }
});

test('a new build waits for consent, then replaces its offline shell', async ({ page, context }) => {
  const dir = mkdtempSync(join(tmpdir(), 'bb-sw-update-'));
  const register = readFileSync('public/sw-register.js', 'utf8');
  const template = readFileSync('scripts/pwa/sw-template.js', 'utf8');
  const base = `${BASE}/`;
  const html = (version: string) => `<!doctype html><main><h1>${version}</h1></main><script src="${base}sw-register.js" async></script>`;
  const build = (version: string) => {
    const document = html(version);
    writeFileSync(join(dir, 'index.html'), document);
    writeFileSync(join(dir, 'sw-register.js'), register);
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
    })).toEqual([url, `${url}sw-register.js`]);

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
