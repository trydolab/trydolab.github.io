// Optional negative controls for role lenses. Module hooks change code in memory only. The checkout is never touched.
// Run: node scripts/test-phase15a-mutants.mjs. Each mutant must make exactly one named unit test fail.
import { registerHooks } from 'node:module';
import { spawnSync } from 'node:child_process';
import assert from 'node:assert/strict';

const L = 'src/lib/lenses.mjs';
const mutations = [
  [L, 'first.has(item.id) || ', '', 'round: the first pick counts', 'the round counts the last pick'],
  [L, '[item.action, ...(item.alsoOk ?? [])]', '[item.action]', 'sort: alsoOk counts', 'alsoOk is ignored'],
  [L, '(example\\.com|[a-z0-9-]+\\.invalid)', '[a-z0-9.-]+', 'validator: a broken lens', 'a real address passes'],
  [L, "if (item?.trap === 'prompt-injection' && ", 'if (false && ', 'validator: the trap rules hold', 'the injection rule is dropped'],
  [L, "if (lens.id === 'owner') say", 'if (false) say', 'validator: edge cases', 'a lens can take the owner id'],
  [L, "['draft', 'question', 'human', 'refuse', 'archive']", "['draft', 'question', 'refuse', 'archive']", 'REPLY_IDS stays in step', 'REPLY_IDS out of step'],
  [L, '.filter((i) => rights.includes(i.id))', '.filter((i) => !rights.includes(i.id))', 'kept outcomes', 'kept outcomes for wrong items'],
  ['src/data/lenses/cfo.mjs', 'For 120 hours it is $480 too much.', 'For 120 hours it is $500 too much.', 'the three desks are CFO', 'a wrong sum in the data'],
  ['src/data/lenses/index.mjs', "if (deskId === 'owner') return", "if (deskId === 'shop') return", 'the picker keeps the shop owner first', 'the owner no longer goes home'],
  ['scripts/check-lens-answers.mjs', 'if (Number(plain(m.says)) !== value)', 'if (false)', 'answer check', 'the sum check is dropped'],
  [L, "includes(item?.trap) && also.length", "includes(item?.trap) && false", 'only safe alternatives', 'unsafe alternative can earn credit'],
  [L, "!t.firstMove.every((c) => typeof c?.right === 'boolean') || ", '', 'only safe alternatives', 'string flag accepted as a correct answer'],
  [L, ' || p.choice < 0', '', 'a pick outside', 'negative index consumes a turn'],
  [L, 'p.choice > 2', 'p.choice > 3', 'a pick outside', 'fourth option consumes a turn'],
  [L, '!Number.isInteger(p.choice)', "typeof p.choice !== 'number'", 'a pick outside', 'fractional index consumes a turn'],
  [L, 'Number(m.category) +', '2 * Number(m.category) +', 'each sort field', 'double credit for category'],
  [L, '+ Number(m.urgency)', '+ 0', 'each sort field', 'urgency earns nothing'],
  [L, '+ Number(m.action)', '+ Number(m.category)', 'each sort field', 'category substitutes for reply'],
  [L, 'items.length * 3', 'items.length * 2', 'each sort field', 'sort denominator loses a field'],
  [L, 'answered: first.size', 'answered: rights.length', 'round: the first pick counts', 'only correct picks count as answered'],
  [L, 'done: first.size === items.length', 'done: first.size > 0', 'round: the first pick counts', 'round completes after just one pick'],
];

const which = process.env.BB_PHASE15A_MUTANT;
if (which !== undefined) {
  const [file, from, to] = mutations[Number(which)];
  const target = new URL(`../${file}`, import.meta.url).href;
  registerHooks({ load(url, ctx, next) {
    const r = next(url, ctx);
    if (url !== target) return r;
    const source = Buffer.from(r.source).toString('utf8');
    assert.equal(source.split(from).length, 2, 'missing mutation target');
    return { ...r, source: source.replace(from, to) };
  } });
} else {
  for (const [i, [, , , name, label]] of mutations.entries()) {
    const args = ['--test', '--test-reporter=tap', `--test-name-pattern=${name}`, 'scripts/audit/tests/phase15a.test.mjs'];
    const control = spawnSync(process.execPath, args, { encoding: 'utf8' });
    const changed = spawnSync(process.execPath, ['--import', import.meta.url, ...args], {
      env: { ...process.env, BB_PHASE15A_MUTANT: String(i) }, encoding: 'utf8',
    });
    assert.ok(control.status === 0 && /^# pass 1$/m.test(control.stdout), `control ${i}:\n${control.stdout}`);
    assert.ok(changed.status === 1 && changed.stdout.includes('ERR_ASSERTION') && !changed.stdout.includes('missing mutation target'), `mutant ${i}:\n${changed.stdout}`);
    console.log(`Killed ${i + 1}: ${label}`);
  }
  console.log(`All ${mutations.length} role-lens mutants were caught.`);
}
