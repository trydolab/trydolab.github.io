// The autonomous path (S7): the credit calculator's maths, the credits-warning audit rule,
// the sorter game data and the measured numbers the warning quotes.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parse } from 'yaml';
import { labSchema } from '../../../src/lib/lab-schema.mjs';
import { creditEstimate, formatCredits, moneyEstimate, formatMoney, tableRows, TABLE_EMAILS, DAYS_PER_WEEK, DAYS_PER_MONTH } from '../../../src/lib/credit-calc.mjs';
import { STANDARD, MODERN, RATIO, METERED_BILLED, pathWarningPoints, PRESETS, PATH_NEEDLES, CREDITS_WARNING, CONTROLS, PRICE, PATH_BUDGET, SORTER_EMAILS, OUTCOMES, TRIGGER, AUTONOMOUS_LABS, triggerFires, sorterScore } from '../../../src/data/autonomous.mjs';
import { isEnableStep, beforeFinishFindings, checkBannerGate, BANNER_LINE } from '../checks.mjs';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

test('calculator: emails a day times the cost, then a 7-day week and a 30-day month', () => {
  assert.deepEqual(creditEstimate(100, 57), { day: 5700, week: 39900, month: 171000 });
  // The default is our standard route's metered cost, measured in our demo tenant on 14 Dec 2026 (#94, read 15 Dec).
  assert.deepEqual(creditEstimate(1), { day: 6.78, week: 6.78 * DAYS_PER_WEEK, month: 6.78 * DAYS_PER_MONTH });
  assert.deepEqual(creditEstimate('2', '13.44'), { day: 26.88, week: 26.88 * 7, month: 26.88 * 30 });
  assert.deepEqual(creditEstimate(0, 57), { day: 0, week: 0, month: 0 });
});

test('calculator: blank, negative, huge or non-number input gives no estimate, not NaN', () => {
  for (const [n, c] of [['', 57], [10, ''], [-1, 57], [10, -5], ['ten', 57], [Infinity, 57], [100001, 57], [10, 10001], [null, 57]]) {
    assert.equal(creditEstimate(n, c), null, `${n} x ${c}`);
  }
});

test('calculator: numbers read with commas; whole credits from 100 up, two decimals below', () => {
  assert.equal(formatCredits(5700), '5,700');
  assert.equal(formatCredits(171000), '171,000');
  assert.equal(formatCredits(1234567.6), '1,234,568');
  assert.equal(formatCredits(57), '57');
  assert.equal(formatCredits(NaN), '');
  // The measured per-email figures are small, so a billed day of 0.78 must not read as 1.
  assert.equal(formatCredits(0.78), '0.78');
  assert.equal(formatCredits(6.78), '6.78');
  assert.equal(formatCredits(7.8), '7.8');
  assert.equal(formatCredits(155.94), '156');
});

test('calculator: money appears only with a price, at two decimals', () => {
  const credits = creditEstimate(100, 60);
  assert.deepEqual(moneyEstimate(credits, 0.01), { day: 60, week: 420, month: 1800 });
  assert.equal(formatMoney(60), '60.00');
  assert.equal(formatMoney(1800), '1,800.00');
  assert.equal(formatMoney(0.57), '0.57');
  for (const p of ['', null, -0.01, 'cheap', 101]) assert.equal(moneyEstimate(credits, p), null, String(p));
  assert.equal(moneyEstimate(null, 0.01), null, 'no credits, no money');
});

test('money and the path budget: the list price, the per-email money and the whole-path sum add up', () => {
  // Learn, pay-as-you-go meters: $0.01 a credit (list price; agreements differ).
  assert.equal(PRICE.listPerCredit, 0.01);
  const usd = (n) => '$' + n.toFixed(2);
  assert.equal(usd(STANDARD.metered * PRICE.listPerCredit), '$0.07');
  assert.equal(usd(MODERN.perEmail * PRICE.listPerCredit), '$0.62');
  assert.ok(STANDARD.billed * PRICE.listPerCredit < 0.01, 'billed is under 1 cent an email');
  assert.match(PRICE.line, /one email on our standard route is about \$0\.07 metered, and under 1 cent billed in our demo\. On the newer designer route it is about \$0\.62\./);
  const emails = PATH_BUDGET.emails.reduce((n, r) => n + r.emails, 0);
  assert.equal(emails, 23);
  // Standard route: every email metered and billed as measured. Newer route: one more run, each at its measured cost.
  assert.equal(PATH_BUDGET.low, emails * STANDARD.metered);
  assert.equal(PATH_BUDGET.lowBilled, emails * STANDARD.billed);
  assert.equal(PATH_BUDGET.high, (emails + 1) * MODERN.perEmail);
  assert.equal(Math.round(PATH_BUDGET.low / 10) * 10, 160);
  assert.equal(Math.round(PATH_BUDGET.lowBilled), 18);
  assert.equal(Math.round(PATH_BUDGET.high / 100) * 100, 1500);
  assert.match(PATH_BUDGET.words, /about 160 credits metered \(about 18 billed in our demo\), or about 1,500 on the newer designer route/);
  assert.match(PATH_BUDGET.money, /about \$1\.60 metered \(about \$0\.18 billed in our demo\), or about \$15/);
});

test('calculator: the no-JavaScript tables have one row per email count, one table per preset', () => {
  const rows = tableRows();
  assert.deepEqual(rows.map((r) => r.emails), TABLE_EMAILS);
  assert.ok(TABLE_EMAILS.includes(100), 'the table shows the 100-a-day example the warning quotes');
  for (const r of rows) assert.equal(r.day, r.emails * STANDARD.metered);
  for (const p of PRESETS) for (const r of tableRows(p.cost)) assert.equal(r.day, r.emails * p.cost);
});

test('two numbers per email, measured: metered and billed on our standard route, and the newer designer route', () => {
  // Read on 15 Dec 2026 for the 14 Dec runs (#94): agent action 5 + classic answer 1 + tool flow 0.78 = 6.78 metered.
  assert.equal(Math.round((STANDARD.parts.action + STANDARD.parts.answer + STANDARD.parts.flow) * 100) / 100, STANDARD.metered);
  assert.equal(STANDARD.metered, 6.78);
  assert.equal(STANDARD.billed, STANDARD.parts.flow, 'only the tool flow was billed');
  assert.equal(STANDARD.note, 'Measured in our demo tenant, 14 Dec 2026');
  assert.deepEqual(STANDARD.fence, { used: 2.34, of: 2000, runs: 3 });
  assert.equal(Math.round(STANDARD.fence.used / STANDARD.fence.runs * 100) / 100, STANDARD.billed);
  // The newer designer route, re-measured: 246.84 over 4 runs, all billed; about 9x metered and 79x billed.
  assert.equal(Math.round(MODERN.total / MODERN.runs * 10) / 10, MODERN.perEmail);
  assert.ok(MODERN.classify < MODERN.total);
  assert.deepEqual(RATIO, { metered: 9, billed: 79 });
  // The calculator's default is the measured metered figure; billed and the newer route are the others.
  assert.deepEqual(PRESETS.map((p) => [p.id, p.cost]), [['metered', 6.78], ['billed', 0.78], ['modern', 61.7]]);
  const text = CREDITS_WARNING.points.join(' ');
  assert.match(text, /6\.78 credits metered on our standard route \(0\.78 billed\), or 61\.7 on the newer designer route, measured in our demo tenant on 13 and 14 Dec 2026/);
  assert.match(text, /Metered is what a run uses\. Billed is what your organisation pays for\./);
  assert.match(text, /100 matching emails a day could be 678 credits metered, or 6,170 on the newer designer route/);
  assert.match(text, /cloud flows use no Copilot Credits/);
  assert.match(text, /all used 0/);
  // Critic fix 2 (#88): say what each control really stops, and ask for the fence.
  assert.doesNotMatch(text, /spending cap is not a stop switch/i);
  assert.match(text, /An agent limit turns the agent off, not the flow that calls it/);
  assert.match(text, /fixed credit allocation for the test environment, with no tenant draw and no pay-as-you-go plan/);
  // Only what Learn's billing rates footnote says; the rest is "in our demo".
  assert.match(text, /Learn says the agent flows an autonomous run starts are billed at the standard rate/);
  assert.doesNotMatch(text, /does not cover runs that start by themselves/);
  assert.doesNotMatch(JSON.stringify(CREDITS_WARNING), /estimate|after 15 December|re-measured|TO VERIFY/i);
  assert.match(CREDITS_WARNING.hundred, /6\.78 credits metered.*100 emails a day could be 678 credits metered, or 6,170/);
  assert.match(CREDITS_WARNING.path, /about 160 credits metered/);
  assert.match(CREDITS_WARNING.path, /Building with AI is not measured/);
  for (const u of Object.values(CONTROLS.learn)) assert.match(u, /^https:\/\/learn\.microsoft\.com\//);
  assert.match(CONTROLS.fenceNote, /2\.34 used of 2,000 after 3 test runs: it counts billed credits only/);
  assert.match(text, /Monitor the next day/);
  assert.match(text, /test environment/);
  assert.match(CREDITS_WARNING.oneThing, /switch the trigger off/);
  assert.match(CREDITS_WARNING.banner.link, /^about 7 to 62 per email, metered$/);
});

test('metered vs billed: one short explainer, citing only what Learn\'s billing rates footnote says', () => {
  assert.equal(METERED_BILLED.title, 'Metered vs billed');
  assert.equal(METERED_BILLED.lines.length, 4);
  assert.match(METERED_BILLED.lines[0], /^Metered: the credits a run uses\./);
  assert.match(METERED_BILLED.lines[1], /^Billed: the credits your organisation pays for\. That depends on who or what started the run, and their licences\./);
  assert.match(METERED_BILLED.lines.slice(2).join(' '), /Microsoft 365 Copilot licence covers employee-facing use[\s\S]*when the agent runs on its own, the agent flows it starts are billed at the standard rate/);
  assert.match(METERED_BILLED.demo, /^In our demo, a triaged email was metered at 6\.78 credits and billed at 0\.78: only its tool flow\. That is measured in our demo tenant, 14 Dec 2026\.$/);
  assert.equal(METERED_BILLED.source, CONTROLS.learn.licence);
});

test('the path page needles resolve to one point or sentence each (trunk path variant, CreditsWarning.astro)', () => {
  // The trunk's /journeys/autonomous-agent/ box picks these words; a missing one fails the build on purpose.
  const sentences = (s) => s.split(/(?<=\.)\s+/);
  for (const key of ['cost', 'filter']) {
    const hits = CREDITS_WARNING.points.filter((p) => p.includes(PATH_NEEDLES[key]));
    assert.equal(hits.length, 1, key);
    assert.equal(sentences(hits[0]).filter((s) => s.includes(PATH_NEEDLES[key])).length, 1, key);
  }
  assert.equal(sentences(CREDITS_WARNING.hundred).filter((s) => s.includes(PATH_NEEDLES.perDay)).length, 1);
  assert.match(pathWarningPoints()[0], /Metered is what a run uses\. Billed is what your organisation pays for\.$/);
});
test('contract: before the finish line, only the kicker, the path bar, older notices and the banner on autonomous pages', () => {
  // Owner decision (14 December 2026): one credits banner above the finish card, on stage: autonomous pages only.
  assert.deepEqual(beforeFinishFindings(['kicker', 'credits-banner'], { stage: 'autonomous' }), []);
  assert.deepEqual(beforeFinishFindings(['path-bar', 'credits-banner'], { stage: 'autonomous' }), []);
  assert.deepEqual(beforeFinishFindings(['kicker'], { stage: 'retrieve' }), []);
  assert.deepEqual(beforeFinishFindings(['kicker', 'notices', 'notices'], { mission: false }), []);
  const bad = (kinds, ctx) => beforeFinishFindings(kinds, ctx).map((f) => f.message).join(' | ');
  assert.match(bad(['kicker'], { stage: 'autonomous' }), /exactly one credits banner/);
  assert.match(bad(['credits-banner', 'credits-banner'], { stage: 'autonomous' }), /exactly one credits banner above the finish line \(found 2\)/);
  assert.match(bad(['kicker', 'credits-banner'], { stage: 'foundations' }), /stage: autonomous pages only \(this page is stage: foundations\)/);
  assert.match(bad(['credits-banner'], { mission: false }), /an older page/);
  assert.match(bad(['kicker', 'notices'], { stage: 'task' }), /notices after the finish line/);
  assert.match(bad(['kicker', 'aside.bb-banner', 'credits-banner'], { stage: 'autonomous' }), /aside\.bb-banner comes before the finish line/);
});

test('contract: the lab page template gates the banner on stage: autonomous, above the finish card', () => {
  const page = readFileSync('src/pages/labs/[slug].astro', 'utf8');
  assert.deepEqual(checkBannerGate(page), []);
  const msgs = (src) => checkBannerGate(src).map((f) => f.message).join(' | ');
  // Widening the gate, moving the banner below the finish card, or adding a second one each fail.
  assert.match(msgs(page.replace(BANNER_LINE, '{onPath && <CreditsWarning variant="banner" />}')), /gated exactly as/);
  assert.match(msgs(page.replace(BANNER_LINE, '').replace('<FinishLine', BANNER_LINE + '\n<FinishLine').replace('</FinishLine>', '</FinishLine>\n' + BANNER_LINE)), /exactly once/);
  const moved = page.replace(BANNER_LINE, '').replace('</FinishLine>', '</FinishLine>\n    ' + BANNER_LINE);
  assert.match(msgs(moved), /before the finish card/);
  assert.match(msgs(page.replace(BANNER_LINE, '')), /exactly once in the lab page template \(found 0\)/);
});

test('audit: a step that switches a trigger on is an enable step', () => {
  for (const s of [
    'Turn the trigger on.',
    'Switch the workflow on again.',
    'Turn on the {{ui:enabled-switch}} switch on your row.',
    'Enable the trigger for one test email.',
    'Re-enable the workflow after the smoke test.',
    'Publish the workflow. Then turn it on.',
    'At {{ui:ready-to-publish}} (1), select {{ui:publish-button}} to switch it on.',
    'Select {{ui:sr-turn-on}} (1) to switch it on.',
  ]) assert.ok(isEnableStep(s), s);
});

test('audit: turning it off, keeping it disabled or saying "do not" is not an enable step', () => {
  for (const s of [
    'Turn off the {{ui:enabled-switch}} switch on your row.',
    'Keep the trigger disabled.',
    'Do not enable the trigger yet.',
    'Check the workflow says Draft and the switch is off.',
    'Turn the light on in the room.',
    'Never turn the trigger on in Default.',
    'Fix anything it lists until you see {{ui:ready-to-publish}} (1). Then select {{ui:publish-button}}.',
  ]) assert.ok(!isEnableStep(s), s);
});

// Tester (autonomous path): the owner named these switch-on steps. Each keeps its warning and its
// "switch on" words, and the trigger is switched off again in that step or a later one.
const labData = (slug) => labSchema.parse(parse(/^---\r?\n([\s\S]*?)\r?\n---/.exec(readFileSync(`src/content/labs/${slug}.md`, 'utf8'))[1]));
// A1 switches on twice since the critic fix round: the live gate check (3.1) and the real test (4.1).
const SWITCH_ON = { 'autonomous-trigger': ['3.1', '4.1'], 'level-300-measure-and-scale': ['2.2'], 'autonomous-stop-and-rollback': ['2.5'], 'foundations-solution-health': ['5.1'] };
const OFF = /\b(?:turn|switch)\b[^.]*\boff\b/i;

test('the switch-on steps on the path keep the credits warning, then switch it off', () => {
  for (const [slug, list] of Object.entries(SWITCH_ON)) for (const at of list) {
    const steps = labData(slug).exercises.flatMap((e, i) => e.steps.map((s, j) => ({ ...s, at: `${i + 1}.${j + 1}` })));
    const k = steps.findIndex((s) => s.at === at);
    assert.ok(k >= 0, `${slug} ${at}`);
    assert.equal(steps[k].caution, 'credits', `${slug} ${at} shows the credits warning`);
    assert.ok(isEnableStep(steps[k].instruction), `${slug} ${at} still reads as a switch-on step`);
    assert.ok(steps.slice(k).some((s) => OFF.test(s.instruction)), `${slug} ${at} is switched off again`);
  }
  for (const slug of AUTONOMOUS_LABS) {
    for (const s of labData(slug).exercises.flatMap((e) => e.steps).filter((x) => x.caution === 'credits')) {
      assert.ok(isEnableStep(s.instruction), `${slug}: a credits warning sits on a step the audit cannot see: ${s.instruction}`);
    }
  }
});

// Capture waves 13c and 13d (#72, 2026-12-14 and 15): Power Automate's Turn on and Turn off left the command bar. The
// "..." menu holds an Enabled switch. Every step that switches the mail flow on says so, and carries the safety line
// (our demo flow was left on for 8 hours). No step asks for the old buttons; an older picture may still show one.
const SAFETY_LINE = 'Switch it off again straight after the test. A flow left on keeps watching your inbox, even overnight.';
test('every step that switches the mail flow on uses the Enabled switch and says to switch it off straight after', () => {
  const on = [];
  for (const f of readdirSync('src/content/labs').filter((x) => x.endsWith('.md'))) {
    const d = labData(f.replace(/\.md$/, ''));
    d.exercises.forEach((e, i) => e.steps.forEach((s, j) => {
      const at = `${d.slug} ${i + 1}.${j + 1}`;
      const asks = s.instruction.replace(/Our picture shows the older \{\{ui:sr-turn-o(?:n|ff)\}\} button/g, '');
      assert.doesNotMatch(asks, /\{\{ui:sr-turn-o(?:n|ff)\}\}/, `${at} asks for the old Turn on or Turn off button`);
      if (!isEnableStep(s.instruction) || !/mail flow|Triage mail|Switch the flow on/.test(s.instruction)) return;
      on.push(at);
      assert.ok(s.instruction.includes(SAFETY_LINE), `${at} carries the safety line`);
      assert.match(s.instruction, /\{\{ui:sr-flow-enabled\}\}/, `${at} names the Enabled switch`);
    }));
  }
  assert.deepEqual(on.sort(), ['autonomous-setup-import 5.2', 'autonomous-stop-and-rollback 2.5', 'autonomous-trigger 3.1', 'autonomous-trigger 4.1', 'foundations-solution-health 5.1', 'level-300-measure-and-scale 2.2']);
});

test('the release gate says "failed", never "blocker" (owner rule)', () => {
  const files = ['src/content/labs/foundations-pipelines.md', ...readdirSync('pack/bright-bikes/starter').filter((f) => f.startsWith('gate-')).map((f) => `pack/bright-bikes/starter/${f}`)];
  assert.ok(files.length >= 3, files.join(', '));
  for (const file of files) {
    const text = readFileSync(file, 'utf8');
    assert.doesNotMatch(text, /\bblock(?:er|ers|ing issue)s?\b/i, file);
    if (file.includes('gate-checklist')) assert.match(text, /\bfailed checks?\b/i, file);
  }
});

test('sorter: every email has one of the three outcomes, and each outcome is used', () => {
  const kinds = new Set(SORTER_EMAILS.map((e) => e.outcome));
  for (const e of SORTER_EMAILS) {
    assert.ok(e.outcome in OUTCOMES, e.id);
    assert.match(e.from, /@example\.com$|\.invalid$/, `${e.id} uses a fictional address`);
  }
  assert.deepEqual([...kinds].sort(), Object.keys(OUTCOMES).sort());
});

test('sorter: the trigger fires only for the exact tag, the Inbox, your own address and never a reply', () => {
  for (const e of SORTER_EMAILS) {
    // "runs" and "stopped" both start a run; "ignored" never does.
    assert.equal(triggerFires(e), e.outcome !== 'ignored', e.id);
  }
  assert.ok(SORTER_EMAILS.some((e) => /^RE: /.test(e.subject) && e.outcome === 'ignored'), 'a reply that would loop is in the game');
  assert.ok(!triggerFires({ from: TRIGGER.sender, folder: TRIGGER.folder, subject: `FW: ${TRIGGER.tag} Quote` }));
  assert.ok(!triggerFires({ from: TRIGGER.sender, folder: TRIGGER.folder, subject: `Automatic reply: ${TRIGGER.tag} Quote` }));
  assert.ok(!triggerFires({ from: 'sam.rivera@example.com', folder: TRIGGER.folder, subject: `${TRIGGER.tag} Quote` }));
});

test('no paper go-live: A1 proves the gates live before any step lets real mail reach the agent', () => {
  const fm = parse(/^---\r?\n([\s\S]*?)\r?\n---/.exec(readFileSync('src/content/labs/autonomous-trigger.md', 'utf8'))[1]);
  const verbs = fm.exercises.map((e) => e.verb);
  assert.deepEqual(verbs, ['Set', 'Guard', 'Prove', 'Switch', 'Stop']);
  const prove = fm.exercises[2].steps.map((s) => s.instruction).join(' ');
  assert.match(prove, /nobody@example\.invalid/);
  // Tester re-check: a reply sent while the From filter is nobody@example.invalid is skipped by the
  // sender rule, so it cannot prove the reply rule. The live reply check runs in the one-email window,
  // after the switch-on with your own address and before the switch-off (E5 did the same).
  assert.doesNotMatch(prove, /RE:/);
  const sw = fm.exercises[3].steps.map((s) => s.instruction);
  const on = sw.findIndex((t) => isEnableStep(t));
  const reply = sw.findIndex((t) => /RE:/.test(t));
  assert.ok(on >= 0 && reply > on, 'the live reply check comes after the real switch-on');
  assert.ok(!sw.slice(reply).some((t) => /\boff\b/i.test(t)), 'the flow is still on during the reply check');
  // Capture wave 13d (#72): the off control is now the Enabled switch under the "..." menu.
  assert.match(fm.exercises[4].steps[0].instruction, /^Switch the mail flow off\b[\s\S]*\{\{ui:sr-flow-enabled\}\}/, 'the Stop exercise switches it off first');
  // The first step that switches the workflow on is the gate check, not the real test.
  const enables = fm.exercises.flatMap((e, i) => e.steps.filter((s) => isEnableStep(s.instruction)).map(() => e.verb));
  assert.equal(enables[0], 'Prove');
  assert.ok(enables.includes('Switch'));
  // The real test ends with a resend that the claim must stop.
  assert.match(fm.exercises[3].steps.at(-1).instruction, /same email again/);
  // The trigger itself skips replies, and checks the sender.
  const set = fm.exercises[0].steps.map((s) => s.instruction).join(' ');
  assert.match(set, /From box to your own address/);
  assert.match(set, /pa-trigger-conditions.*RE:, FW:/s);
});

test('sorter: the score counts right answers only', () => {
  const all = Object.fromEntries(SORTER_EMAILS.map((e) => [e.id, e.outcome]));
  assert.equal(sorterScore(all), SORTER_EMAILS.length);
  assert.equal(sorterScore({ ...all, S2: 'runs' }), SORTER_EMAILS.length - 1);
  assert.equal(sorterScore({}), 0);
  assert.equal(sorterScore(undefined), 0);
});

test('route swap: every "# route-swap" mark in a lab has a row in the plan, and every row has a mark', () => {
  // docs/findings/route-swap-plan.md lists each step that moves to the standard route. Delete both when swapped.
  const dir = 'src/content/labs';
  const marks = readdirSync(dir).filter((f) => f.endsWith('.md'))
    .flatMap((f) => [...readFileSync(join(dir, f), 'utf8').matchAll(/^\s*# route-swap (RS-[A-Z0-9]+-(?:\d+\.\d+|meta)):/gm)].map((m) => m[1]));
  const plan = existsSync('docs/findings/route-swap-plan.md') ? readFileSync('docs/findings/route-swap-plan.md', 'utf8') : '';
  const rows = [...plan.matchAll(/^\| (RS-[A-Z0-9]+-(?:\d+\.\d+|meta)) \|/gm)].map((m) => m[1]);
  assert.equal(new Set(marks).size, marks.length, 'a mark is used twice');
  assert.deepEqual([...marks].sort(), [...rows].sort());
});
