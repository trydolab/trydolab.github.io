import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { parse as parseYaml } from 'yaml';
import { glance, challenge, secondsText, pathOffLadder } from '../../../src/lib/glance.mjs';
import { pilotFromSaved, pilotNumbers } from '../../../src/lib/pilot.mjs';
import { parseGlossary, stepTerms, markTerms } from '../../../src/lib/glossary.mjs';
import { latestNews } from '../../../src/lib/changelog.mjs';

const LABS = [
  { slug: 'l300', level: 300, title: 'Measure', floor: 'studio' },
  { slug: 'l50', level: 50, title: 'See it', floor: 'chat' },
  { slug: 'l100b', level: 100, title: 'Bonus: Catch up', floor: 'chat' },
  { slug: 'l100', level: 100, title: 'Ask', floor: 'chat' },
  { slug: 'l200', level: 200, title: 'Build', floor: 'studio' },
];
const FACTS = { labs: LABS, inboxSize: 10, trapsRight: [1, 0, 2, 1], thisMonday: '2026-01-05' };
const passed = { quiz: { passed: true } };
const sorted = Object.fromEntries(Array.from({ length: FACTS.inboxSize }, (_, i) => [i + 1, { done: true }]));

test('secondsText reads plainly', () => {
  assert.equal(secondsText(42), '42 s');
  assert.equal(secondsText(120), '2 min');
  assert.equal(secondsText(75), '1 min 15 s');
  assert.equal(secondsText(-3), '0 s');
});

test('glance orders labs by level, bonus last, and starts with the first lab', () => {
  const g = glance({}, FACTS);
  assert.deepEqual(g.labs.map((l) => l.slug), ['l50', 'l100', 'l100b', 'l200', 'l300']);
  assert.equal(g.next.id, 'first-lab');
  assert.equal(g.next.href, '/try-one/');
  assert.deepEqual(g.levelsDone, []);
  assert.equal(g.saved.text, 'Not measured yet');
});

test('a path in progress is the next best step, the same one the home card continues (parity critic row 16)', () => {
  // Before: the progress page said "Start with one made-up email" while the home card said "Continue: step 2 of 7".
  const path = { title: 'Build an agent that answers from your sources', total: 7, next: { n: 2, href: '/labs/r1/?journey=retrieval-agent' } };
  const g = glance({}, { ...FACTS, path });
  assert.equal(g.next.id, 'path');
  assert.equal(g.next.text, 'Continue: step 2 of 7, Build an agent that answers from your sources.');
  assert.equal(g.next.href, '/labs/r1/?journey=retrieval-agent');
  // No path in progress: the ladder's first step, as before.
  assert.equal(glance({}, { ...FACTS, path: undefined }).next.id, 'first-lab');
});

test('a page on a path (Cowork, retrieval or any other) is listed after the core labs, but never sets the next step or finishes a level', () => {
  // Trunk (#72): glance reads `path` (pathOffLadder in glance.mjs), which covers retrieval pages as well as Cowork's.
  const labs = [...LABS, { slug: 'c0', level: 100, title: 'Access check', floor: 'chat', path: 'cowork-skills', exercises: 1 }, { slug: 'r0', level: 100, title: 'Agent Builder check', floor: 'chat', path: 'retrieval-agent', exercises: 1 }];
  const facts = { ...FACTS, labs };
  assert.deepEqual(glance({}, facts).labs.map((l) => l.slug), ['l50', 'l100', 'l100b', 'c0', 'r0', 'l200', 'l300']);
  const sim = { items: sorted, finishedAt: 'x', elapsedMs: 300000 };
  assert.equal(glance({ labs: { l50: passed }, sim }, facts).next.href, '/labs/l100/');
  assert.equal(glance({ access: ['chat'], labs: { l50: passed, l100: passed, l100b: passed }, sim }, facts).next.id, 'traps');
  const pathDone = glance({ labs: { c0: { ...passed, ticks: { 'exercise-1': true } }, r0: { ...passed, ticks: { 'exercise-1': true } } } }, facts);
  assert.equal(pathDone.labs.find((l) => l.slug === 'c0').state, 'done');
  assert.equal(pathDone.labs.find((l) => l.slug === 'r0').state, 'done');
  assert.deepEqual(pathDone.levelsDone, []);
});

test('progress: the core ladder is the level labs; every other page on a path carries its path, retrieval included', () => {
  const front = (f) => parseYaml(/^---\r?\n([\s\S]*?)\r?\n---/.exec(readFileSync(`src/content/labs/${f}`, 'utf8'))[1]);
  const labs = readdirSync('src/content/labs').filter((f) => f.endsWith('.md')).map(front).filter((l) => !l.sample);
  const off = Object.fromEntries(labs.map((l) => [l.slug, pathOffLadder(l)]));
  for (const slug of ['level-50-see-it', 'level-100-ask-and-delegate', 'level-100-catch-up-and-follow-up', 'level-200-build-a-helper', 'level-300-measure-and-scale']) assert.equal(off[slug], undefined, slug);
  assert.equal(off['level-100-learn-create-use-skills'], 'cowork-skills');
  const stages = new Set();
  for (const l of labs.filter((x) => x.stage && x.stage !== 'use' && !/^level-\d+-/.test(x.slug))) {
    assert.ok(off[l.slug], `${l.slug} (${l.stage}) is off the ladder`);
    stages.add(l.stage);
  }
  for (const stage of ['retrieve', 'extension', 'task', 'foundations', 'autonomous']) assert.ok(stages.has(stage), stage);
});

test('next step: inbox before the next lab', () => {
  assert.equal(glance({ labs: { l50: passed } }, FACTS).next.id, 'inbox');
});

test('Chat only skips Studio labs and moves on to practice', () => {
  const p = { access: ['chat'], labs: { l50: passed, l100: passed, l100b: passed }, sim: { items: sorted, finishedAt: 'x', elapsedMs: 300000 } };
  const g = glance(p, FACTS);
  assert.equal(g.labs.find((l) => l.slug === 'l200').open, false);
  assert.equal(g.next.id, 'traps');
  assert.deepEqual(g.levelsDone, []);
  assert.equal(g.labs.find((l) => l.slug === 'l50').state, 'quiz');
  assert.equal(g.perEmail, 30);
});

test('a lab is done only with the quiz passed and every exercise ticked', () => {
  const labs = LABS.map((l) => ({ ...l, exercises: 2 }));
  const half = glance({ labs: { l50: { ...passed, ticks: { 'exercise-1': true } } } }, { ...FACTS, labs });
  assert.equal(half.labs[0].state, 'quiz');
  assert.equal(half.labs[0].ticked, 1);
  assert.deepEqual(half.levelsDone, []);
  assert.deepEqual(half.labBadges, ['Quiz passed: See it']);
  const full = glance({ labs: { l50: { ...passed, ticks: { 'exercise-1': true, 'exercise-2': true } } } }, { ...FACTS, labs });
  assert.equal(full.labs[0].state, 'done');
  assert.deepEqual(full.levelsDone, [50]);
  const ticksOnly = glance({ labs: { l50: { ticks: { 'exercise-1': true, 'exercise-2': true } } } }, { ...FACTS, labs });
  assert.equal(ticksOnly.labs[0].state, 'started');
});

test('without an access choice every lab is open', () => {
  const p = { labs: { l50: passed, l100: passed, l100b: passed }, sim: { finishedAt: 'x', elapsedMs: 1 } };
  assert.equal(glance(p, FACTS).next.href, '/labs/l200/');
});

test('next step walks traps, coach, monday, log, pilot, then colleague', () => {
  const p = { access: ['chat'], labs: { l50: passed, l100: passed, l100b: passed }, sim: { finishedAt: 'x', elapsedMs: 1, traps: [1, 0, 2, 1] } };
  assert.equal(glance(p, FACTS).next.id, 'coach');
  p.coachAt = 'x';
  assert.equal(glance(p, FACTS).next.id, 'monday');
  p.monday = { '2026-01-05': { done: true } };
  assert.equal(glance(p, FACTS).next.id, 'log');
  p.selfCheckAt = 'x';
  assert.equal(glance(p, FACTS).next.id, 'pilot');
  p.pilotAt = 'x';
  assert.equal(glance(p, FACTS).next.id, 'colleague');
});

test('a started lab is not passed', () => {
  const g = glance({ labs: { l50: { ticks: { 'exercise-1': true } } } }, { ...FACTS, labs: LABS.map((l) => ({ ...l, exercises: 2 })) });
  assert.equal(g.labs[0].state, 'started');
  assert.equal(g.labs[1].state, 'new');
});

test('time back only counts when right at least 9 of 10', () => {
  const base = { hand: '60', helper: '20', week: '30' };
  assert.equal(glance({ pilot: { ...base, right: '8' } }, FACTS).saved.text, 'Does not count');
  const ok = glance({ pilot: { ...base, right: '9' } }, FACTS).saved;
  assert.equal(ok.minutes, 20);
  assert.equal(ok.text, '20 min');
  assert.equal(ok.real, false);
  assert.equal(glance({ pilot: { ...base, right: '10', real: 'on' } }, FACTS).saved.real, true);
});

test('pilotFromSaved rejects out-of-range numbers rather than changing the score', () => {
  const x = pilotFromSaved({ hand: '-1', helper: 'abc', right: '14', week: '' });
  assert.deepEqual(x, { hand: undefined, helper: undefined, right: undefined, week: undefined, real: false, person: false, traps: false });
  assert.equal(pilotNumbers(x).saved, 'Not measured yet');
});

test('challenge uses only results, trims names, and never invents a time', () => {
  const empty = challenge(glance({}, FACTS));
  assert.equal(empty.title, 'Can you beat me?');
  assert.equal(empty.from, 'From a colleague');
  assert.equal(empty.target, undefined);
  assert.match(empty.lines[0], /not timed/);

  const p = { labs: { l50: passed }, sim: { items: sorted, finishedAt: 'x', elapsedMs: 150000, compared: true, traps: [1, 0] } };
  const c = challenge(glance(p, FACTS), { me: '  Sam  ', them: `${'A'.repeat(50)}` });
  assert.equal(c.from, 'From Sam');
  assert.equal(c.title, `${'A'.repeat(40)}, can you beat me?`);
  assert.equal(c.target, '2 min 30 s');
  assert.ok(c.lines.some((l) => l.includes('2 of 4 traps')));
  assert.ok(c.lines.some((l) => l.includes('I passed the practice quiz for See it.')));
});

test('glossary: parse the real page and skip common words and TO VERIFY rows', () => {
  const rows = parseGlossary(readFileSync(new URL('../../../src/content/docs/glossary.md', import.meta.url), 'utf8'));
  assert.ok(rows.length > 5);
  assert.ok(!rows.some((r) => r.word === 'Word' || /^-+$/.test(r.word)));
  const terms = stepTerms([...rows, { word: 'Gizmo', plain: 'TO VERIFY', real: 'x' }]);
  assert.ok(!terms.some((t) => ['chat', 'floor', 'gizmo'].includes(t.word.toLowerCase())));
  // Phase 11b: "prompt" is new to beginners, so it is explained at first use.
  assert.ok(terms.some((t) => t.word === 'Prompt'));
  for (let i = 1; i < terms.length; i++) assert.ok(terms[i - 1].word.length >= terms[i].word.length);
});

test('markTerms marks first use only, allows plurals and never touches UI labels', () => {
  const terms = [{ word: 'agent', plain: 'a helper' }, { word: 'triage', plain: 'sorting' }];
  const seen = new Set();
  const a = markTerms('Open {{ui:agent-tab}}. Two agents triage mail. One agent waits.', terms, seen, () => 'Agent tab');
  const marked = a.filter((s) => s.term).map((s) => s.text);
  assert.deepEqual(marked, ['agents', 'triage']);
  assert.equal(a.map((s) => s.text).join(''), 'Open Agent tab. Two agents triage mail. One agent waits.');
  const b = markTerms('The agent again.', terms, seen);
  assert.ok(!b.some((s) => s.term));
  assert.ok(!markTerms('reagents', terms).some((s) => s.term));
  const files = markTerms('Open triage-log.csv and my-triage-log.csv, then triage.', terms);
  assert.deepEqual(files.filter((s) => s.term).map((s) => s.text), ['triage']);
  assert.equal(files.at(-1).text, '.');
  const names = markTerms('Type BB Triage helper. Triage is sorting.', terms);
  assert.deepEqual(names.filter((s) => s.term).map((s) => s.text), ['Triage']);
  assert.equal(names.find((s) => s.term) === names[1], true);
  const wf = [{ word: 'workflow', plain: 'a recipe card' }];
  const untitled = markTerms('Select the name Untitled workflow at the top. Then the workflow runs.', wf);
  assert.deepEqual(untitled.filter((s) => s.term).map((s) => s.text), ['workflow']);
  assert.match(untitled[0].text, /Untitled workflow at the top\. Then the $/);
  assert.deepEqual(markTerms('Open workflows now.', wf).filter((s) => s.term).map((s) => s.text), ['workflows']);
});

test('huge or zero times never print silly numbers', () => {
  assert.equal(secondsText(1e9), 'More than a day');
  const big = pilotNumbers({ hand: 1e9, helper: 1, right: 10, week: 1e9 });
  assert.equal(big.saved, 'More than a whole week');
  assert.match(big.note, /Check your numbers/);
  const zero = glance({ sim: { finishedAt: '2026-01-05', elapsedMs: 0, items: {} } }, FACTS);
  assert.equal(zero.sortSeconds, undefined);
  assert.equal(zero.perEmail, undefined);
  assert.equal(challenge(zero, {}).target, undefined);
});

test('latestNews takes the newest release and first sentences', () => {
  const md = '# Changelog\n\n## Unreleased (next)\n\n### Added\n\n- A **bold** `tool`. More words.\n- Second thing: detail\n\n## 1.0\n\n### Added\n\n- Old.\n';
  const n = latestNews(md, 3);
  assert.equal(n.id, 'Unreleased (next)');
  assert.equal(n.lines[0], 'A bold tool.');
  assert.equal(n.lines.length, 2);
  assert.equal(latestNews('# nothing'), null);
});
