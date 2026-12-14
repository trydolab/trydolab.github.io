import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { zipSync } from 'fflate';
import { CSV_NAME, PACK_DIR, emailsCsv } from './lib/pack.mjs';
import { PACK_ZIPS, packEntries } from './lib/pack-zip.mjs';
import { downloadsOff } from './no-downloads.mjs';

const OUT_DIR = 'public/downloads';

writeFileSync(join(PACK_DIR, CSV_NAME), emailsCsv());

mkdirSync(OUT_DIR, { recursive: true });
// DOWNLOADS=off: no zips at all, and the solution files may be missing from this copy. The README still ships.
const off = downloadsOff();
if (off) console.log('DOWNLOADS=off: no pack zips and no solution files.');
for (const pack of off ? [] : PACK_ZIPS) {
  const files = packEntries(pack);
  const out = join(OUT_DIR, pack.zip);
  writeFileSync(out, zipSync(files));
  console.log(`Pack zip written: ${out} (${Object.keys(files).length} files)`);
}
// The finished Request Desk Helper (#76): the two solution zips and the README on their own too, so T0 can link each one.
const STARTER_OUT = join(OUT_DIR, 'request-desk-starter');
mkdirSync(STARTER_OUT, { recursive: true });
for (const f of off ? ['README.md'] : ['RequestDeskHelper_1_0_0_0_managed.zip', 'RequestDeskHelper_1_0_0_0.zip', 'README.md']) {
  writeFileSync(join(STARTER_OUT, f), readFileSync(join('pack/request-desk-starter', f)));
}
console.log(`Starter files copied: ${STARTER_OUT}`);
