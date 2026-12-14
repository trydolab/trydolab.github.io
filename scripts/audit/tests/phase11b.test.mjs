import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { glance, challenge } from '../../../src/lib/glance.mjs';
import { certWords } from '../../../src/lib/cert-words.mjs';
import { packFilesIn, webAddress, cardText, chatSwitch, FILE_KIND } from '../../../src/lib/step-help.mjs';
import { analysePrompt, safetySummary } from '../../../src/lib/prompt-coach.mjs';
import { resolve, exampleFields, buildBriefing, DEFAULTS } from '../../../src/lib/briefing.mjs';
import { READ_NOTE } from '../../../src/data/brand.mjs';
import { EMAIL, FIRST_MOVE, DRAFT, FINISH, START_RULE } from '../../../src/data/try-one.mjs';
import { MONDAY } from '../../../src/data/monday.mjs';

// Phase 11b: the beginner critics' defects. Each test fails on the old behaviour.
const LABS = [
  { slug: 'l50', level: 50, title: 'See it', floor: 'chat', exercises: 3 },
  { slug: 'l100', level: 100, title: 'Ask', floor: 'chat', exercises: 4 },
];
const FACTS = { labs: LABS, inboxSize: 10, trapsRight: [1, 0, 2, 1], thisMonday: '2026-01-05' };
const quizOnly = { quiz: { passed: true }, ticks: {}, checks: {} };

test('a quiz pass alone is not a done lab', () => {
  const g = glance({ labs: { l50: quizOnly } }, FACTS);
  const l50 = g.labs.find((l) => l.slug === 'l50');
  assert.equal(l50.state, 'quiz');
  assert.deepEqual(g.levelsDone, []);
  assert.deepEqual(g.labBadges, ['Quiz passed: See it']);
});

test('a quiz pass plus every exercise ticked is done', () => {
  const ticks = { 'exercise-1': true, 'exercise-2': true, 'exercise-3': true };
  const g = glance({ labs: { l50: { ...quizOnly, ticks } } }, FACTS);
  assert.equal(g.labs.find((l) => l.slug === 'l50').state, 'done');
  assert.deepEqual(g.levelsDone, [50]);
});

test('marks from removed exercises cannot replace an unchecked current exercise', () => {
  const ticks = { 'exercise-1': true, 'exercise-2': false, 'exercise-3': true, 'exercise-4': true, 'e2-s1': true };
  const g = glance({ labs: { l50: { ...quizOnly, ticks } } }, FACTS);
  assert.equal(g.labs[0].ticked, 2);
  assert.equal(g.labs[0].state, 'quiz');
  assert.deepEqual(g.levelsDone, []);
});

test('the colleague challenge says quiz, not finished', () => {
  const c = challenge(glance({ labs: { l50: quizOnly } }, FACTS));
  const text = c.lines.join(' ');
  assert.match(text, /passed the practice quiz for See it/);
  assert.doesNotMatch(text, /finished|completed/i);
});

test('certificate words say exactly what they attest to, plain by default', () => {
  const quiz = certWords({ kind: 'quiz', what: 'See it' });
  assert.equal(quiz.title, 'Practice quiz passed');
  assert.equal(quiz.anon, 'A Bright Bikes learner');
  assert.match(quiz.means, /does not show I did every exercise/);
  assert.doesNotMatch(quiz.share, /finished|completed|course/i);
  const done = certWords({ kind: 'exercises', what: 'See it' });
  assert.match(done.share, /ticked every exercise/);
  assert.match(done.means, /Nobody checked my work/);
  assert.equal(certWords({ kind: 'quiz', what: 'See it', playful: true }).title, 'Certificate of cleverness');
});

test('pack files in a step get a plain "what is this" line and their text', () => {
  const files = { 'emails/01-quote.eml': 'Subject: [Bright Bikes] Quote\n\nHello', 'inventory.csv': 'sku,qty\nA,1' };
  const got = packFilesIn('Open emails/01-quote.eml and copy inventory.csv into Chat.', files);
  assert.deepEqual(got.map((f) => f.path), ['emails/01-quote.eml', 'inventory.csv']);
  assert.equal(got[0].kind, FILE_KIND.eml);
  assert.match(got[0].text, /Hello/);
  assert.deepEqual(packFilesIn('Read about inventory.csv later.', files), []);
});

test('the web address from the help text sits in the step', () => {
  assert.equal(webAddress('Go to m365.cloud.microsoft and sign in.'), 'm365.cloud.microsoft');
  assert.equal(webAddress('Open Copilot Studio at copilotstudio.microsoft.com.'), 'copilotstudio.microsoft.com');
  assert.equal(webAddress('No address here.'), null);
});

test('a same-chat or new-chat step gets one plain line, other steps none', () => {
  assert.equal(chatSwitch('Stay in the same chat. Paste this prompt.').kind, 'same');
  assert.equal(chatSwitch('Start a fresh chat. Open 09-prompt-injection.eml.').kind, 'new');
  assert.equal(chatSwitch('Open Copilot Chat and start a new chat.').kind, 'new');
  assert.equal(chatSwitch('Paste this prompt. Press Enter.'), null);
});

test('the catch-up example card reads as text, with all five points', () => {
  const lines = cardText(readFileSync('public/screenshots/l100-catch-up/summary-light.svg', 'utf8'));
  assert.equal(lines.filter((l) => /^\d\. /.test(l)).length, 5);
  assert.ok(lines.some((l) => /18 December/.test(l)));
  assert.ok(!lines.some((l) => /not a real product screen/i.test(l)));
});

test('the catch-up card in the lab list says 12 messages, not the 10 sample emails', () => {
  const src = readFileSync('src/data/levels.ts', 'utf8');
  assert.match(src, /'level-100-catch-up-and-follow-up': 'Paste 12 made-up messages/);
  assert.match(readFileSync('src/pages/labs/index.astro', 'utf8'), /LAB_FLOOR\[l\.slug\] \?\? lv\.floor/);
});

test('Prompt Coach gives one safety signal, not two that disagree', () => {
  const noSend = safetySummary(analysePrompt('Summarise the email from Sam about the blue bike. Use only that email. Show me three bullet points.'));
  assert.match(noSend, /^No private details spotted\. Add a no-send instruction\.$/);
  const send = safetySummary(analysePrompt('Reply to Sam and send it now.'));
  assert.match(send, /^Risky: it asks to send/);
  assert.equal(safetySummary(analysePrompt('')), '');
});

test('example goals never mix with the learner\'s own goal', () => {
  const personal = buildBriefing({ role: 'I check orders' });
  assert.doesNotMatch(personal.daily, /My goals:|Keep repairs on time/);
  assert.doesNotMatch(personal.weekly, /my goals/i);
  const v = resolve({ goal1: 'Fix bikes fast' });
  assert.equal(v.goal1, 'Fix bikes fast');
  assert.equal(v.goal2, '');
  assert.equal(v.goal3, '');
  assert.doesNotMatch(buildBriefing({ goal1: 'Fix bikes fast' }).daily, /Keep repairs on time/);
  assert.ok(exampleFields({ goal1: 'Fix bikes fast' }).includes('role'));
  assert.ok(!exampleFields({ goal1: 'Fix bikes fast' }).includes('goal2'));
  assert.equal(resolve({}).goal2, DEFAULTS.goal2);
});

test('the footer reply line promises no reply time', () => {
  assert.doesNotMatch(READ_NOTE, /working day|within|read every|\d/i);
  const footer = readFileSync('src/components/SiteFooter.astro', 'utf8');
  assert.doesNotMatch(footer, /RESPONSE_PROMISE/);
});

test('the bonus does not certify the full sorting level', () => {
  const labs = [...LABS, { slug: 'bonus', level: 100, title: 'Bonus: Catch up', floor: 'chat', exercises: 1 }];
  const g = glance({ labs: { bonus: { ...quizOnly, ticks: { 'exercise-1': true } } } }, { ...FACTS, labs });
  assert.equal(g.labs.find((l) => l.slug === 'bonus').state, 'done');
  assert.deepEqual(g.levelsDone, []);
});

test('the one-email first win matches the critic\'s path', () => {
  assert.equal(EMAIL, MONDAY[0].emails[0]);
  assert.equal(FIRST_MOVE.length, 2);
  assert.equal(FIRST_MOVE.filter((m) => m.right).length, 1);
  assert.match(FIRST_MOVE.find((m) => !m.right).why, /job list/);
  assert.equal(DRAFT.filter((s) => s.wrong).length, 1);
  assert.equal(FINISH.head, 'You caught the promise.');
  assert.equal(FINISH.practice, 'Practice only. Nothing was sent.');
  assert.equal(`${START_RULE.short} ${START_RULE.long}`, 'New or short on time? Try one email. Want the full sorting lesson? Start Level 100.');
});
