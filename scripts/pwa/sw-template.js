/* DoLab offline helper. Made at build time by scripts/pwa/pwa.mjs. Do not edit dist/sw.js by hand.
   What it keeps: the public pages, styles, scripts and fonts of this site, and each lab's first picture for your theme. Other pictures and search files are kept once your browser has loaded them.
   What it never keeps: anything from another site, anything that is not a plain GET, and anything you type.
   Your progress and settings live in localStorage, not here. */
const BASE = __BB_BASE__;
const VERSION = __BB_VERSION__;
const PRECACHE = __BB_PRECACHE__;
const PUBLIC_SHELL = new Set(PRECACHE);
const PUBLIC_RUNTIME = new Set(__BB_RUNTIME__);
// Each lab's first picture, per theme. Kept apart, so the RUNTIME limit never drops them.
const OPENING = __BB_OPENING__;
const PREFIX = 'bb-labs:' + BASE;
const SHELL = PREFIX + ':shell:' + VERSION;
const RUNTIME = PREFIX + ':runtime:' + VERSION;
const FIRSTS = PREFIX + ':opening:' + VERSION;
const RUNTIME_MAX = 150;
// A few at a time, so a first visit leaves room for the page being read.
const AT_A_TIME = 6;
const PATIENCE_MS = 60000;

const isPublic = (res) => res.status === 200 && res.type === 'basic' && !res.redirected && !/no-store|private/i.test(res.headers.get('Cache-Control') || '');
// Every page except the front page can be fetched later if it is missed.
const canWait = (url) => url !== BASE && (url.endsWith('/') || url.endsWith('.html'));

const keep = async (cache, url) => {
  if (await cache.match(url)) return;
  const signal = AbortSignal.timeout ? AbortSignal.timeout(PATIENCE_MS) : undefined;
  const res = await fetch(url, { cache: 'reload', credentials: 'omit', priority: 'low', signal });
  if (!isPublic(res)) throw new Error(`Not a public offline file: ${url}`);
  await cache.put(url, res);
};

// Each file is kept as soon as it arrives, so one bad file never throws away the rest.
const keepAll = async (cache, urls) => {
  const queue = [...urls];
  const missed = [];
  await Promise.all(Array.from({ length: AT_A_TIME }, async () => {
    for (let url = queue.shift(); url; url = queue.shift()) {
      await keep(cache, url).catch((error) => missed.push({ url, error }));
    }
  }));
  return missed;
};

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const missed = await keepAll(await caches.open(SHELL), PRECACHE);
    if (missed.length) console.warn('Not kept for offline use yet.', missed.map((m) => m.url));
    // The front page, styles and scripts must all be there. Other pages can come later.
    const needed = missed.find((m) => !canWait(m.url));
    if (needed) throw needed.error;
  })());
});

const notKept = async (cache) => {
  const have = new Set((await cache.keys()).map((request) => request.url));
  return PRECACHE.filter((url) => !have.has(new URL(url, self.location.origin).href));
};

// Fetch pages missed earlier, but only while the server still has this same build.
// True only when this call fetched the last of them.
let topUp;
const keepMissing = async () => {
  const cache = await caches.open(SHELL);
  const missing = await notKept(cache);
  if (!missing.length) return false;
  const live = await fetch(BASE + 'sw.js', { cache: 'no-store', credentials: 'omit' });
  if (!live.ok || !(await live.text()).includes(VERSION)) return false;
  return !(await keepAll(cache, missing)).length;
};

let wanted = [];
let filling;
const fillOpening = async () => {
  // A newer version cannot take over while this worker is busy, so stop as soon as one turns up.
  const stop = new AbortController();
  const halt = () => stop.abort();
  self.registration.addEventListener('updatefound', halt);
  if (self.registration.installing || self.registration.waiting) halt();
  const [cache, runtime] = await Promise.all([caches.open(FIRSTS), caches.open(RUNTIME)]);
  // Two at a time and low priority, so the page being read comes first.
  await Promise.all([1, 2].map(async () => {
    while (wanted.length && !stop.signal.aborted) {
      const url = wanted.shift();
      try {
        if (await cache.match(url, { ignoreVary: true })) continue;
        const signal = AbortSignal.any ? AbortSignal.any([stop.signal, AbortSignal.timeout(PATIENCE_MS)]) : stop.signal;
        const res = (await runtime.match(url, { ignoreVary: true })) || (await fetch(url, { credentials: 'omit', priority: 'low', signal }));
        if (isPublic(res)) await cache.put(url, res);
      } catch { /* the next page asks again */ }
    }
  }));
  self.registration.removeEventListener('updatefound', halt);
};

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) {
      if (name.startsWith(PREFIX + ':') && name !== SHELL && name !== RUNTIME && name !== FIRSTS) await caches.delete(name);
    }
    await self.clients.claim();
  })());
});

self.addEventListener('message', (event) => {
  const type = event.data && event.data.type;
  // The page says "works offline" only on this answer, so send it only when every file is kept.
  const answer = (allKept) => { if (allKept && event.ports[0]) event.ports[0].postMessage('ALL_KEPT'); };
  if (type === 'SKIP_WAITING') event.waitUntil(self.skipWaiting());
  if (type === 'CHECK') event.waitUntil(caches.open(SHELL).then(notKept).then((missing) => answer(!missing.length)));
  if (type === 'TOP_UP') {
    topUp = topUp || keepMissing().catch(() => false).finally(() => { topUp = undefined; });
    event.waitUntil(topUp.then(answer));
  }
  if (type === 'OPENING' && OPENING[event.data.theme]?.length) {
    wanted = [...OPENING[event.data.theme]]; // a new theme takes over from here
    filling = filling || fillOpening().catch(() => {}).finally(() => { filling = undefined; });
    event.waitUntil(filling);
  }
});

const cacheRuntime = async (request, res) => {
  if (!isPublic(res)) return;
  const cache = await caches.open(RUNTIME);
  await cache.put(request, res);
  const keys = await cache.keys();
  for (const k of keys.slice(0, Math.max(0, keys.length - RUNTIME_MAX))) await cache.delete(k);
};

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || request.headers.has('range')) return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  const path = url.pathname;
  // Use only the query-free built page. The address and its query remain available to page scripts.
  if (PUBLIC_SHELL.has(path) && (!url.search || request.mode === 'navigate')) {
    event.respondWith(caches.open(SHELL).then(async (cache) => (await cache.match(path)) || fetch(request)));
  } else if (PUBLIC_RUNTIME.has(path) && /^(\?again=\d+)?$/.test(url.search)) {
    // "?again" is a picture's "Try again": a new address on the network, kept here under the usual one.
    const key = url.search ? path : request;
    let writing;
    const response = caches.open(RUNTIME).then(async (cache) => {
      const hit = (await cache.match(key)) || (await caches.match(path, { cacheName: FIRSTS, ignoreVary: true }));
      if (hit) return hit;
      const res = await fetch(request, { credentials: 'omit' });
      writing = cacheRuntime(key, res.clone()).catch((error) => console.warn('Could not keep a file for offline use.', error));
      return res;
    });
    event.respondWith(response);
    event.waitUntil(response.then(() => writing, () => undefined));
  }
});
