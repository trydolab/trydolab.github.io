// One definition of "this step still needs a real capture".
// The audit, the release gate and docs/findings/screenshot-gap-report.md all use it.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'yaml';

/** Picture categories, in report order. */
export const CATEGORIES = ['real', 'dimmed', 'lightOnly', 'file', 'page', 'drawing', 'example', 'placeholder', 'missing'];

export const CATEGORY_NAMES = {
  real: 'Real',
  dimmed: 'Dimmed dark',
  lightOnly: 'Light only',
  file: 'Pack file card',
  page: 'On-page card',
  drawing: 'Drawing',
  example: 'Example card',
  placeholder: 'Placeholder',
  missing: 'Missing',
};

/** A pack file card shows real pack lines, and an on-page card points at this page, so neither needs a capture. */
export const NEEDS_CAPTURE = new Set(['dimmed', 'lightOnly', 'drawing', 'example', 'placeholder', 'missing']);

/** Picture files still to capture for one step. Dimmed and light-only steps only lack the dark one. */
export const SLOTS = { real: 0, file: 0, page: 0, dimmed: 1, lightOnly: 1, drawing: 2, example: 2, placeholder: 2, missing: 2 };

/** Sorts one step into exactly one category. */
export function classifyStep(step) {
  if (step.see) return step.see.kind === 'file' ? 'file' : step.see.kind === 'page' ? 'page' : 'drawing';
  const shot = step.screenshot;
  if (!shot) return 'missing';
  if (shot.placeholder) return /^Example card\b/.test(shot.alt ?? '') ? 'example' : 'placeholder';
  if (shot.dark_status === 'dimmed') return 'dimmed';
  if (shot.dark_status === 'light-only') return 'lightOnly';
  return 'real';
}

/** Counts every step of one lab by category, plus steps and slots still to capture. */
export function countPictures(lab) {
  const c = Object.fromEntries(CATEGORIES.map((k) => [k, 0]));
  let steps = 0;
  let needs = 0;
  let slots = 0;
  for (const e of lab.exercises ?? []) {
    for (const s of e.steps ?? []) {
      const k = classifyStep(s);
      c[k] += 1;
      steps += 1;
      if (NEEDS_CAPTURE.has(k)) needs += 1;
      slots += SLOTS[k];
    }
  }
  return { ...c, steps, needs, slots };
}

/** Every step of every lab, with its category. Sorted by lab file name. */
export function listCaptures(dir = 'src/content/labs') {
  const out = [];
  for (const f of readdirSync(dir).filter((x) => x.endsWith('.md')).sort()) {
    const m = /^---\r?\n([\s\S]*?)\r?\n---/.exec(readFileSync(join(dir, f), 'utf8'));
    if (!m) continue;
    const lab = parse(m[1]);
    lab.exercises?.forEach((e, i) => {
      e.steps.forEach((s, j) => {
        const category = classifyStep(s);
        out.push({
          id: `${lab.slug}/exercise-${i + 1}-step-${j + 1}`,
          lab: lab.slug,
          title: lab.title,
          level: lab.level,
          sample: !!lab.sample,
          exercise: i + 1,
          step: j + 1,
          category,
          needs: NEEDS_CAPTURE.has(category),
          slots: SLOTS[category],
          instruction: s.instruction ?? '',
          help: s.help ?? '',
          see: s.see,
          screenshot: s.screenshot,
        });
      });
    });
  }
  return out;
}
