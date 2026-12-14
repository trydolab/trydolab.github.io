// DOWNLOADS=off builds the site with no zip downloads: no pack zips, no solution files, no kit zip.
// Every link to a .zip becomes a plain "Download coming soon" note, so nothing points at a missing file.
// Used while a copy of the site must not ship zips. With DOWNLOADS unset, nothing changes.
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

export const downloadsOff = (env = process.env) => env.DOWNLOADS === 'off';

const ZIP_LINK = /<a\b[^>]*\bhref\s*=\s*["'][^"']*\.zip(?:[?#][^"']*)?["'][^>]*>[\s\S]*?<\/a>/gi;
export const SOON = '<span class="bb-download-soon" data-download-soon>Download coming soon</span>';

/** The page with every zip link swapped for the "coming soon" note, and how many were swapped. */
export function withoutZipLinks(html) {
  let count = 0;
  const out = html.replace(ZIP_LINK, () => { count++; return SOON; });
  return { html: out, count };
}

const walk = (dir) => readdirSync(dir).flatMap((name) => {
  const full = join(dir, name);
  return statSync(full).isDirectory() ? walk(full) : [full];
});

/** Astro integration. Runs before the offline list is made, so the service worker keeps the new pages. */
export default function noDownloads() {
  return {
    name: 'bb-no-downloads',
    hooks: {
      'astro:build:done': ({ dir, logger }) => {
        if (!downloadsOff()) return;
        const out = fileURLToPath(dir);
        const files = walk(out);
        const zips = files.filter((f) => /\.zip$/i.test(f)).map((f) => relative(out, f).split(sep).join('/'));
        if (zips.length) throw new Error(`DOWNLOADS=off, but the build holds zip files: ${zips.join(', ')}`);
        let swapped = 0;
        for (const f of files.filter((x) => x.endsWith('.html'))) {
          const { html, count } = withoutZipLinks(readFileSync(f, 'utf8'));
          if (count) { writeFileSync(f, html); swapped += count; }
        }
        logger.info(`DOWNLOADS=off: ${swapped} zip link(s) now say "Download coming soon".`);
      },
    },
  };
}
