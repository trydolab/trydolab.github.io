// Content audit. A hard gate in CI: exits 1 when any error is found.
// Usage: node scripts/audit/index.mjs [--release] [--verbose]
//   --release  also fail on TO VERIFY markers, placeholder labs and stale dates
//   AUDIT_TODAY=YYYY-MM-DD pins "today" so runs are repeatable
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { parse as parseYaml } from 'yaml';
import {
  checkEmails, checkHeadings, checkJourneyData, checkJourneyLinks, checkLab, checkLabels, checkLabManifest, checkLogHeader, checkReadability, checkSampleLog, checkScenarios, checkStablePage,
  countPictures, countToVerify, findBadEmails, findBanned, findRetired, tryCheck,
  checkBannerGate,
} from './checks.mjs';
import { loadJourneyIndex } from '../../src/lib/journey-index.mjs';
import { loadScenarios } from '../../src/lib/scenarios.mjs';
import { sizeOfFile } from '../../src/lib/image-size.mjs';
import { MISSION_TEXT } from '../../src/data/mission.mjs';
import { checkGeneralContent, trackedFiles } from './general-content.mjs';
import { checkWithheld } from './withheld.mjs';
import { labSchema } from '../../src/lib/lab-schema.mjs';
import { loadLabels } from '../../src/lib/labels.mjs';
import { buildScreenshotManifest } from '../lib/manifest.mjs';
import { markdownToText, astroToText } from './readability.mjs';
import { COACH_TEXT } from '../../src/lib/prompt-coach.mjs';
import { BRIEFING_TEXT } from '../../src/lib/briefing.mjs';
import { WORTH_TEXT } from '../../src/lib/skill-worth.mjs';
import { STARTER_TEXT } from '../../src/lib/skill-starter.mjs';
import { SKILL_FACTS_TEXT } from '../../src/data/skills.mjs';
import { EXPLORER_TEXT } from '../../src/data/solution-explorer.mjs';
import { LENSES } from '../../src/data/lenses/index.mjs';
import { lensText } from '../../src/lib/lenses.mjs';
import { checkAllAnswers } from '../check-lens-answers.mjs';
import { checkJourneys, JOURNEYS_TEXT } from './journeys.mjs';

const TOOL_PAGES = ['src/pages/prompt-coach.astro', 'src/pages/briefing-builder.astro', 'src/pages/skill-worth.astro', 'src/pages/skill-starter.astro', 'src/components/skills/SkillsLabLink.astro', 'src/components/home/Tools.astro', 'src/pages/progress.astro', 'src/pages/colleague.astro', 'src/components/ChatOnly.astro', 'src/components/WhatsNew.astro', 'src/pages/try-one.astro', 'src/components/home/MondayTen.astro', 'src/components/lab/SkillsStory.astro', 'src/components/home/Hero.astro', 'src/pages/practice/match-a-point.astro', 'src/pages/practice/approver-chair.astro', 'src/pages/practice/spot-the-made-up-answer.astro', 'src/pages/desks/index.astro', 'src/pages/desks/[lens].astro', 'src/components/DeskPicker.astro',
  'src/pages/journeys/index.astro', 'src/pages/journeys/[id].astro', 'src/pages/journeys/pick.astro', 'src/pages/tools/index.astro',
  'src/components/journeys/JourneyCard.astro', 'src/components/journeys/JourneyBar.astro', 'src/components/journeys/HomeJourneys.astro',
  'src/components/journeys/SolutionCard.astro', 'src/components/home/HomeAccess.astro', 'src/components/lab/LabChips.astro',
  'src/components/explorer/Explorer.astro'];
import { PACK_DIR, CSV_NAME, emailsCsv, parseCsv, readEmails } from '../lib/pack.mjs';
import { checkFacilitatorKit } from './facilitators.mjs';
import { LENGTHS, PACK_COPIES, allGuides, kitFiles, kitText, loadLabs, manager15, pilot } from '../../src/lib/facilitators.mjs';

const args = new Set(process.argv.slice(2));
const release = args.has('--release');
const verbose = args.has('--verbose');
const today = process.env.AUDIT_TODAY ? new Date(process.env.AUDIT_TODAY) : new Date();
const here = new URL('.', import.meta.url);
const terms = JSON.parse(readFileSync(new URL('terms.json', here), 'utf8'));
const banned = JSON.parse(readFileSync(new URL('banned.json', here), 'utf8')).customerNames;

const rel = (p) => relative('.', p).split(sep).join('/');
const findings = [];
const add = (list) => findings.push(...list);
const TEXT_EXT = /\.(md|mdx|astro|ts|mjs|css|json|ya?ml|csv|eml|txt|svg)$/;

function walk(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((n) => {
    if (n === 'node_modules' || n === 'dist' || n === '.astro') return [];
    const full = join(dir, n);
    return statSync(full).isDirectory() ? walk(full) : [full];
  });
}

function frontMatter(text) {
  const m = /^---\r?\n([\s\S]*?)\r?\n---/.exec(text);
  return m ? parseYaml(m[1]) : null;
}

/* 1. Labs */
const labFiles = walk('src/content/labs').filter((f) => f.endsWith('.md'));
const labels = loadLabels();
const legacyVerified = new Set(JSON.parse(readFileSync(new URL('legacy-verified-labels.json', here), 'utf8')).ids);
add(checkLabManifest(labels, legacyVerified, terms));
// Path ids: src/data/journeys.ts when it exists, else the design hand-off (docs/design/journeys-draft.md).
const journeys = await loadJourneyIndex();
const scenarioFiles = loadScenarios();
add(checkScenarios(scenarioFiles));
const scenarios = new Map([...scenarioFiles].map(([id, s]) => [id, s.raw]));
const labData = labFiles.map((f) => {
  const raw = readFileSync(f, 'utf8');
  return { file: rel(f), raw, data: frontMatter(raw) };
});
const slugs = labFiles.map((f) => rel(f).replace(/^.*\//, '').replace(/\.md$/, ''));
const pictureRows = [];
const parsedLabs = [];
add(checkJourneyData(journeys));
for (const { file, raw, data } of labData) {
  if (!data) add([{ level: 'error', rule: 'front-matter', file, message: 'no front matter found' }]);
  else {
    const found = checkLab(data, file, {
      slugs, today, release, labels, journeys, scenarios,
      body: raw.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, ''),
      fileSize: (src) => (src.startsWith('/') && existsSync(join('public', src)) ? statSync(join('public', src)).size : null),
      exists: (src) => existsSync(join('public', src)),
      packExists: (name) => existsSync(join('pack', name)),
      imageSize: (src) => (src.startsWith('/') ? sizeOfFile(join('public', src), null) : null),
      readSidecar: (src) => { const path = join('public', src); if (!existsSync(path)) return null; try { return JSON.parse(readFileSync(path, 'utf8')); } catch { return { invalid: true }; } },
    });
    add(found);
    if (!found.some((x) => x.rule === 'front-matter' && x.level === 'error')) {
      const parsedLab = labSchema.parse(data);
      parsedLabs.push({ file, data: parsedLab });
      add(checkLabels(raw, parsedLab, file, labels, release));
      pictureRows.push({ slug: parsedLab.slug, sample: !!parsedLab.sample, ...countPictures(parsedLab) });
    }
  }
}
add(checkJourneyLinks(parsedLabs, journeys));
// Contract v2: the finish line comes first. The one exception is the credits banner on stage: autonomous pages.
add(checkBannerGate(readFileSync('src/pages/labs/[slug].astro', 'utf8')));
add(checkReadability(MISSION_TEXT, 'src/data/mission.mjs'));
if (!labFiles.length) add([{ level: 'error', rule: 'front-matter', file: 'src/content/labs', message: 'no labs found' }]);

/* 2. Shared pages: readability and headings */
const docFiles = walk('src/content/docs').filter((f) => /\.mdx?$/.test(f) && !f.endsWith('index.mdx'));
for (const f of docFiles) {
  const text = readFileSync(f, 'utf8');
  add(checkReadability(markdownToText(text), rel(f)));
  add(checkHeadings(text, rel(f)));
  add(checkStablePage(text, rel(f)));
}
// A broken lab must give a clear finding, not a stack trace. These steps read every lab again, so a
// lab the checks above already rejected can make them throw. Report it, and keep the findings above.
const tryStep = (rule, file, fn) => {
  const r = tryCheck(rule, file, fn);
  add(r.findings);
  return r.value;
};
const manifestPath = 'docs/screenshots.yml';
const manifestNow = tryStep('screenshot-manifest', manifestPath, () => buildScreenshotManifest());
if (manifestNow !== undefined && (!existsSync(manifestPath) || readFileSync(manifestPath, 'utf8').replace(/\r\n/g, '\n') !== manifestNow)) {
  add([{ level: 'error', rule: 'screenshot-manifest', file: manifestPath, message: 'out of date. Run "npm run manifest".' }]);
}
for (const f of ['how-to-use', 'who-is-this-for', 'safety', 'glossary', 'download-pack']) {
  if (!docFiles.some((d) => rel(d).includes(`/${f}.`))) add([{ level: 'error', rule: 'shared-pages', file: `src/content/docs/${f}`, message: 'required page is missing' }]);
}

/* 2b. Facilitator kit: readability, run-sheet maths, polls, fictional addresses */
const labsForKit = tryStep('facilitator-kit', 'src/data/facilitators', () => loadLabs());
if (labsForKit) tryStep('facilitator-kit', 'src/data/facilitators', () => add(checkFacilitatorKit({
  guides: allGuides(labsForKit), labs: labsForKit, manager15, pilot, lengths: LENGTHS,
  text: kitText(), files: kitFiles(labsForKit), packCopies: PACK_COPIES,
  packExists: (name) => existsSync(join(PACK_DIR, name)),
})));

/* 2b. Practice tools: the page words and the words the tools write */
for (const f of TOOL_PAGES) {
  if (!existsSync(f)) { add([{ level: 'error', rule: 'shared-pages', file: f, message: 'tool page is missing' }]); continue; }
  add(checkReadability(astroToText(readFileSync(f, 'utf8')), f));
}
add(checkReadability(COACH_TEXT, 'src/lib/prompt-coach.mjs'));
add(checkReadability(BRIEFING_TEXT, 'src/lib/briefing.mjs'));
add(checkReadability(WORTH_TEXT, 'src/lib/skill-worth.mjs'));
add(checkReadability(STARTER_TEXT, 'src/lib/skill-starter.mjs'));
add(checkReadability(SKILL_FACTS_TEXT, 'src/data/skills.mjs'));
add(checkReadability(EXPLORER_TEXT, 'src/data/solution-explorer.mjs'));

/* 2c. Desks (role lenses): shape, answers checked against their own email, plain words */
for (const p of checkAllAnswers(LENSES)) add([{ level: 'error', rule: 'lens', file: 'src/data/lenses', message: p }]);
for (const l of LENSES) if (l?.id && l.items && l.tryOne && l.worth) add(checkReadability(lensText(l), `src/data/lenses/${l.id}.mjs`));

/* 2d. Journeys: shape, honest coming-soon steps, real pages and labs, and plain words */
add(checkJourneys());
add(checkReadability(JOURNEYS_TEXT, 'src/data/journeys.ts'));

/* 3. Banned content, retired names, TO VERIFY report */
const scanTargets = [
  ...['src', 'pack', 'tests', '.github'].flatMap(walk),
  ...['README.md', 'CHANGELOG.md'].filter(existsSync),
].filter((f) => TEXT_EXT.test(f));
const toVerify = [];
for (const f of scanTargets) {
  const text = readFileSync(f, 'utf8');
  const file = rel(f);
  const bad = findBadEmails(text);
  if (bad.length) add([{ level: 'error', rule: 'banned-content', file, message: `address not on example.com or .invalid: ${[...new Set(bad)].join(', ')}` }]);
  const names = findBanned(text, banned);
  if (names.length) add([{ level: 'error', rule: 'banned-content', file, message: `banned name: ${names.join(', ')}` }]);
  if (!file.startsWith('tests/') && !file.startsWith('.github/')) add(findRetired(text, file, terms));
  const n = countToVerify(text);
  if (n) toVerify.push({ file, n });
}

/* 3b. General content: English only, no country or customer context, in every tracked file */
const tracked = trackedFiles();
if (!tracked) add([{ level: 'error', rule: 'general-content', file: '.', message: 'could not list tracked files with git' }]);
else add(checkGeneralContent(tracked));

/* 3c. Withheld research: benchmark screenshots never in the tree or in a download */
add(checkWithheld(tracked ?? []));

/* 4. Pack */
const emails = readEmails();
add(checkEmails(emails));
const csvPath = join(PACK_DIR, CSV_NAME);
if (!existsSync(csvPath) || readFileSync(csvPath, 'utf8') !== emailsCsv()) {
  add([{ level: 'error', rule: 'pack', file: rel(csvPath), message: `out of date. Run "npm run pack" to regenerate it from the .eml files.` }]);
}
add(checkLogHeader(parseCsv(readFileSync(join(PACK_DIR, 'triage-log.csv'), 'utf8')), 'pack/bright-bikes/triage-log.csv'));
if (parseCsv(readFileSync(join(PACK_DIR, 'triage-log.csv'), 'utf8')).length !== 1) {
  add([{ level: 'error', rule: 'pack', file: 'pack/bright-bikes/triage-log.csv', message: 'must be header-only' }]);
}
add(checkSampleLog(parseCsv(readFileSync(join(PACK_DIR, 'triage-log-sample-200.csv'), 'utf8')), 'pack/bright-bikes/triage-log-sample-200.csv'));
const packReadme = readFileSync(join(PACK_DIR, 'README.md'), 'utf8');
for (const f of walk(PACK_DIR)) {
  const r = relative(PACK_DIR, f).split(sep).join('/');
  if (r === 'README.md' || r.startsWith('emails/')) continue;
  if (!packReadme.includes(r)) add([{ level: 'error', rule: 'pack', file: 'pack/bright-bikes/README.md', message: `file table does not mention ${r}` }]);
}
if (!/emails\/01-quote\.eml/.test(packReadme)) add([{ level: 'error', rule: 'pack', file: 'pack/bright-bikes/README.md', message: 'file table must mention the emails' }]);

/* 5. TO VERIFY report */
const total = toVerify.reduce((s, t) => s + t.n, 0);
if (total) {
  const level = release ? 'error' : 'info';
  for (const t of toVerify) findings.push({ level, rule: 'to-verify', file: t.file, message: `${t.n} marker(s)` });
}

/* Report */
const order = { error: 0, warn: 1, info: 2 };
findings.sort((a, b) => order[a.level] - order[b.level] || a.rule.localeCompare(b.rule) || a.file.localeCompare(b.file));
const errors = findings.filter((x) => x.level === 'error');
const warns = findings.filter((x) => x.level === 'warn');
const infos = findings.filter((x) => x.level === 'info');
const tag = { error: 'ERROR', warn: 'WARN ', info: 'info ' };
for (const x of findings) {
  if (x.level === 'info' && !verbose && x.rule !== 'to-verify') continue;
  console.log(`${tag[x.level]} [${x.rule}] ${x.file}: ${x.message}`);
}
console.log('');
console.log('Step pictures (real / dimmed dark / light only / pack file card / drawing / example card / placeholder / missing):');
for (const r of pictureRows) {
  console.log(`  ${r.slug}: ${r.real} / ${r.dimmed} / ${r.lightOnly} / ${r.file} / ${r.drawing} / ${r.example} / ${r.placeholder} / ${r.missing}  (needs a real capture: ${r.needs} step(s), ${r.slots} picture(s))`);
}
const sum = (rows, k) => rows.reduce((s, r) => s + r[k], 0);
const learnerRows = pictureRows.filter((r) => !r.sample);
console.log(
  `Steps that still need a real capture: ${sum(learnerRows, 'needs')} in the learner labs (${sum(learnerRows, 'slots')} picture files), plus ${sum(pictureRows, 'needs') - sum(learnerRows, 'needs')} in the sample template${release ? ' (release mode: counted as errors)' : ' (report only)'}.`,
);
console.log(`Labs: ${labFiles.length}. Shared pages: ${docFiles.length}. Pack emails: ${emails.length}.`);
console.log(`Path ids from ${journeys.source ?? 'nowhere (no journeys file found)'}: ${[...journeys.journeys.keys()].join(', ') || 'none'}. Scenario cards: ${scenarioFiles.size}.`);
console.log(`TO VERIFY markers: ${total} in ${toVerify.length} file(s)${release ? ' (release mode: counted as errors)' : ' (report only)'}.`);
console.log(`Audit ${errors.length ? 'FAILED' : 'passed'}: ${errors.length} error(s), ${warns.length} warning(s), ${infos.length} note(s).`);
process.exit(errors.length ? 1 : 0);
