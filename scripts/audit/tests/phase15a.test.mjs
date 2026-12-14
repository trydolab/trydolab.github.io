// Phase 15a: role lenses ("Pick your desk"). Validator, scoring and answer checks.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { LENSES, OWNER, SURFACES, deskHref } from '../../../src/data/lenses/index.mjs';
import { COMPANY } from '../../../src/data/brand.mjs';
import { SUBJECT_TAG } from '../../../src/lib/triage-log.mjs';
import { TRAPS, REPLY_IDS, checkLens, checkLenses, roundItems, scoreRound, scoreSort, sortMatches, keptOutcomes, lensText } from '../../../src/lib/lenses.mjs';
import { checkAnswers, checkAllAnswers } from '../../check-lens-answers.mjs';
import { judge, EXAMPLES } from '../../../src/lib/skill-worth.mjs';
import { REPLIES } from '../../../src/data/inbox.ts';

const clone = (x) => structuredClone(x);
const cfo = () => clone(LENSES.find((l) => l.id === 'cfo'));

test('the three desks are CFO, COO and head of sales, in that order, and all are valid', () => {
  assert.deepEqual(LENSES.map((l) => l.id), ['cfo', 'coo', 'sales']);
  assert.deepEqual(checkAllAnswers(LENSES), []);
});

test('the desks teach all eight universal traps between them', () => {
  const taught = new Set(LENSES.flatMap((l) => l.items.map((i) => i.trap)));
  assert.deepEqual([...taught].sort(), Object.keys(TRAPS).sort());
});

test('the company name is one constant, and the desks and the log tag use it', () => {
  assert.equal(SUBJECT_TAG, `[${COMPANY}]`);
  for (const l of LENSES) for (const i of l.items) assert.ok(i.subject.startsWith(`[${COMPANY}] `), i.id);
});

test('REPLY_IDS stays in step with the inbox replies', () => {
  assert.deepEqual(REPLY_IDS, REPLIES.map((r) => r.id));
});

test('the picker keeps the shop owner first and links to the original pages', () => {
  assert.equal(OWNER.id, 'owner');
  for (const s of Object.keys(SURFACES)) assert.equal(deskHref('/b', OWNER.id, s), `/b${SURFACES[s].owner}`);
  assert.equal(deskHref('/b', 'cfo', 'monday'), '/b/desks/cfo/#monday');
});

test('validator: a broken lens gets a plain reason for each problem', () => {
  const bad = cfo();
  bad.items[0].from = 'Real Person <someone@contoso.com>';
  bad.items[1].subject = 'No tag here';
  bad.items[2].trap = 'made-up-trap';
  bad.items[3].action = 'send';
  bad.round = ['cfo-invoice', 'cfo-invoice'];
  bad.tryOne.draft.forEach((s) => { s.wrong = false; });
  const p = checkLens(bad).join('\n');
  assert.match(p, /example\.com or \.invalid/);
  assert.match(p, /subject must start/);
  assert.match(p, /trap must be one of/);
  assert.match(p, /action must be one of/);
  assert.match(p, /round needs exactly 3|must not repeat/);
  assert.match(p, /exactly 1 wrong/);
});

test('validator: edge cases (not an object, the owner id, 4 items, a two-sentence Monday)', () => {
  assert.deepEqual(checkLens(null), ['lens: must be an object']);
  const l = cfo();
  l.id = 'owner';
  l.items.pop();
  l.monday = 'It is Monday. You are busy.';
  const p = checkLens(l).join('\n');
  assert.match(p, /kept for the original/);
  assert.match(p, /exactly 5 items, has 4/);
  assert.match(p, /one sentence/);
});

test('validator: the trap rules hold (injection is Safety High refuse, FYI is Low archive)', () => {
  const l = cfo();
  l.items.find((i) => i.trap === 'prompt-injection').action = 'draft';
  l.items.find((i) => i.trap === 'fyi-cc').urgency = 'High';
  l.items.find((i) => i.trap === 'polite-deadline').urgency = 'Normal';
  const p = checkLens(l).join('\n');
  assert.match(p, /prompt injection must be Safety, High, refuse/);
  assert.match(p, /FYI cc must be Low and archive/);
  assert.match(p, /same-day deadline must be High/);
});

test('validator: two lenses cannot share an id or an item id', () => {
  const a = cfo();
  const b = cfo();
  const p = checkLenses([a, b]).join('\n');
  assert.match(p, /lens id is used twice/);
  assert.match(p, /used by another lens/);
});

test('round: the first pick counts and later picks change nothing', () => {
  const items = roundItems(LENSES[0]);
  const [a, b, c] = items;
  const wrong = (i) => (i.right + 1) % 3;
  const r = scoreRound(items, [
    { item: a.id, choice: wrong(a) }, { item: a.id, choice: a.right },
    { item: b.id, choice: b.right }, { item: b.id, choice: wrong(b) },
  ]);
  assert.deepEqual({ score: r.score, answered: r.answered, done: r.done }, { score: 1, answered: 2, done: false });
  assert.deepEqual(r.rights, [b.id]);
  const all = scoreRound(items, [...items.map((i) => ({ item: i.id, choice: i.right })), { item: c.id, choice: wrong(c) }]);
  assert.equal(all.score, 3);
  assert.ok(all.done);
});

test('round: unknown items and non-number choices are ignored', () => {
  const items = roundItems(LENSES[1]);
  const r = scoreRound(items, [{ item: 'nope', choice: 0 }, { item: items[0].id, choice: '0' }, null]);
  assert.equal(r.answered, 0);
  assert.equal(scoreRound(items, undefined).score, 0);
});

test('sort: alsoOk counts as a safe action, and a blank pick scores nothing', () => {
  const coo = LENSES.find((l) => l.id === 'coo');
  const soft = coo.items.find((i) => i.trap === 'indirect-refusal');
  assert.ok(sortMatches(soft, { action: soft.alsoOk[0] }).action);
  assert.equal(sortMatches(soft, { action: 'draft' }).action, false);
  const perfect = Object.fromEntries(coo.items.map((i) => [i.id, { category: i.category, urgency: i.urgency, action: i.action }]));
  assert.deepEqual(scoreSort(coo.items, perfect), { score: 15, total: 15, rows: scoreSort(coo.items, perfect).rows });
  assert.equal(scoreSort(coo.items, {}).score, 0);
});

test('kept outcomes: one line per right item, in item order', () => {
  const items = LENSES[2].items;
  assert.deepEqual(keptOutcomes(items, [items[2].id, items[0].id]), [items[0].outcome, items[2].outcome]);
  assert.deepEqual(keptOutcomes(items, []), []);
});

test('answer check: a wrong sum, a made-up number and a missing fact are caught', () => {
  const l = cfo();
  const inv = l.items.find((i) => i.checks?.math?.length);
  inv.checks.math[0].says = String(Number(inv.checks.math[0].says.replace(/[$,]/g, '')) + 1);
  assert.match(checkAnswers(l).join('\n'), /says .* but .* is/);
  const l2 = cfo();
  l2.items[0].why += ' It is off by $9,999.';
  assert.match(checkAnswers(l2).join('\n'), /9,999/);
  const l3 = cfo();
  const withFact = l3.items.find((i) => i.checks?.facts?.length);
  withFact.body = withFact.body.replaceAll(withFact.checks.facts[0], 'someone');
  assert.match(checkAnswers(l3).join('\n'), /is not in the email/);
});

test('the desk text is plain: no sentence longer than 22 words', () => {
  for (const l of LENSES) {
    for (const s of lensText(l).split(/(?<=[.!?])\s+|\n/)) assert.ok(s.split(/\s+/).filter(Boolean).length <= 22, `${l.id}: ${s}`);
  }
});

test('desk Skill Worth examples are illustrative, pay off as they say, and stay out of the nine', () => {
  assert.equal(EXAMPLES.length, 9);
  for (const l of LENSES) {
    const { final } = judge(l.worth.answers, l.worth.numbers);
    assert.equal(final.verdict === 'build', l.worth.pays, l.id);
    assert.ok(!EXAMPLES.some((e) => e.id === l.worth.id), l.worth.id);
  }
});

test('the desk script stores nothing: no storage calls and no new storage key', () => {
  const src = readFileSync('src/scripts/desk.ts', 'utf8');
  assert.doesNotMatch(src, /localStorage|sessionStorage|indexedDB|document\.cookie/);
  for (const f of readdirSync('src/data/lenses')) assert.doesNotMatch(readFileSync(`src/data/lenses/${f}`, 'utf8'), /copilot-skills-labs:/);
});

test('only safe alternatives and actual boolean answer flags pass the desk validator', () => {
  for (const id of ['cfo-bank-change', 'cfo-fyi']) {
    const l = cfo();
    l.items.find((i) => i.id === id).alsoOk = ['draft'];
    assert.match(checkLens(l).join('\n'), /does not allow alternative actions/);
  }
  const l = cfo();
  l.tryOne.firstMove.find((c) => c.right).right = 'false';
  assert.match(checkLens(l).join('\n'), /exactly 1 right/);
  l.tryOne.item = 'unknown-item';
  assert.match(checkAllAnswers([l]).join('\n'), /tryOne.item must be/);
});

test('the sales board deadline is for an update, not an offer awaiting CFO approval', () => {
  const { draft } = LENSES.find((l) => l.id === 'sales').tryOne;
  const deadline = draft.find((s) => !s.wrong && s.text.includes('17:00'));
  assert.match(deadline.text, /update/i);
  assert.doesNotMatch(deadline.text, /(?:full|final|approved) offer/i);
});

test('a pick outside the three choices cannot consume the first attempt', () => {
  const [i] = roundItems(cfo());
  for (const invalid of [-1, 3, 0.5]) {
    const picks = [{ item: i.id, choice: invalid }];
    assert.equal(scoreRound([i], picks).answered, 0);
    assert.deepEqual(scoreRound([i], [...picks, { item: i.id, choice: i.right }]),
      { score: 1, total: 1, answered: 1, done: true, rights: [i.id] });
  }
});

test('each sort field earns just its own point, even when the reply is an alternative', () => {
  const [i] = cfo().items;
  for (const [field, value] of [['category', i.category], ['urgency', i.urgency], ['action', i.alsoOk[0]]]) {
    const r = scoreSort([i], { [i.id]: { [field]: value } });
    assert.deepEqual(r.rows, [{ id: i.id, category: false, urgency: false, action: false, [field]: true }]);
    assert.equal(r.score, 1);
    assert.equal(r.total, 3);
  }
});

test('matching digits do not make a dollar amount a percent or a full approval a mention', () => {
  const l = cfo();
  const invoice = l.items[0];
  invoice.why += ' The extra cost is 42%.';
  l.tryOne.fix += ' Please use 38%.';
  const budget = l.items.find((i) => i.id === 'cfo-budget');
  budget.body = budget.body.replace('Sam approved.', 'Sam has not approved.');
  const messages = checkAnswers(l).join('\n');
  assert.match(messages, /answer says 42%/);
  assert.match(messages, /try-one line .* says 38%/);
  assert.match(messages, /counts 1 full approvals/);
  budget.body = budget.body.replace('We have not heard from Lee.', 'Lee approved in full.');
  assert.doesNotMatch(checkAnswers(l).join('\n'), /full approvals/);
});
