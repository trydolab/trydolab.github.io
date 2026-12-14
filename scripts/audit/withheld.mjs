// Withheld research. Benchmark screenshots of third-party sites were internal evidence only.
// They must never be in the tree, the build output or any download. This rule fails if they are.
import { existsSync } from 'node:fs';
import { unzipSync } from 'fflate';

export const WITHHELD_DIR = 'docs/findings/img/benchmark';
const RULE = 'withheld-research';
const PATH_RE = /(?:^|[/\\!])img[/\\]benchmark(?:[/\\]|$)/i;
const NAME_RE = /(?:^|[/\\!])(?:agent-academy|mcs-labs|fork-mcs-labs|pratap-mcs-labs)-[\w-]*\.(?:jpe?g|png|webp)$/i;

export const isWithheldPath = (file) => PATH_RE.test(file) || NAME_RE.test(file);

function* names(file, data, depth = 0) {
  yield file;
  if (!data || depth >= 8 || !(data[0] === 80 && data[1] === 75 && (data[2] === 3 || data[2] === 5))) return;
  let entries;
  try { entries = unzipSync(data); } catch { return; }
  for (const [name, entry] of Object.entries(entries)) yield* names(`${file}!/${name}`, entry, depth + 1);
}

/** Findings when the withheld folder exists or any file, nested download entry included, comes from it. */
export function checkWithheld(files, { dirExists = existsSync(WITHHELD_DIR) } = {}) {
  const out = [];
  if (dirExists) out.push({ level: 'error', rule: RULE, file: WITHHELD_DIR, message: 'benchmark screenshots must not be in the tree. Delete the folder.' });
  for (const input of files) {
    for (const file of names(input.file, input.data)) {
      if (isWithheldPath(file)) out.push({ level: 'error', rule: RULE, file, message: 'withheld benchmark screenshot. It must not be released.' });
    }
  }
  return out;
}
