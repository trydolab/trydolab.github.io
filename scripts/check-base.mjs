// After a build, check that every page and file points inside the site's own folder.
// A build for another folder (such as BASE_PATH=/DoLab/) must not keep the default folder or origin.
// Usage: BASE_PATH=/DoLab/ SITE_URL=https://example.github.io node scripts/check-base.mjs [dist]
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { pathToFileURL } from 'node:url';
import { siteEnv } from './lib/site-env.mjs';

// The private preview's folder and origin. A build for any other place must not mention them.
const PRIVATE_BASE = '/copilot-skills-labs';
const PRIVATE_SITE = 'https://copilot-skills-labs.invalid';

const TEXT = /\.(html|js|mjs|css|json|webmanifest|xml|txt|svg|ics)$/i;
const ATTR = /\s(?:href|src|action|poster)\s*=\s*["'](\/[^"']*)["']/gi;

const walk = (dir) => readdirSync(dir).flatMap((name) => {
  const full = join(dir, name);
  return statSync(full).isDirectory() ? walk(full) : [full];
});

/** Problems in one built file: the default folder or origin when the build uses another one, and root links outside the base. */
export function baseProblems(file, text, { base, site }) {
  const out = [];
  if (base !== PRIVATE_BASE && text.includes(`${PRIVATE_BASE}/`)) out.push(`${file}: still links to ${PRIVATE_BASE}/`);
  if (site !== PRIVATE_SITE && text.includes(PRIVATE_SITE)) out.push(`${file}: still names ${PRIVATE_SITE}`);
  if (base && /\.html$/i.test(file)) {
    for (const [, url] of text.matchAll(ATTR)) {
      if (url.startsWith('//')) continue;
      if (url !== base && !url.startsWith(`${base}/`)) out.push(`${file}: link outside ${base}/: ${url}`);
    }
  }
  return out;
}

/** Every problem in a built folder. */
export function checkBase(dir, env = siteEnv()) {
  return walk(dir)
    .filter((full) => TEXT.test(full))
    .flatMap((full) => baseProblems(relative(dir, full).split(sep).join('/'), readFileSync(full, 'utf8'), env));
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const dir = process.argv[2] ?? 'dist';
  const env = siteEnv();
  const problems = checkBase(dir, env);
  for (const p of problems.slice(0, 50)) console.log(p);
  if (problems.length > 50) console.log(`... and ${problems.length - 50} more`);
  console.log(`Base check (${env.site}${env.base}/): ${problems.length} problem(s) in ${dir}.`);
  process.exit(problems.length ? 1 : 0);
}
