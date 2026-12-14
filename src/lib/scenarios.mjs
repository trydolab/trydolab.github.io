// Scenario cards (site-ia.md E6, module-spec.md F0). One file per scenario in src/data/scenarios/,
// so content sessions can add their own without touching each other's files.
// A card is fictional and general: who, what goes wrong today, what you build.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'yaml';
import { z } from 'astro/zod';

export const SCENARIOS_DIR = 'src/data/scenarios';

const text = z.string().trim().min(1);
export const scenarioSchema = z
  .object({
    id: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/),
    title: text,
    who: text,
    today: text,
    build: text,
  })
  .strict();

/** Every scenario card, by id. Each entry keeps its file name for error messages. */
export function loadScenarios(dir = SCENARIOS_DIR) {
  const out = new Map();
  if (!existsSync(dir)) return out;
  for (const name of readdirSync(dir).filter((n) => /\.ya?ml$/.test(n)).sort()) {
    const file = `${dir}/${name}`.replace(/\\/g, '/');
    out.set(name.replace(/\.ya?ml$/, ''), { file, raw: parse(readFileSync(join(dir, name), 'utf8')) });
  }
  return out;
}

/** Plain text of a card, for the readability check. */
export const scenarioText = (s) => [s.title, s.who, s.today, s.build].map((p) => (/[.!?]$/.test(p.trim()) ? p.trim() : `${p.trim()}.`)).join('\n');
