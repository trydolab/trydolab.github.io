// The Solution Explorer's sample data and gate rules (S3). Pure: no browser, no tenant.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { GATE_CHECKS, GATE_GROUPS, RESULT, applyFixes, compareVersions, effectiveValue, prefixProblem, runGate, simulateImport, winningLayer } from '../../../src/lib/solution-explorer.mjs';
import { GATE_FIXES, SAMPLES, SAMPLE_EXPORT, STAYS, TRAVELS, sampleById } from '../../../src/data/solution-explorer.mjs';

const desk = sampleById('request-desk');
const bikes = sampleById('bright-bikes');
const rightChoices = Object.fromEntries(Object.entries(GATE_FIXES).map(([id, f]) => [id, f.options.findIndex((o) => o.right)]));
const bindAll = (s, key) => Object.fromEntries(s.references.map((r) => [r.schema, key]));
const testKey = (s) => s.environments.find((e) => e.id === 'test').keys[0];

test('two samples: Request Desk Helper (rqd) and its Bright Bikes variant (bb)', () => {
  assert.deepEqual(SAMPLES.map((s) => [s.solution.display, s.publisher.display, s.publisher.prefix]), [
    ['Request Desk Helper', 'Request Desk Team', 'rqd'],
    ['Bright Bikes Inbox Triage', 'Bright Bikes', 'bb'],
  ]);
  assert.equal(bikes.variantOf, 'request-desk');
});

test('every schema name starts with its publisher prefix, and every prefix is valid', () => {
  for (const s of SAMPLES) {
    assert.equal(prefixProblem(s.publisher.prefix), null, s.id);
    const names = [...s.parts.map((p) => p.schema).filter(Boolean), ...s.references.map((r) => r.schema), ...s.variables.map((v) => v.schema)];
    for (const n of names) assert.ok(n.startsWith(`${s.publisher.prefix}_`), `${s.id}: ${n}`);
    for (const n of s.defaultPublisherNames) assert.ok(/^cr[a-z0-9]{3}_/.test(n), `${s.id}: ${n} is a default-publisher name`);
    assert.ok(s.publisher.choiceValuePrefix >= 10000 && s.publisher.choiceValuePrefix <= 99999);
  }
});

test('the prefix rule catches the CLI cases', () => {
  for (const bad of ['9bike', 'mscrmbb', 'b', 'toolongprefix', 'b-b']) assert.ok(prefixProblem(bad), bad);
  for (const good of ['rqd', 'bb', 'iecs01']) assert.equal(prefixProblem(good), null, good);
});

test('three rooms per sample: only dev is unmanaged and editable; values differ between rooms', () => {
  for (const s of SAMPLES) {
    assert.deepEqual(s.environments.map((e) => e.id), ['dev', 'test', 'prod']);
    assert.deepEqual(s.environments.map((e) => [e.state, e.editable]), [['Unmanaged', true], ['Managed', false], ['Managed', false]]);
    const differ = s.variables.some((v) => new Set(s.environments.map((e) => effectiveValue(v.default, e.values[v.schema]).value)).size > 1);
    assert.ok(differ, `${s.id}: at least one setting differs between rooms`);
    for (const e of s.environments) for (const r of s.references) assert.ok(e.keys.includes(e.bound[r.schema]), `${s.id} ${e.id}: ${r.schema} binds a key in its own room`);
  }
});

test('effective value: current beats default; with neither there is none', () => {
  assert.deepEqual(effectiveValue('500', '1000'), { value: '1000', from: 'current' });
  assert.deepEqual(effectiveValue('500', null), { value: '500', from: 'default' });
  assert.deepEqual(effectiveValue(null, ''), { value: null, from: 'none' });
  const limit = desk.variables.find((v) => v.schema === 'rqd_RequestDesk_SpendingLimit');
  assert.equal(effectiveValue(limit.default, desk.environments.find((e) => e.id === 'test').values[limit.schema]).value, '500');
});

test('pretend import: bind every key and set every value, and it works', () => {
  for (const s of SAMPLES) {
    const values = Object.fromEntries(s.variables.map((v) => [v.schema, v.default ? '' : 'a test value']));
    const r = simulateImport(s, { bindings: bindAll(s, testKey(s)), values });
    assert.equal(r.outcome, RESULT.passed, r.lines.join('\n'));
    assert.ok(r.effective.every((e) => e.value !== null));
  }
});

test('pretend import: skip one key and it fails, naming what stays off', () => {
  const bindings = bindAll(desk, testKey(desk));
  bindings.rqd_RequestDesk_Excel_RequestLog = '';
  const r = simulateImport(desk, { bindings, values: { rqd_RequestDesk_LogFileLocation: 'x', rqd_RequestDesk_ApproverAddress: 'you@example.com' } });
  assert.equal(r.outcome, RESULT.failed);
  assert.match(r.problems.join(' '), /Request Desk - Excel - Request Log found no Excel Online \(Business\) key in test[\s\S]*Request Desk - Log Request cannot run/);
});

test('pretend import: the default is filled in, and keeping it sets no current value', () => {
  const r = simulateImport(desk, { bindings: bindAll(desk, testKey(desk)), values: { rqd_RequestDesk_SpendingLimit: '500', rqd_RequestDesk_LogFileLocation: 'x', rqd_RequestDesk_ApproverAddress: 'you@example.com' } });
  assert.equal(r.outcome, RESULT.passed);
  assert.deepEqual(r.effective.find((e) => e.schema === 'rqd_RequestDesk_SpendingLimit'), { schema: 'rqd_RequestDesk_SpendingLimit', display: 'Request Desk - Spending Limit', default: '500', current: null, value: '500', from: 'default' });
  assert.match(r.lines.join(' '), /arrived in the state you exported it in/);
  assert.doesNotMatch(r.lines.join(' '), /turned the workflows on/);
});

test('pretend import: dev values overwrite a value set for test', () => {
  const r = simulateImport(desk, { bindings: bindAll(desk, testKey(desk)), values: { rqd_RequestDesk_SpendingLimit: '750' }, carryDevValues: true });
  assert.equal(r.effective.find((e) => e.schema === 'rqd_RequestDesk_SpendingLimit').value, '50');
  assert.match(r.warnings.join(' '), /overwrote test's value/);
});

test('pretend import: skip a value with no default and the first run fails', () => {
  const r = simulateImport(desk, { bindings: bindAll(desk, testKey(desk)), values: { rqd_RequestDesk_LogFileLocation: 'x' } });
  assert.equal(r.outcome, RESULT.failed);
  assert.match(r.problems.join(' '), /Approver Address has no value and no default/);
});

test('pretend import: a dev key from another room is refused; a personal key warns', () => {
  const values = { rqd_RequestDesk_LogFileLocation: 'x', rqd_RequestDesk_ApproverAddress: 'you@example.com' };
  assert.equal(simulateImport(desk, { bindings: bindAll(desk, 'Your own account (dev)'), values }).outcome, RESULT.failed);
  const own = simulateImport(desk, { bindings: bindAll(desk, 'Your own account (test)'), values });
  assert.equal(own.outcome, RESULT.passed);
  assert.match(own.warnings.join(' '), /personal key/);
});

test('pretend import: dev values carried in the export fail, even though nothing asked', () => {
  const r = simulateImport(desk, { bindings: bindAll(desk, testKey(desk)), carryDevValues: true });
  assert.equal(r.outcome, RESULT.failed);
  assert.equal(r.effective.find((e) => e.schema === 'rqd_RequestDesk_SpendingLimit').value, '50');
  assert.ok(r.effective.every((e) => e.from === 'dev'));
});

test('pretend import: a number note needs a number; the Draft Only safety note must stay Yes', () => {
  const deskValues = { rqd_RequestDesk_LogFileLocation: 'x', rqd_RequestDesk_ApproverAddress: 'you@example.com' };
  const words = simulateImport(desk, { bindings: bindAll(desk, testKey(desk)), values: { ...deskValues, rqd_RequestDesk_SpendingLimit: 'abc' } });
  assert.equal(words.outcome, RESULT.failed);
  assert.match(words.problems.join(' '), /Spending Limit needs a number/);
  assert.equal(simulateImport(desk, { bindings: bindAll(desk, testKey(desk)), values: { ...deskValues, rqd_RequestDesk_SpendingLimit: '1,000' } }).outcome, RESULT.passed);
  const bikesValues = (draft) => ({ bb_BrightBikes_TriageLogLocation: 'Triage log - test copy', bb_BrightBikes_DraftOnly: draft });
  const send = simulateImport(bikes, { bindings: bindAll(bikes, testKey(bikes)), values: bikesValues('No') });
  assert.equal(send.outcome, RESULT.failed);
  assert.match(send.problems.join(' '), /send mail with no check/);
  assert.match(simulateImport(bikes, { bindings: bindAll(bikes, testKey(bikes)), values: bikesValues('maybe') }).problems.join(' '), /needs Yes or No/);
  assert.equal(simulateImport(bikes, { bindings: bindAll(bikes, testKey(bikes)), values: bikesValues('yes') }).outcome, RESULT.passed);
});

test('layers: top wins, and the top one is the unmanaged edit', () => {
  for (const s of SAMPLES) {
    // A part your publisher made has your managed solution as its base, not a system layer.
    assert.deepEqual(s.layers.stack.map((l) => l.kind), ['Unmanaged', 'Managed']);
    assert.equal(winningLayer(s.layers.stack).layer.kind, 'Unmanaged');
    assert.equal(winningLayer(s.layers.stack.slice(1)).layer.kind, 'Managed');
  }
});

test('the gate: the 20 checks from F12, in five groups, numbered 1 to 20', () => {
  assert.deepEqual(GATE_CHECKS.map((c) => c.id), Array.from({ length: 20 }, (_, i) => i + 1));
  assert.deepEqual(GATE_GROUPS, ['Ownership and names', 'What is in the box', 'Keys and settings', 'Safety', 'Release and run']);
  // Our own practice is labelled as a team rule, never shown as a platform rule.
  assert.deepEqual(GATE_CHECKS.filter((c) => c.title.includes('(team rule)')).map((c) => c.id), [6, 13, 16]);
});

test('the gate: the sample export fails exactly checks 8, 9 and 11', () => {
  const g = runGate(SAMPLE_EXPORT);
  assert.deepEqual(g.results.filter((r) => r.status === RESULT.failed).map((r) => r.id), [8, 9, 11]);
  assert.equal(g.passed, 17);
  assert.equal(g.ready, false);
  assert.match(g.verdict, /3 checks failed\. Each one must be fixed/);
});

test('the gate: the three right fixes pass every check; wrong fixes change nothing', () => {
  const fixed = runGate(applyFixes(SAMPLE_EXPORT, GATE_FIXES, rightChoices));
  assert.equal(fixed.failed, 0);
  assert.equal(fixed.ready, true);
  for (const [id, f] of Object.entries(GATE_FIXES)) {
    assert.equal(f.options.filter((o) => o.right).length, 1, `check ${id} has one right fix`);
    f.options.forEach((o, i) => {
      if (o.right) return;
      assert.deepEqual(runGate(applyFixes(SAMPLE_EXPORT, GATE_FIXES, { [id]: i })).results, runGate(SAMPLE_EXPORT).results);
    });
  }
  // Fixing one check fixes only that check.
  assert.deepEqual(runGate(applyFixes(SAMPLE_EXPORT, GATE_FIXES, { 9: rightChoices[9] })).results.filter((r) => r.status === 'failed').map((r) => r.id), [8, 11]);
  // The sample export itself is never changed.
  assert.equal(runGate(SAMPLE_EXPORT).failed, 3);
});

test('the gate is deterministic and fails closed', () => {
  assert.deepEqual(runGate(SAMPLE_EXPORT), runGate(structuredClone(SAMPLE_EXPORT)));
  const broken = runGate({ solution: SAMPLE_EXPORT.solution, components: [] });
  assert.ok(broken.failed > 0);
  assert.ok(broken.results.every((r) => r.status === RESULT.passed || r.status === RESULT.failed));
});

test('the gate catches the classic mistakes', () => {
  const fail = (patch) => runGate({ ...structuredClone(SAMPLE_EXPORT), ...patch }).results.filter((r) => r.status === 'failed').map((r) => r.id);
  assert.ok(fail({ publisher: { display: 'CDS Default Publisher', name: 'DefaultPublisherorg1', prefix: 'cr8a1' } }).includes(2));
  assert.ok(fail({ solution: { ...SAMPLE_EXPORT.solution, display: 'Copy of Request Desk Helper (1)' } }).includes(3));
  assert.ok(fail({ solution: { ...SAMPLE_EXPORT.solution, version: '1.0.0.2' } }).includes(4));
  assert.ok(fail({ components: [...SAMPLE_EXPORT.components, { kind: 'Agent', display: 'Second Helper', schema: 'rqd_Second' }] }).includes(6));
  assert.ok(fail({ dataPolicy: { oneGroupInEveryTarget: true, http: true, customConnector: false } }).includes(13));
  assert.ok(fail({ personApproves: false }).includes(12));
});

test('results say "passed" or "failed", never "blocker"', () => {
  for (const f of ['src/lib/solution-explorer.mjs', 'src/data/solution-explorer.mjs', 'src/components/explorer/Explorer.astro', 'src/scripts/explorer.ts']) {
    assert.doesNotMatch(readFileSync(f, 'utf8'), /blocker/i, f);
  }
  assert.deepEqual(Object.values(RESULT), ['passed', 'failed']);
});

test('made-up data only: addresses end in example.com', () => {
  const text = JSON.stringify({ SAMPLES, SAMPLE_EXPORT, TRAVELS, STAYS });
  for (const m of text.matchAll(/[\w.+-]+@([\w-]+(?:\.[\w-]+)+)/g)) assert.equal(m[1], 'example.com', m[0]);
});
