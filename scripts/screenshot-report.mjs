// Writes docs/findings/screenshot-gap-report.md and docs/findings/real-capture-checklist.md
// from the lab front matter, using the one shared definition in scripts/lib/captures.mjs.
// Usage: node scripts/screenshot-report.mjs          (write both files)
//        node scripts/screenshot-report.mjs --check  (fail if either file is out of date)
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { parse } from 'yaml';
import { CATEGORIES, CATEGORY_NAMES, SLOTS, countPictures, listCaptures } from './lib/captures.mjs';

export const GAP_FILE = 'docs/findings/screenshot-gap-report.md';
export const CHECKLIST_FILE = 'docs/findings/real-capture-checklist.md';

const TOKEN = /\{\{ui:([a-z0-9-]+)\}\}/g;
const LAB_NAMES = {
  'level-50-see-it': 'Level 50',
  'level-100-ask-and-delegate': 'Level 100',
  'level-100-catch-up-and-follow-up': 'Level 100 bonus (catch-up)',
  'level-100-learn-create-use-skills': 'Level 100 bonus (skills)',
  'level-200-build-a-helper': 'Level 200',
  'level-300-measure-and-scale': 'Level 300',
  'sample-placeholder': 'Sample template',
};
const ORDER = Object.keys(LAB_NAMES);
const labName = (slug) => LAB_NAMES[slug] ?? slug;
const bySlug = (a, b) => ORDER.indexOf(a) - ORDER.indexOf(b);

function loadLabels() {
  const list = parse(readFileSync('src/data/ui-labels.yml', 'utf8')).labels ?? [];
  return new Map(list.map((l) => [l.id, l]));
}

const ids = (text) => [...String(text ?? '').matchAll(TOKEN)].map((m) => m[1]);
const plain = (text, labels) => String(text ?? '').replace(TOKEN, (_, id) => labels.get(id)?.text ?? id).replace(/\s+/g, ' ').trim();
const cell = (text) => String(text).replace(/\|/g, '&#124;');

function whatToCapture(s, labels) {
  if (s.see) return `The real ${plain(s.see.screen, labels)} screen. ${plain(s.see.says, labels)}`;
  const alt = plain(s.screenshot?.alt, labels)
    .replace(/^Placeholder picture\.\s*The real picture will show\s*/i, '')
    .replace(/^Example card, not a screenshot\.\s*/i, 'The real answer. ')
    .replace(/^Example from a test run[^.]*\.\s*/i, '');
  const text = alt.charAt(0).toUpperCase() + alt.slice(1);
  if (s.category === 'dimmed' || s.category === 'lightOnly') return `Dark mode only. The light picture is real. ${text}`;
  return text;
}

/** Signed in by default. Local only when the screen is clearly a pack file, the log or a stopwatch on your computer. */
const LOCAL = /\b(file|triage log|answer key|practice summary|stopwatch)\b/i;
const REMOTE = /\b(prompt|answer\b(?! key)|draft|chat|copilot|studio|app|run|panel|tab|workflow|agent|message box|dashboard|power bi|excel|outlook|teams|connection|action)\b/i;
function needsSignIn(s, labels) {
  if (s.see?.kind === 'drawing') return true;
  const what = whatToCapture(s, labels);
  return !(LOCAL.test(what) && !REMOTE.test(what));
}

function redactions(s, labels) {
  const text = plain([s.instruction, s.screenshot?.alt, s.see?.says, s.see?.screen].join(' '), labels).toLowerCase();
  const out = ['your name, picture and email address', 'the organisation or tenant name', 'the address bar, bookmarks and other tabs'];
  if (/copilot chat|chat|cowork|copilot/.test(text)) out.push('the list of past chats in the side panel');
  if (/outlook|inbox|email|mail/.test(text)) out.push('every email that is not from the Bright Bikes pack');
  if (/teams/.test(text)) out.push('other chats, teams and people');
  if (/studio|workflow|agent|flow/.test(text)) out.push('the environment name and ID, and other agents or flows');
  if (/excel|power bi|dashboard|file|onedrive|sharepoint/.test(text)) out.push('file paths and other files in the list');
  return out;
}

function labelList(s, labels) {
  const used = [...new Set(ids([s.instruction, s.help ?? '', s.see?.screen ?? '', ...(s.see?.labels ?? []), s.screenshot?.alt ?? ''].join(' ')))];
  if (!used.length) return 'None quoted in this step.';
  return used
    .map((id) => {
      const l = labels.get(id);
      if (!l) return `\`${id}\` (not in ui-labels.yml)`;
      return l.verified ? `"${l.text}" (verified ${String(l.verified_on).slice(0, 10)})` : `\`${id}\`: TO VERIFY`;
    })
    .join('; ');
}

function rowsBySlug(caps) {
  const out = new Map();
  for (const c of caps) {
    if (!out.has(c.lab)) out.set(c.lab, []);
    out.get(c.lab).push(c);
  }
  return [...out.entries()].sort(([a], [b]) => bySlug(a, b));
}

function countRows(caps) {
  return rowsBySlug(caps).map(([slug, steps]) => ({ slug, sample: steps[0].sample, ...countPictures({ exercises: groupSteps(steps) }) }));
}

function groupSteps(steps) {
  const ex = new Map();
  for (const s of steps) {
    if (!ex.has(s.exercise)) ex.set(s.exercise, []);
    ex.get(s.exercise).push({ see: s.see, screenshot: s.screenshot });
  }
  return [...ex.values()].map((st) => ({ steps: st }));
}

export function buildGapReport(caps = listCaptures()) {
  const rows = countRows(caps);
  const learner = rows.filter((r) => !r.sample);
  const sum = (rs, k) => rs.reduce((n, r) => n + r[k], 0);
  const head = `| Lab | Steps | ${CATEGORIES.map((k) => CATEGORY_NAMES[k]).join(' | ')} | Needs a real capture | Picture files to capture |`;
  const line = `|---|---|${CATEGORIES.map(() => '---').join('|')}|---|---|`;
  const fmt = (r, name) => `| ${name} | ${r.steps} | ${CATEGORIES.map((k) => r[k]).join(' | ')} | ${r.needs} | ${r.slots} |`;
  const total = (rs) => Object.fromEntries(['steps', 'needs', 'slots', ...CATEGORIES].map((k) => [k, sum(rs, k)]));
  const toCapture = caps.filter((c) => c.needs && !c.sample).length;
  const labels = loadLabels();
  const signIn = caps.filter((c) => c.needs && !c.sample && needsSignIn(c, labels)).length;

  return `# Screenshot gap report

This is the one authoritative count of step pictures.
It is generated by \`node scripts/screenshot-report.mjs\`. Do not edit it by hand.
The audit, the release gate and this report all use \`scripts/lib/captures.mjs\`.
So the three numbers always match.

## What each category means

| Category | Meaning | Needs a real capture | Picture files to capture |
|---|---|---|---|
| Real | A real capture in light and in dark mode. | No | ${SLOTS.real} |
| Dimmed dark | A real light capture. The dark picture is the light one, dimmed. | Yes | ${SLOTS.dimmed} (dark) |
| Light only | A real light capture. The page says there is no dark picture yet. | Yes | ${SLOTS.lightOnly} (dark) |
| Pack file card | The step uses a pack file. The card shows the real file lines. | No | ${SLOTS.file} |
| Drawing | A drawing made only from verified labels. It is stamped "Drawing, not a real screenshot". | Yes | ${SLOTS.drawing} |
| Example card | A drawn finish-line card. It says "Example card. This is not a real product screen." | Yes | ${SLOTS.example} |
| Placeholder | A grey box, or a real light picture from a different test with a grey dark box. | Yes | ${SLOTS.placeholder} |
| Missing | No picture at all. The audit fails on this. | Yes | ${SLOTS.missing} |

A **step** is one numbered instruction in a lab.
A **picture file** is one light or one dark file.
A step needs a real capture when it is not Real and not a Pack file card.

## Count per lab

${head}
${line}
${learner.map((r) => fmt(r, labName(r.slug))).join('\n')}
${fmt(total(learner), '**Learner labs**')}
${rows.filter((r) => r.sample).map((r) => fmt(r, labName(r.slug))).join('\n')}
${fmt(total(rows), '**Everything built**')}

## The headline numbers

- **${sum(learner, 'needs')} learner lab steps** still need a real capture.
- That is **${sum(learner, 'slots')} picture files** in light or dark.
- **${signIn} of the ${toCapture} steps** need your own signed-in browser.
  The rest show a pack file and need no sign-in.
- The sample template adds ${sum(rows.filter((r) => r.sample), 'needs')} more steps.
  It only tests the lab template. It is a placeholder on purpose.
- The release gate counts all ${sum(rows, 'needs')} steps, because the sample template is built too.

The list of what to capture is in [real-capture-checklist.md](real-capture-checklist.md).

## Why earlier reports said 25 and 74

Both counts were right. They counted different things, before the catch-up lab existed.

- **25** was the QA builder's "still to capture" number.
  It counted only drawings and placeholders: Level 50 had 1, Level 100 had 9, Level 300 had 7, and the sample template had 8.
  It left out dimmed and light-only steps, because their light picture was real.
- **74** was the tester's count of capture slots.
  It counted every step that was not real in both light and dark: 66 in the four labs, plus the 8 sample steps.
  That is the stricter rule the release gate used.

The release gate rule wins. A step is done only when light and dark are both real.
The catch-up lab then added ${sum(rows.filter((r) => r.slug === 'level-100-catch-up-and-follow-up'), 'needs')} steps that need a capture.
The Level 100 count also went up by one: step 6.5 points to Check your log.
The skills bonus lab then added ${sum(rows.filter((r) => r.slug === 'level-100-learn-create-use-skills'), 'needs')} steps that need a capture.

## Notes

- Four catch-up steps reuse a real Phase 0 light picture from a different, shorter test.
  Their dark picture is a grey box, so they count as Placeholder.
- Two skills-lab steps do the same: the Copilot Chat paste and the Cowork switch.
  The Cowork skill screens are drawings from verified labels until someone captures them.
- Level 300 steps 7.1 and 7.4 have no verified label to draw from.
  They stay as placeholders, not invented drawings.
- Level 200 and Level 300 dark pictures are dimmed light pictures.
  A real dark capture needs the tenant too.
- The four practice tools add nothing to this count.
  They are the Prompt Coach, Daily Briefing Builder, Skill Worth Calculator and Skill Starter.
  They have no lab steps and show no product screens, so there is nothing to capture.

## Release gate

\`npm run release:gate\` fails while any step needs a real capture.
This is on purpose. It stops release until real screenshots replace them.
`;
}

export function buildChecklist(caps = listCaptures()) {
  const labels = loadLabels();
  const todo = caps.filter((c) => c.needs && !c.sample);
  const signIn = todo.filter((c) => needsSignIn(c, labels));
  const local = todo.filter((c) => !needsSignIn(c, labels));
  const table = (list) => {
    const out = [];
    for (const [slug, steps] of rowsBySlug(list)) {
      out.push(`### ${labName(slug)}`, '', '| Step | Now | Files | What to capture | Exact labels on screen | Hide before you save |', '|---|---|---|---|---|---|');
      for (const s of steps) {
        const files = s.slots === 1 ? 'dark' : 'light and dark';
        out.push(`| ${s.exercise}.${s.step} | ${CATEGORY_NAMES[s.category]} | ${files} | ${cell(whatToCapture(s, labels))} | ${cell(labelList(s, labels))} | ${cell(redactions(s, labels).join('; '))} |`);
      }
      out.push('');
    }
    return out.join('\n');
  };
  return `# Real capture checklist

These lab steps still need a real screenshot.
It is generated by \`node scripts/screenshot-report.mjs\`. Do not edit it by hand.
The counts match [screenshot-gap-report.md](screenshot-gap-report.md).

## Before you start

- Use a test account with only the Bright Bikes pack in it.
- Use the fictional pack data only. Never show a real email, person or file.
- Capture light mode and dark mode at the same window size.
- Quote only the labels listed here. If the screen shows a different word, stop.
  Mark it TO VERIFY in \`src/data/ui-labels.yml\`. Do not guess.
- Hide everything in the last column before you save the picture.
- Save to the path in the lab front matter. Set \`captured\` to the capture date.
  Then remove \`placeholder\` or set \`dark_status: real\`.
- Do not send anything. Drafts only.

## Needs your signed-in browser (${signIn.length} steps, ${signIn.reduce((n, s) => n + s.slots, 0)} picture files)

${table(signIn)}
## No sign-in needed (${local.length} steps, ${local.reduce((n, s) => n + s.slots, 0)} picture files)

These show a pack file open on your computer.
They can be captured without signing in.

${table(local)}`;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const files = [
    [GAP_FILE, buildGapReport()],
    [CHECKLIST_FILE, buildChecklist()],
  ];
  if (process.argv.includes('--check')) {
    const stale = files.filter(([f, body]) => {
      try {
        return readFileSync(f, 'utf8').replace(/\r\n/g, '\n') !== body;
      } catch {
        return true;
      }
    });
    for (const [f] of stale) console.log(`OUT OF DATE ${f}. Run: node scripts/screenshot-report.mjs`);
    process.exit(stale.length ? 1 : 0);
  }
  for (const [f, body] of files) writeFileSync(f, body);
  console.log(`Wrote ${files.map(([f]) => f).join(' and ')}.`);
}
