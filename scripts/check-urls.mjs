// URL contract: every URL in published-urls.txt must still resolve in the build (a page, or a redirect).
// Retire pages with status: retired and a successor. Never delete them.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const list = readFileSync('published-urls.txt', 'utf8')
  .split(/\r?\n/)
  .map((l) => l.trim())
  .filter((l) => l && !l.startsWith('#'));
const redirects = existsSync('redirects.json') ? JSON.parse(readFileSync('redirects.json', 'utf8')) : {};

const missing = [];
for (const url of list) {
  const page = join('dist', url.replace(/^\//, ''), url.endsWith('/') ? 'index.html' : '');
  const ok = existsSync(page) || (redirects[url] && list.length > 0 && existsSync(join('dist', redirects[url].replace(/^\//, ''), 'index.html')));
  if (!ok) missing.push(url);
}
for (const m of missing) console.log(`MISSING ${m}`);
console.log(`URL contract: ${list.length - missing.length} of ${list.length} published URLs resolve.`);
process.exit(missing.length ? 1 : 0);
