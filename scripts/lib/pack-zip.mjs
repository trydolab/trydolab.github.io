// The pack zips that `npm run pack` writes to public/downloads/. One entry per folder in pack/.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { calmText } from '../../src/lib/unchecked.mjs';

export const PACK_ZIPS = [
  { dir: 'pack/bright-bikes', prefix: 'bright-bikes', zip: 'bright-bikes-pack-v1.zip' },
  { dir: 'pack/studio-handbook', prefix: 'studio-handbook', zip: 'studio-handbook-pack-v1.zip' },
  // The task path tells its own story (Request Desk Helper). Its pack is a separate download (#76).
  { dir: 'pack/request-desk', prefix: 'request-desk', zip: 'request-desk-pack-v1.zip' },
  // The finished Request Desk Helper with the task path's names (#76, #96): see the end first.
  { dir: 'pack/request-desk-starter', prefix: 'request-desk-starter', zip: 'request-desk-starter-v1.zip' },
];

// A fixed date, so the same files always give the same zip.
const FIXED_DATE = new Date('2026-12-10T00:00:00Z');

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    return statSync(full).isDirectory() ? walk(full) : [full];
  });
}

/** The files of one pack folder, keyed by their path inside the zip, ready for fflate's zipSync. */
export function packEntries({ dir, prefix }) {
  const files = {};
  for (const full of walk(dir).sort()) {
    const path = `${prefix}/` + relative(dir, full).split('\\').join('/');
    const data = path.endsWith('.md') ? Buffer.from(calmText(readFileSync(full, 'utf8'))) : readFileSync(full);
    files[path] = [data, { mtime: FIXED_DATE, level: 9 }];
  }
  return files;
}
