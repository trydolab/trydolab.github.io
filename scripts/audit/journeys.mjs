// Journeys rules for the content audit: shape, honesty and plain words.
// The same validator runs at build time (src/pages/journeys/[id].astro), so a bad journey never ships.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { parse as parseYaml } from 'yaml';
import { JOURNEYS } from '../../src/data/journeys.ts';
import { journeysText, validateJourneys } from '../../src/lib/journeys.ts';

/** Lab facts the journeys need, read from each lab's front matter. */
export function labsFromFiles(dir = 'src/content/labs') {
  const labs = {};
  for (const name of readdirSync(dir).filter((n) => n.endsWith('.md'))) {
    const m = /^---\r?\n([\s\S]*?)\r?\n---/.exec(readFileSync(join(dir, name), 'utf8'));
    if (!m) continue;
    const d = parseYaml(m[1]);
    labs[d.slug] = { slug: d.slug, title: d.title, duration: d.duration, level: d.level, exercises: d.exercises?.length ?? 0, sample: !!d.sample, status: d.status };
  }
  return labs;
}

/** True when a site path like /try-one/ is built from a page or a shared doc. */
export function pageExists(path, root = '.') {
  const rel = path.replace(/^\/|\/$/g, '');
  if (!rel) return existsSync(join(root, 'src/content/docs/index.mdx'));
  return [
    `src/pages/${rel}.astro`, `src/pages/${rel}/index.astro`, `src/content/docs/${rel}.md`, `src/content/docs/${rel}.mdx`,
  ].some((f) => existsSync(join(root, f)));
}

export function checkJourneys({ journeys = JOURNEYS, labs = labsFromFiles(), exists = pageExists } = {}) {
  return validateJourneys(journeys, { labs, pageExists: exists }).map((message) => ({ level: 'error', rule: 'journeys', file: 'src/data/journeys.ts', message }));
}

export const JOURNEYS_TEXT = journeysText(JOURNEYS);
