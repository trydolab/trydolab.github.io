// Optional tester evidence. Run at the repo root with Node 22.15 or newer.
import { spawnSync } from 'node:child_process';
import { registerHooks } from 'node:module';

const cases = [
  ['practice-marks', 'return count;', 'return Object.values(ticks ?? {}).filter(Boolean).length;', 'marks from removed exercises'],
  ['practice-marks', 'i <= exercises', 'i < exercises', 'quiz pass plus every exercise'],
  ['practice-marks', '=== true', '!== undefined', 'marks from removed exercises'],
  ['glance', "allTicked ? 'done' : 'quiz'", "'done'", 'quiz pass alone'],
  ['glance', ' && !isBonus(r)', '', 'bonus does not certify'],
  ['cert-words', 'I passed the practice quiz for ${name}', 'I completed the course for ${name}', 'certificate words'],
  ['briefing', "FIELDS.some((f) => String(values[f.id] ?? '').trim())", 'GOALS.some(id => out[id])', 'example goals never mix'],
  ['briefing', 'personal && GOALS.includes(f.id)', 'false', 'example goals never mix'],
  ['step-help', 'return m ? m[1].toLowerCase() : null;', 'return null;', 'web address from the help'],
  ['step-help', "kind: 'new'", "kind: 'same'", 'same-chat or new-chat'],
];

const index = process.env.BB_PHASE11B_MUTANT;
if (index !== undefined) {
  const [file, from, to] = cases[Number(index)];
  const target = new URL(`../src/lib/${file}.mjs`, import.meta.url).href;
  registerHooks({
    load(url, context, next) {
      const result = next(url, context);
      if (url !== target) return result;
      const source = Buffer.from(result.source).toString('utf8');
      if (!source.includes(from)) throw new Error(`Missing mutation target in ${file}: ${from}`);
      return { ...result, source: source.replace(from, to) };
    },
  });
} else {
  for (const [i, [file, from, , test]] of cases.entries()) {
    const args = ['--test', '--test-reporter=tap', `--test-name-pattern=${test}`, 'scripts/audit/tests/phase11b.test.mjs'];
    const control = spawnSync(process.execPath, args, { encoding: 'utf8' });
    const mutant = spawnSync(process.execPath, ['--import', import.meta.url, ...args], {
      env: { ...process.env, BB_PHASE11B_MUTANT: String(i) }, encoding: 'utf8',
    });
    // Neither a missing test nor a module-load error counts as a killed mutant.
    const killed = control.status === 0 && /^# pass 1$/m.test(control.stdout.trimEnd())
      && mutant.status === 1 && /ERR_ASSERTION/.test(mutant.stdout);
    console.log(`${killed ? 'Killed' : 'Unverified'}: ${file} (${from}) - ${test}`);
    if (!killed) {
      console.error(control.error ?? control.stderr, mutant.error ?? mutant.stderr, mutant.stdout);
      process.exitCode = 1;
    }
  }
}
