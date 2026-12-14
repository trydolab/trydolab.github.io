import { readFileSync } from 'node:fs';
import { parse } from 'yaml';

export const LABELS_FILE = 'src/data/ui-labels.yml';
const TOKEN = /\{\{ui:([a-z0-9-]+)\}\}/g;

export function loadLabels(file = LABELS_FILE) {
  const list = parse(readFileSync(file, 'utf8')).labels ?? [];
  return new Map(list.map((l) => [l.id, l]));
}

export function tokensIn(text) {
  return [...String(text ?? '').matchAll(TOKEN)].map((m) => m[1]);
}

/** Replace {{ui:id}} with the label text. Throws on an unknown id so the build fails. */
export function expand(text, labels) {
  return String(text ?? '').replace(TOKEN, (_, id) => {
    const l = labels.get(id);
    if (!l) throw new Error(`Unknown UI label id "${id}". Add it to ${LABELS_FILE}.`);
    return l.text;
  });
}
