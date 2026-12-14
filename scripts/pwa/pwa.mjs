// Offline support. After a production build, write dist/sw.js with a list of files to keep offline.
// The cache name holds a hash of every listed file, so a new build always gets a new cache.
// Nothing here runs in `astro dev`, so dev never has a service worker.
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const MAX_BYTES = 1_500_000;

/** Which built files are kept for offline use: the pages, the CSS, JS and fonts, the manifest and the icon. */
export function shouldPrecache(path, size) {
  if (size > MAX_BYTES) return false;
  if (path === 'sw.js' || path === 'sw-register.js') return false;
  if (path.startsWith('pagefind/') || path.startsWith('pack/')) return false;
  if (path.endsWith('.html')) return true;
  if (path.startsWith('_astro/')) return /\.(css|js|woff2|svg)$/.test(path);
  return path === 'manifest.webmanifest' || path === 'favicon.svg';
}

/** The web address for a built file, under the base. Folder pages end in a slash. */
export function urlFor(base, path) {
  const b = base.endsWith('/') ? base : `${base}/`;
  if (path === 'index.html') return b;
  if (path.endsWith('/index.html')) return b + path.slice(0, -'index.html'.length);
  return b + path;
}

const walk = (dir) => readdirSync(dir).flatMap((name) => {
  const full = join(dir, name);
  return statSync(full).isDirectory() ? walk(full) : [full];
});

export function buildServiceWorker({ dir, base, template }) {
  const files = walk(dir)
    .map((full) => ({ full, path: relative(dir, full).split(sep).join('/'), size: statSync(full).size }))
    .sort((a, b) => a.path.localeCompare(b.path));
  const shell = files.filter((f) => shouldPrecache(f.path, f.size));
  const runtime = files.filter((f) => /^(screenshots|pagefind)\//.test(f.path) && f.size <= MAX_BYTES);
  const hash = createHash('sha256').update(template);
  for (const f of [...shell, ...runtime]) hash.update(f.path).update(readFileSync(f.full));
  const version = hash.digest('hex').slice(0, 12);
  const urls = shell.map((f) => urlFor(base, f.path));
  const sw = template
    .replace('__BB_BASE__', JSON.stringify(base.endsWith('/') ? base : `${base}/`))
    .replace('__BB_VERSION__', JSON.stringify(version))
    .replace('__BB_PRECACHE__', JSON.stringify(urls))
    .replace('__BB_RUNTIME__', JSON.stringify(runtime.map((f) => urlFor(base, f.path))));
  return { sw, version, urls };
}

export default function pwa() {
  let base = '/';
  return {
    name: 'bb-offline',
    hooks: {
      'astro:config:done': ({ config }) => {
        base = config.base;
      },
      'astro:build:done': ({ dir, logger }) => {
        const out = fileURLToPath(dir);
        const template = readFileSync(new URL('./sw-template.js', import.meta.url), 'utf8');
        const { sw, version, urls } = buildServiceWorker({ dir: out, base, template });
        writeFileSync(join(out, 'sw.js'), sw);
        logger.info(`sw.js written. Cache ${version}, ${urls.length} files kept for offline.`);
      },
    },
  };
}
