// Builds the facilitator kit downloads from src/data/facilitators and the lab front matter.
// Writes public/downloads/facilitators/* and the full kit zip. public/downloads is generated, not committed.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { zipSync, strToU8 } from 'fflate';
import { DL, KIT_ZIP, allDecks, kitFiles, loadLabs, standaloneDeck } from '../src/lib/facilitators.mjs';
import { calmText, calmUnchecked } from '../src/lib/unchecked.mjs';
import { PACK_DIR } from './lib/pack.mjs';
import { downloadsOff } from './no-downloads.mjs';

const OUT_DIR = join('public', DL);
const FIXED_DATE = new Date('2026-12-10T00:00:00Z');

const labs = loadLabs();
const css = readFileSync('src/styles/slides.css', 'utf8');
const decks = new Map(allDecks(labs).map((d) => [`slides-${d.id}.html`, d]));

rmSync(OUT_DIR, { recursive: true, force: true });
mkdirSync(OUT_DIR, { recursive: true });

const zip = {};
const files = kitFiles(labs);
for (const f of files) {
  let body;
  // Slides and notes are shown to a room: the internal "TO VERIFY" marker reads as calm words there too (#72).
  if (f.text) body = strToU8(calmText(f.text));
  else if (f.kind === 'slides') body = strToU8(calmUnchecked(standaloneDeck(decks.get(f.file), css)));
  else body = readFileSync(join(PACK_DIR, f.file));
  mkdirSync(dirname(join(OUT_DIR, f.file)), { recursive: true });
  writeFileSync(join(OUT_DIR, f.file), body);
  zip[`facilitator-kit/${f.file}`] = [body, { mtime: FIXED_DATE, level: 9 }];
}

const readme = `# DoLab facilitator kit

Use these files to run the Bright Bikes labs with a group.
On the lab site, open the Bright Bikes practice pack for the practice emails and lab files.
Bright Bikes is a made-up shop. All names and emails are fictional.

To save slides as PDF, open a slides file in a browser and print it.

| File | What it is |
| --- | --- |
${files.map((f) => `| ${f.file} | ${f.title} |`).join('\n')}
`;
zip['facilitator-kit/README.md'] = [strToU8(readme), { mtime: FIXED_DATE, level: 9 }];
writeFileSync(join(OUT_DIR, 'README.md'), readme);

const zipPath = join('public', 'downloads', KIT_ZIP);
if (downloadsOff()) {
  rmSync(zipPath, { force: true });
  console.log(`Facilitator kit written: ${OUT_DIR} (DOWNLOADS=off, so no kit zip)`);
} else {
  writeFileSync(zipPath, zipSync(zip));
  console.log(`Facilitator kit written: ${zipPath} (${Object.keys(zip).length} files)`);
}
