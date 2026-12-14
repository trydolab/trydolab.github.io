/* DoLab offline helper. Made at build time by scripts/pwa/pwa.mjs. Do not edit dist/sw.js by hand.
   What it keeps: the public pages, styles, scripts and fonts of this site. Pictures and search files are kept after you view them.
   What it never keeps: anything from another site, anything that is not a plain GET, and anything you type.
   Your progress and settings live in localStorage, not here. */
const BASE = __BB_BASE__;
const VERSION = __BB_VERSION__;
const PRECACHE = __BB_PRECACHE__;
const PUBLIC_SHELL = new Set(PRECACHE);
const PUBLIC_RUNTIME = new Set(__BB_RUNTIME__);
const PREFIX = 'bb-labs:' + BASE;
const SHELL = PREFIX + ':shell:' + VERSION;
const RUNTIME = PREFIX + ':runtime:' + VERSION;
const RUNTIME_MAX = 150;

const isPublic = (res) => res.status === 200 && res.type === 'basic' && !res.redirected && !/no-store|private/i.test(res.headers.get('Cache-Control') || '');

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const files = await Promise.all(PRECACHE.map(async (url) => {
      const res = await fetch(url, { cache: 'reload', credentials: 'omit' });
      if (!isPublic(res)) throw new Error(`Not a public offline file: ${url}`);
      return [url, res];
    }));
    const cache = await caches.open(SHELL);
    await Promise.all(files.map(([url, res]) => cache.put(url, res)));
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) {
      if (name.startsWith(PREFIX + ':') && name !== SHELL && name !== RUNTIME) await caches.delete(name);
    }
    await self.clients.claim();
  })());
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') event.waitUntil(self.skipWaiting());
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
  } else if (!url.search && PUBLIC_RUNTIME.has(path)) {
    let writing;
    const response = caches.open(RUNTIME).then(async (cache) => {
      const hit = await cache.match(request);
      if (hit) return hit;
      const res = await fetch(request, { credentials: 'omit' });
      writing = cacheRuntime(request, res.clone()).catch((error) => console.warn('Could not keep a file for offline use.', error));
      return res;
    });
    event.respondWith(response);
    event.waitUntil(response.then(() => writing, () => undefined));
  }
});
