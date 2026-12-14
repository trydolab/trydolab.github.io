// Where the journey ids come from. Phase 16 owns src/data/journeys.ts. Until it lands, the ids
// come from the design hand-off, docs/design/journeys-draft.md (its YAML block).
// The audit (Node) and the lab page (Astro) both use these pure helpers, so they agree.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parse as parseYaml } from 'yaml';
import { countsForCompletion } from './lab-schema.mjs';

export const JOURNEYS_TS = 'src/data/journeys.ts';
export const JOURNEYS_DRAFT = 'docs/design/journeys-draft.md';

const ID = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const isJourney = (j) => j && typeof j === 'object' && typeof j.id === 'string' && ID.test(j.id) && Array.isArray(j.steps);
// journeys.ts names a lab step's page `lab`; the draft names it `slug`. Every helper here reads `slug`.
const stepOf = (s) => (s && typeof s === 'object' && s.slug === undefined && typeof s.lab === 'string' ? { ...s, slug: s.lab } : s);
const pick = (j) => ({ id: j.id, title: typeof j.title === 'string' ? j.title : j.id, stage: j.stage, needs: j.needs, steps: j.steps.map(stepOf) });

/** Journeys found in a loaded module: any exported list of objects with an id and steps (or an object holding one). */
export function journeysFromModule(mod) {
  const found = new Map();
  const visit = (value, depth = 0) => {
    if (!value || depth > 2) return;
    if (Array.isArray(value)) {
      for (const j of value) if (isJourney(j) && !found.has(j.id)) found.set(j.id, pick(j));
      return;
    }
    if (isJourney(value)) { if (!found.has(value.id)) found.set(value.id, pick(value)); return; }
    if (typeof value === 'object') for (const v of Object.values(value)) visit(v, depth + 1);
  };
  for (const v of Object.values(mod ?? {})) visit(v);
  return [...found.values()];
}

/**
 * Text fallback for journeys.ts when it cannot be imported: the `id` of every object that also has a
 * `steps` list, by brace matching. Good enough to list ids; titles fall back to the id.
 */
export function journeysFromTsText(source) {
  const out = [];
  const re = /\bid\s*:\s*['"]([a-z0-9]+(?:-[a-z0-9]+)*)['"]/g;
  for (const m of source.matchAll(re)) {
    // Walk back to the object's opening brace, then forward to its closing brace.
    let depth = 0, start = -1;
    for (let i = m.index; i >= 0; i--) {
      const c = source[i];
      if (c === '}') depth++;
      else if (c === '{') { if (depth === 0) { start = i; break; } depth--; }
    }
    if (start < 0) continue;
    depth = 0;
    let end = -1;
    for (let i = start; i < source.length; i++) {
      const c = source[i];
      if (c === '{') depth++;
      else if (c === '}') { depth--; if (depth === 0) { end = i; break; } }
    }
    const body = source.slice(start, end < 0 ? undefined : end);
    // Only top-level `steps:` in this object counts, not a nested step's own fields.
    const own = body.replace(/\{[^{}]*\}/g, '');
    if (/\bsteps\s*:/.test(own) && !out.some((j) => j.id === m[1])) {
      const title = /\btitle\s*:\s*(['"])(.*?)\1/.exec(own)?.[2];
      out.push({ id: m[1], title: title ?? m[1], stage: /\bstage\s*:\s*['"]([a-z-]+)['"]/.exec(own)?.[1], steps: [] });
    }
  }
  return out;
}

/** Journeys in the design draft: the first ```yaml block of journeys-draft.md. */
export function journeysFromDraft(markdown) {
  const block = /```ya?ml\r?\n([\s\S]*?)\r?\n```/.exec(markdown ?? '');
  if (!block) return [];
  const data = parseYaml(block[1]);
  return (data?.journeys ?? []).filter(isJourney).map(pick);
}

/** One index from whichever source exists. `ts` is a loaded module or its text; `draft` is markdown text. */
export function journeyIndex({ tsModule, tsText, draft } = {}) {
  if (tsModule || tsText) {
    const list = tsModule ? journeysFromModule(tsModule) : [];
    const journeys = list.length ? list : journeysFromTsText(tsText ?? '');
    return { source: JOURNEYS_TS, journeys: new Map(journeys.map((j) => [j.id, j])) };
  }
  if (draft) return { source: JOURNEYS_DRAFT, journeys: new Map(journeysFromDraft(draft).map((j) => [j.id, j])) };
  return { source: null, journeys: new Map() };
}

/**
 * The steps that can count toward "path complete" or a pilot total (site-ia.md E9, architect review):
 * a released lab (countsForCompletion: not a draft, not retired, has a quiz), not optional, and not
 * practice-only. Coming-soon steps (no lab yet, or `status: new`, shown as "Coming soon") and practice
 * pages never count, so they can never ask for a quiz that does not exist. The trophy shelf uses the
 * same rule. `labs` maps a slug to its front matter.
 */
export function completionSteps(journey, labs) {
  return (journey?.steps ?? []).filter((s) => {
    const lab = s.slug ? labs.get(s.slug) : undefined;
    if (!lab || s.optional || s.kind === 'practice' || s.status === 'new') return false;
    return countsForCompletion(lab);
  });
}

/**
 * Where a lab sits in a path (site-ia.md E5): its step number and the total, plus the steps right after it
 * that have no page yet. Those show as "Coming soon", never as a dead link. `built` is the set of lab slugs
 * that exist. A step with a `page` (not a lab) counts as built.
 */
export function pathPlace(journey, slug, built) {
  const steps = journey?.steps ?? [];
  const i = steps.findIndex((s) => s.slug === slug);
  if (i < 0) return null;
  const isBuilt = (s) => !!s.page || (!!s.slug && built.has(s.slug));
  const soon = [];
  for (let j = i + 1; j < steps.length && !isBuilt(steps[j]); j++) soon.push({ id: steps[j].id, title: steps[j].title ?? steps[j].slug });
  // While some steps are not built, learners count the built ones: "step 2 of 3 in this pilot".
  const builtSteps = steps.filter(isBuilt);
  return { step: i + 1, total: steps.length, soon, builtStep: builtSteps.indexOf(steps[i]) + 1, builtTotal: builtSteps.length };
}

/** For Node scripts: read journeys.ts if it exists (import it, or read its text), else the draft. */
export async function loadJourneyIndex(root = '.') {
  const ts = join(root, JOURNEYS_TS);
  if (existsSync(ts)) {
    const tsText = readFileSync(ts, 'utf8');
    let tsModule;
    try {
      tsModule = await import(pathToFileURL(ts).href);
    } catch {
      tsModule = undefined;
    }
    const idx = journeyIndex({ tsModule, tsText });
    return idx.journeys.size ? idx : journeyIndex({ tsText });
  }
  const draft = join(root, JOURNEYS_DRAFT);
  return journeyIndex({ draft: existsSync(draft) ? readFileSync(draft, 'utf8') : '' });
}
