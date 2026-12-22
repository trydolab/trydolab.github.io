// Facilitator kit: one source of truth for pages, slides, downloads and the audit.
// Lab facts are read from the lab front matter. Facilitator words live in src/data/facilitators/.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { parse as parseYaml } from 'yaml';
import { expand, loadLabels } from './labels.mjs';
import { common, guides, LENGTHS } from '../data/facilitators/guides.mjs';
import { manager15 } from '../data/facilitators/manager15.mjs';
import { pilot } from '../data/facilitators/pilot.mjs';

export { common, guides, LENGTHS, manager15, pilot };

export const LABS_DIR = 'src/content/labs';
export const KIT_VERSION = 'v1';
export const KIT_ZIP = `facilitator-kit-${KIT_VERSION}.zip`;
export const DL = 'downloads/facilitators';

/* ---------- labs ---------- */

function deepExpand(v, labels) {
  if (typeof v === 'string') return expand(v, labels);
  if (Array.isArray(v)) return v.map((x) => deepExpand(x, labels));
  if (v && typeof v === 'object' && !(v instanceof Date)) return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, deepExpand(x, labels)]));
  return v;
}

/** Read every real lab (not the sample) with UI labels already expanded. */
export function loadLabs(dir = LABS_DIR) {
  if (!existsSync(dir)) return [];
  const labels = loadLabels();
  return readdirSync(dir)
    .filter((f) => f.endsWith('.md'))
    .map((f) => {
      const m = /^---\r?\n([\s\S]*?)\r?\n---/.exec(readFileSync(join(dir, f), 'utf8'));
      return m ? deepExpand(parseYaml(m[1]), labels) : null;
    })
    .filter((d) => d && !d.sample)
    .sort((a, b) => a.level - b.level);
}

/** A guide joined with the facts from its lab. */
export function fullGuide(guide, labs = loadLabs()) {
  const lab = labs.find((l) => l.slug === guide.slug);
  if (!lab) throw new Error(`Facilitator guide for Level ${guide.level} points at a missing lab: ${guide.slug}`);
  const stuck = [
    ...lab.exercises.flatMap((e) => e.stuck.map((s) => ({ ...s, where: e.verb }))),
    ...guide.stuckExtra.map((s) => ({ ...s, where: 'Facilitator tip' })),
  ];
  const answers = [
    ...lab.exercises.map((e) => ({ where: `${e.verb}: knowledge check`, q: e.check.question, a: e.check.correct.answer, why: e.check.correct.why })),
    ...lab.quiz.questions.map((q, i) => ({
      where: `Quiz question ${i + 1}`,
      q: q.question,
      a: q.options.filter((o) => o.correct).map((o) => o.text).join(' AND '),
      why: q.options.find((o) => o.correct)?.why ?? '',
    })),
  ];
  return {
    ...guide,
    id: guide.id ?? `level-${guide.level}`,
    lab,
    title: guide.title ?? `Level ${guide.level}: ${lab.title}`,
    stuck,
    answers,
    cleanup: [...(lab.finish.cleanup ?? []), 'Collect the exit polls. Do not write names on them.', 'Delete any practice files left on shared room laptops.'],
  };
}

export function allGuides(labs = loadLabs()) {
  return guides.map((g) => fullGuide(g, labs));
}

/* ---------- run sheets ---------- */

/** Blocks for one session length, with a start minute for each. Cut blocks are listed apart. */
export function runSheet(guide, len) {
  let t = 0;
  const blocks = [];
  const cut = [];
  for (const b of guide.runSheet) {
    const m = b.minutes[len];
    if (m > 0) {
      blocks.push({ ...b, start: t, length: m });
      t += m;
    } else cut.push(b);
  }
  return { len, total: t, blocks, cut };
}

/** What learners leave with at this length. Changed is true when the length cuts a core exercise. */
export function finishLine(guide, len) {
  const missed = runSheet(guide, len).cut.filter((b) => b.exercise && b.exercise !== 'Stretch').map((b) => b.exercise);
  if (!guide.finish?.full) throw new Error(`Facilitator guide for Level ${guide.level} has no finish line`);
  if (!missed.length) return { len, changed: false, missed, text: guide.finish.full };
  const text = guide.finish[len];
  if (!text) throw new Error(`Facilitator guide for Level ${guide.level} cuts ${missed.join(', ')} at ${len} minutes but has no finish line for it`);
  return { len, changed: true, missed, text, full: guide.finish.full };
}

const andList = (xs) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`);

/** One plain warning for a length that cuts a core exercise. Empty when nothing core is cut. */
export function finishWarning(guide, len) {
  const f = finishLine(guide, len);
  return f.changed ? `Heads up: ${len} minutes changes the finish line. Learners do not do ${andList(f.missed)} themselves.` : '';
}

export const clock = (min) => `${String(Math.floor(min / 60)).padStart(1, '0')}:${String(min % 60).padStart(2, '0')}`;

/* ---------- small text helpers ---------- */

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ESC[c]);

/** Very small inline Markdown: `code`, **bold**, [text](url). Everything else is escaped. */
export function inline(s) {
  return esc(s)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, '<a href="$2">$1</a>');
}

const bullets = (list) => list.map((x) => `- ${x}`).join('\n');
const boxes = (list) => list.map((x) => `- [ ] ${x}`).join('\n');
const cell = (s) => String(s ?? '').replace(/\|/g, '/').replace(/\n/g, ' ');

/* ---------- Markdown downloads ---------- */

export function runSheetMarkdown(g, len) {
  const rs = runSheet(g, len);
  const rows = rs.blocks.map((b) => `| ${clock(b.start)} | ${b.length} | ${cell(b.title)} | ${cell(b.do)} | ${cell(b.say)} |`);
  const cut = rs.cut.length ? `\n## Cut from this session\n\n${rs.cut.map((b) => `- ${b.title}. ${b.cut ?? ''}`).join('\n')}\n` : '';
  const fin = finishLine(g, len);
  const warn = fin.changed ? `\n**${finishWarning(g, len)}** The full lab finish line is: ${fin.full}\n` : '';
  return `# ${g.title}: ${len}-minute run sheet

**Finish line at ${len} minutes:** ${fin.text}
${warn}
Start each block at the time in the first column. Times are hours and minutes from the start.

| Start | Minutes | Block | Do | Say |
| --- | --- | --- | --- | --- |
${rows.join('\n')}
${cut}`;
}

export function exitPollMarkdown(g) {
  const qs = g.poll
    .map((p, i) => `## ${i + 1}. ${p.q}\n\n${p.a.length ? p.a.map((a) => `- [ ] ${a}`).join('\n') : '______________________________________________\n\n______________________________________________'}`)
    .join('\n\n');
  return `# ${g.title}: exit poll

Five quick questions. No names, please. Thank you.

${qs}
`;
}

export function guideMarkdown(g) {
  const lab = g.lab;
  const sheets = LENGTHS.map((len) => runSheetMarkdown(g, len).replace(/^# .*\n/, `## Run sheet: ${len} minutes\n`).replace(/^## Cut/m, '### Cut')).join('\n');
  return `# ${g.title}: facilitator guide

## Goal

${g.goal}

## Who it is for

${g.who} ${g.groupSize}

The full lab takes about ${lab.duration} minutes on your own.

## Before the day

${boxes([...common.prep, ...g.prep])}

## Floor and ceiling

**Floor (everyone):** ${lab.setup.floor.summary}

${bullets(lab.setup.floor.needs)}

${lab.setup.ceiling ? `**Ceiling (optional):** ${lab.setup.ceiling.summary}\n\n${bullets(lab.setup.ceiling.needs)}\n\nCeiling prep, only if you use it:\n\n${boxes(g.ceilingPrep)}\n` : ''}
## Credits and licences

- Floor: ${lab.credits_estimate.floor}
${lab.credits_estimate.ceiling ? `- Ceiling: ${lab.credits_estimate.ceiling}\n` : ''}
${bullets(lab.setup.own_account)}

## No Copilot licence?

${bullets(common.noLicence)}

## Safety rules to read out

${bullets(common.safety)}

${sheets}
## Where people get stuck

| Where | Problem | Fix |
| --- | --- | --- |
${g.stuck.map((s) => `| ${cell(s.where)} | ${cell(s.problem)} | ${cell(s.fix)} |`).join('\n')}

## Answer keys

${g.answers.map((a) => `- **${a.where}.** ${a.q} Answer: ${a.a}`).join('\n')}

${g.answerKeys.length ? `Pack answer files: ${g.answerKeys.join(', ')}.` : 'No pack answer files. The answers are on the lab page.'}

## Clean-up

${boxes(g.cleanup)}

## Exit poll

${g.poll.map((p, i) => `${i + 1}. ${p.q}`).join('\n')}
`;
}

export function manager15Markdown() {
  const m = manager15;
  return `# ${m.title}: a 15-minute team session

## Goal

${m.goal}

## Who it is for

${m.who}

## You need

${bullets(m.needs)}

## Why it matters

${bullets(m.evidence.points)}

Source: [${m.evidence.source}](${m.evidence.url})

### Read this with care

${bullets(m.evidence.caveats)}

## The 15 minutes

| Start | Minutes | Block | Do | Say |
| --- | --- | --- | --- | --- |
${m.agenda.map((a) => `| ${clock(a.start)} | ${a.minutes} | ${cell(a.title)} | ${cell(a.do)} | ${cell(a.say)} |`).join('\n')}

### Try it together

${bullets(m.practice)}

You do not need to sort all ten emails.
`;
}

export function challengeMarkdown() {
  const c = manager15.challenge;
  return `# ${c.title}

${c.intro}

| Day | Your try | Done |
| --- | --- | --- |
${c.days.map((d) => `| ${d.day} | ${cell(d.task)} | [ ] |`).join('\n')}

## Share next week

${bullets(c.share)}

${c.noLicence}
`;
}

export function charterMarkdown() {
  const c = manager15.charter;
  return `# ${c.title}

${c.intro}

${c.rules.map((r, i) => `${i + 1}. ${r}`).join('\n')}

${c.signoff}
`;
}

export function invitationMarkdown() {
  const i = pilot.invitation;
  return `# Tester invitation

${i.guidance}

To: ${i.to}
Subject: ${i.subject}

${i.body.join('\n\n')}
`;
}

export function consentMarkdown() {
  const c = pilot.consent;
  return `# Pilot consent: ${c.title.toLowerCase()}

Read this out loud with the tester.

${bullets(c.lines)}

**${c.ask}**

${c.declined}

- [ ] Yes
- [ ] No

Tester number: ______
`;
}

export function testerScriptMarkdown() {
  return `# Pilot tester script

**${pilot.kind}**

${pilot.notBusiness.join(' ')}

${pilot.goal}

## How we run it

${bullets(pilot.plan)}

## What to say

| Step | Minutes | Say |
| --- | --- | --- |
${pilot.script.map((s) => `| ${cell(s.title)} | ${s.minutes || 'The lab time'} | ${cell(s.say)} |`).join('\n')}
`;
}

export function observationMarkdown() {
  return `# Pilot observation sheet

Tester number: ______   Level: ______   Path: floor / ceiling   Date: ______

## Watch for

${boxes(pilot.observe)}

## Notes

| Minute | Where | What happened | How long stuck |
| --- | --- | --- | --- |
${Array.from({ length: 8 }, () => '|  |  |  |  |').join('\n')}

## Scores

| Measure | Result |
| --- | --- |
${pilot.measures.map((m) => `| ${m.name} |  |`).join('\n')}
`;
}

export function measuresMarkdown() {
  return `# Pilot measures

**${pilot.kind}**

${pilot.notBusiness.join(' ')}

| Measure | How to measure | Target |
| --- | --- | --- |
${pilot.measures.map((m) => `| ${m.name} | ${cell(m.how)} | ${cell(m.target)} |`).join('\n')}

## Rules

${bullets(pilot.rules)}
`;
}

/** Matches the format of docs/findings/*.md so results can be dropped straight in. */
export function resultsTemplateMarkdown() {
  return `# Pilot results: Level ___

Date: YYYY-MM-DD

**${pilot.kind}**

${pilot.notBusiness.join(' ')}

## How we read

Five testers tried the floor path. Each one thought out loud. The watcher stayed quiet. We used the practice pack only.

| Measure | Tester 1 | Tester 2 | Tester 3 | Tester 4 | Tester 5 |
| --- | --- | --- | --- | --- | --- |
${pilot.measures.map((m) => `| ${m.name} |  |  |  |  |  |`).join('\n')}

## What we found and fixed

| # | Lab and place | What confused us | Fix |
| --- | --- | --- | --- |
| 1 |  |  |  |
| 2 |  |  |  |
| 3 |  |  |  |

## What we did not test

- 
`;
}

/* ---------- slide decks ---------- */

const list = (items) => `<ul>${items.map((x) => `<li>${inline(x)}</li>`).join('')}</ul>`;
const p = (s) => `<p>${inline(s)}</p>`;

function blockSlide(g, b) {
  const ex = b.exercise ? g.lab.exercises.find((e) => e.verb === b.exercise) : null;
  const mins = LENGTHS.map((l) => `${l} min: ${b.minutes[l] ? `${b.minutes[l]} minutes` : 'cut'}`).join('. ');
  let body;
  if (b.id === 'safety') body = list(common.safety);
  else if (b.id === 'welcome') body = p(g.lab.promise) + list(common.safety.slice(0, 2));
  else if (b.id === 'wrap') body = p('Before you go:') + list(g.lab.finish.cleanup ?? []);
  else if (ex) body = p(ex.outcome) + `<p class="slide-meta">Tool: ${esc(ex.tool)}. About ${ex.minutes} minutes in the lab.</p>`;
  else body = p(b.say);
  const tips = ex ? ex.stuck.slice(0, 3).map((s) => `${s.problem} ${s.fix}`) : [];
  const notes = [`Say: ${b.say}`, `Do: ${b.do}`, `Time: ${mins}.`, ...(b.cut ? [`If cut: ${b.cut}`] : []), ...tips.map((t) => `If stuck: ${t}`)];
  return { title: b.title, body, notes };
}

export function guideDeck(g) {
  const slides = [
    { title: g.title, kind: 'cover', body: p(g.goal) + `<p class="slide-meta">Bright Bikes practice lab. Fictional data only.</p>`, notes: [`Say: ${g.runSheet[0].say}`, `Who: ${g.who}`] },
    ...g.runSheet.map((b) => blockSlide(g, b)),
    { title: 'No Copilot? You can still take part', body: list(common.noLicence.slice(0, 2)), notes: common.noLicence.slice(2) },
    { title: 'Exit poll', body: `<ol>${g.poll.map((q) => `<li>${inline(q.q)}</li>`).join('')}</ol>`, notes: ['Hand out the printed poll. No names. Collect them face down.'] },
    { title: 'Thank you', kind: 'cover', body: p('Keep the pack. Try one small thing this week.'), notes: ['Read the clean-up list once more. Stay a few minutes for questions.'] },
  ];
  return { id: g.id, title: `${g.title}: slides`, short: g.title, guide: `facilitators/${g.id}/`, slides };
}

export function manager15Deck() {
  const m = manager15;
  const [why, first, together, charter, challenge] = m.agenda;
  const slides = [
    { title: 'Manager 15: safe to try', kind: 'cover', body: p(m.goal), notes: [`Who: ${m.who}`] },
    { title: why.title, body: list(m.evidence.points.slice(1, 4)) + `<p class="slide-caveat" data-slide-caveat>${inline(m.slideCaveat)}</p><p class="slide-meta">Source: Microsoft WorkLab, Work Trend Index, May 2026.</p>`, notes: [`Say: ${why.say}`, `Do: ${why.do}`, ...m.evidence.caveats] },
    { title: first.title, body: p('One thing I tried with AI this week.') + p('One thing it got wrong.'), notes: [`Say: ${first.say}`, `Do: ${first.do}`, 'Show how you checked the answer.'] },
    { title: together.title, body: list(['Open the Inbox simulator. No account needed.', 'Sort emails 1, 4 and 7.', 'Check email 7 in Spot the trap.']), notes: [`Say: ${together.say}`, `Do: ${together.do}`, ...m.practice] },
    { title: charter.title, body: `<ol>${m.charter.rules.map((r) => `<li>${inline(r)}</li>`).join('')}</ol>`, notes: [`Say: ${charter.say}`, `Do: ${charter.do}`] },
    { title: challenge.title, body: `<ol>${m.challenge.days.map((d) => `<li>${inline(d.task)}</li>`).join('')}</ol>`, notes: [`Say: ${challenge.say}`, `Do: ${challenge.do}`, m.challenge.noLicence] },
  ];
  return { id: 'manager-15', title: 'Manager 15: slides', short: 'Manager 15', guide: 'facilitators/manager-15/', slides };
}

export function allDecks(labs = loadLabs()) {
  return [...allGuides(labs).map(guideDeck), manager15Deck()];
}

/** Deck markup. Shared by the site page and the standalone download. Works without JavaScript. */
export function renderDeck(deck) {
  const n = deck.slides.length;
  const slides = deck.slides
    .map(
      (s, i) => `<li class="slide${s.kind === 'cover' ? ' slide-cover' : ''}" id="slide-${i + 1}" aria-roledescription="slide" aria-label="Slide ${i + 1} of ${n}">
<section class="slide-face"><p class="slide-num" aria-hidden="true">${i + 1} / ${n}</p><h2>${esc(s.title)}</h2>${s.body}</section>
<aside class="slide-notes" aria-label="Speaker notes for slide ${i + 1}"><h3>Speaker notes</h3>${list(s.notes)}</aside>
</li>`,
    )
    .join('\n');
  return `<div class="deck-bar" data-deck-bar hidden>
<button type="button" class="deck-btn" data-deck-prev>Previous</button>
<p class="deck-status" role="status" aria-live="polite" data-deck-status>Slide 1 of ${n}</p>
<button type="button" class="deck-btn" data-deck-next>Next</button>
<button type="button" class="deck-btn deck-btn-quiet" data-deck-notes aria-pressed="false">Show notes</button>
<button type="button" class="deck-btn deck-btn-quiet" data-deck-all aria-pressed="false">Show all slides</button>
<button type="button" class="deck-btn deck-btn-quiet" data-deck-theme>Light or dark</button>
<button type="button" class="deck-btn deck-btn-quiet" data-deck-print>Print</button>
</div>
<p class="deck-keys" data-deck-keys hidden>Keys: arrows or Page Up and Page Down to move. Home and End jump. N shows notes.</p>
<ol class="deck-slides" data-deck-slides>
${slides}
</ol>`;
}

/** Plain browser script for decks. Used inline on the site and in the downloaded HTML. */
export const DECK_SCRIPT = `(() => {
  const root = document.documentElement;
  const slides = [...document.querySelectorAll('.slide')];
  const bar = document.querySelector('[data-deck-bar]');
  if (!slides.length || !bar) return;
  const status = bar.querySelector('[data-deck-status]');
  const notesBtn = bar.querySelector('[data-deck-notes]');
  const allBtn = bar.querySelector('[data-deck-all]');
  const total = slides.length;
  let i = Math.max(0, Math.min(total - 1, (parseInt((location.hash.match(/slide-(\\d+)/) || [])[1], 10) || 1) - 1));
  root.classList.add('deck-js');
  bar.hidden = false;
  const keys = document.querySelector('[data-deck-keys]');
  if (keys) keys.hidden = false;
  function show(n, focus) {
    i = Math.max(0, Math.min(total - 1, n));
    slides.forEach((s, k) => { s.hidden = !root.classList.contains('deck-all') && k !== i; s.classList.toggle('is-current', k === i); });
    status.textContent = 'Slide ' + (i + 1) + ' of ' + total + ': ' + slides[i].querySelector('h2').textContent;
    if (history.replaceState) history.replaceState(null, '', '#slide-' + (i + 1));
    if (focus) slides[i].querySelector('h2').focus();
  }
  slides.forEach((s) => s.querySelector('h2').setAttribute('tabindex', '-1'));
  document.querySelector('.deck-skip')?.addEventListener('click', (e) => {
    e.preventDefault();
    show(0, true);
  });
  function toggle(cls, btn, on, off) {
    const v = root.classList.toggle(cls);
    btn.setAttribute('aria-pressed', String(v));
    btn.textContent = v ? on : off;
    show(i);
  }
  bar.querySelector('[data-deck-prev]').addEventListener('click', () => show(i - 1));
  bar.querySelector('[data-deck-next]').addEventListener('click', () => show(i + 1));
  notesBtn.addEventListener('click', () => toggle('deck-notes', notesBtn, 'Hide notes', 'Show notes'));
  allBtn.addEventListener('click', () => toggle('deck-all', allBtn, 'Show one slide', 'Show all slides'));
  bar.querySelector('[data-deck-print]').addEventListener('click', () => window.print());
  bar.querySelector('[data-deck-theme]').addEventListener('click', () => {
    const next = root.dataset.theme === 'light' ? 'dark' : 'light';
    root.dataset.theme = next;
    try { localStorage.setItem('starlight-theme', next); } catch (e) {}
  });
  document.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target;
    if (t && (t.closest('input, textarea, select') || (t.closest('button, a') && (e.key === ' ' || e.key === 'Enter')))) return;
    const map = { ArrowRight: 1, ArrowDown: 1, PageDown: 1, ' ': 1, ArrowLeft: -1, ArrowUp: -1, PageUp: -1 };
    if (e.key in map) { e.preventDefault(); show(i + map[e.key], true); }
    else if (e.key === 'Home') { e.preventDefault(); show(0, true); }
    else if (e.key === 'End') { e.preventDefault(); show(total - 1, true); }
    else if (e.key === 'n' || e.key === 'N') { e.preventDefault(); notesBtn.click(); }
  });
  window.addEventListener('beforeprint', () => slides.forEach((s) => { s.hidden = false; }));
  window.addEventListener('afterprint', () => show(i));
  show(i);
})();`;

/** Sets the theme before paint: saved choice first, then the system setting. */
export const THEME_SCRIPT = `(() => { let t = ''; try { t = localStorage.getItem('starlight-theme') || ''; } catch (e) {} if (t !== 'light' && t !== 'dark') t = matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'; document.documentElement.dataset.theme = t; })();`;

/** A complete HTML file for one deck, with its CSS and script inside. Opens offline. */
export function standaloneDeck(deck, css) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(deck.title)} - DoLab</title>
<script>${THEME_SCRIPT}</script>
<style>${css}</style>
</head>
<body class="deck-page">
<main class="deck">
<header class="deck-head"><h1>${esc(deck.title)}</h1><p>DoLab facilitator kit. Bright Bikes is a made-up shop. Print to save as PDF.</p></header>
${renderDeck(deck)}
</main>
<script>${DECK_SCRIPT}</script>
</body>
</html>
`;
}

/* ---------- the kit: every downloadable file ---------- */

/** Pack files copied into the kit as they are, with the name a facilitator reads. */
const PACK_TITLES = {
  'answer-key.md': 'Answer key for the practice emails',
  'l300-answer-key.md': 'Level 300 answer key',
  'pilot-decision-card.md': 'Pilot decision card',
  'governance-checklist.md': 'Governance checklist',
  'l300-stopwatch-sheet.md': 'Level 300 stopwatch sheet',
  'l200-test-set.csv': 'Level 200 test set (spreadsheet)',
  'helper-knowledge.md': 'Bright Bikes helper rules',
  'catch-up/answer-key.md': 'Catch-up answer key',
  'skills/answer-key.md': 'Skills lab answer key',
};
export const PACK_COPIES = Object.keys(PACK_TITLES);

/**
 * Every generated document. kind: guide, runsheet, poll, slides, manager, pilot, pack.
 * text is filled for generated Markdown. Slides and pack copies are added by the build.
 */
export function kitFiles(labs = loadLabs()) {
  const out = [];
  for (const g of allGuides(labs)) {
    out.push({ file: `guide-${g.id}.md`, title: `${g.title}: facilitator guide`, kind: 'guide', level: g.level, guide: g.id, text: guideMarkdown(g) });
    for (const len of LENGTHS) out.push({ file: `run-sheet-${g.id}-${len}.md`, title: `${g.title}: ${len}-minute run sheet`, kind: 'runsheet', level: g.level, guide: g.id, length: len, text: runSheetMarkdown(g, len) });
    out.push({ file: `exit-poll-${g.id}.md`, title: `${g.title}: exit poll`, kind: 'poll', level: g.level, guide: g.id, text: exitPollMarkdown(g) });
    out.push({ file: `slides-${g.id}.html`, title: `${g.title}: slides`, kind: 'slides', level: g.level, guide: g.id });
  }
  out.push(
    { file: 'manager-15.md', title: 'Manager 15: session guide', kind: 'manager', text: manager15Markdown() },
    { file: 'team-challenge.md', title: 'Try it with your team: one-week challenge', kind: 'manager', text: challengeMarkdown() },
    { file: 'safe-to-try-charter.md', title: 'Safe-to-try charter', kind: 'manager', text: charterMarkdown() },
    { file: 'slides-manager-15.html', title: 'Manager 15: slides', kind: 'slides' },
    { file: 'pilot-tester-script.md', title: 'Pilot tester script', kind: 'pilot', text: testerScriptMarkdown() },
    { file: 'pilot-consent.md', title: 'Pilot consent', kind: 'pilot', text: consentMarkdown() },
    { file: 'pilot-observation-sheet.md', title: 'Pilot observation sheet', kind: 'pilot', text: observationMarkdown() },
    { file: 'pilot-measures.md', title: 'Pilot measures', kind: 'pilot', text: measuresMarkdown() },
    { file: 'pilot-results-template.md', title: 'Pilot results template', kind: 'pilot', text: resultsTemplateMarkdown() },
    { file: 'pilot-invitation.md', title: 'Tester invitation', kind: 'pilot', text: invitationMarkdown() },
  );
  for (const f of PACK_COPIES) out.push({ file: f, title: PACK_TITLES[f], kind: 'pack', level: null });
  return out;
}

/** Every sentence a facilitator or tester reads that this kit wrote. Used by the audit. */
export function kitText() {
  const parts = [common.prep, common.safety, common.noLicence, ...common.countdown.map((c) => [c.when, ...c.items])];
  for (const g of guides) {
    parts.push([g.goal, g.who, g.groupSize], g.prep, g.ceilingPrep);
    for (const b of g.runSheet) parts.push([b.title, b.do, b.say, b.cut ?? '']);
    for (const s of g.stuckExtra) parts.push([s.problem, s.fix]);
    for (const q of g.poll) parts.push([q.q]);
  }
  const m = manager15;
  parts.push([m.goal, m.who], m.needs, m.evidence.points, m.evidence.caveats);
  for (const a of m.agenda) parts.push([a.title, a.do, a.say]);
  parts.push([m.challenge.intro, m.challenge.noLicence], m.challenge.days.map((d) => d.task), m.challenge.share, [m.charter.intro], m.charter.rules);
  parts.push([pilot.kind, pilot.goal], pilot.notBusiness, pilot.plan, pilot.invitation.body, pilot.consent.lines, [pilot.consent.ask, pilot.consent.localNote], pilot.script.map((s) => s.say), pilot.observe, pilot.rules);
  for (const x of pilot.measures) parts.push([x.how, x.target]);
  return parts
    .flat()
    .filter(Boolean)
    .map((s) => s.trim())
    .map((s) => (/[.!?:]$/.test(s) ? s : s + '.'));
}
