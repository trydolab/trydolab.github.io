// Optional negative controls. Run from the repository root; no files are changed.
import { registerHooks } from 'node:module';
import { spawnSync } from 'node:child_process';

const story = 'data/skills-story.mjs', repair = 'data/try-one.mjs', progress = 'scripts/progress.ts';
const cases = [
  [repair, "out: 'Your bike is ready,'", "out: 'It might be ready,'", 'try-one repair:'],
  [repair, "in: 'We expect it to be ready", "in: 'We promise it will be ready", 'try-one repair:'],
  [repair, "why: 'Only the tyre is done.'", "why: ''", 'try-one repair:'],
  [repair, 'Practice only. Nothing was sent.', 'Your reply was sent.', 'try-one ending'],
  [story, 'n.old - n.run - n.check', 'n.old - n.run', "Max's numbers"],
  [story, ' - n.keepPerMonth / 4', '', "Max's numbers"],
  [story, '(n.build + n.test)', '(n.build)', "Max's numbers"],
  [story, 'Friday 11 December?', 'Friday 18 December?', 'the fixed mail'],
  [story, 'Part order CP-7731', 'Part order CP-7713', 'the fixed mail'],
  [progress, 'Object.keys(p.monday ?? {}).length) out.push', 'true) out.push', 'a Monday decision', 'phase13-tester'],
  [progress, 'if (l.quiz?.passed) { out.push', 'if (l.quiz?.passed) { out.unshift', 'a Monday decision', 'phase13-tester'],
];

const which = process.env.BB_PHASE13_MUTANT;
if (which !== undefined) {
  const [file, from, to] = cases[Number(which)];
  const target = new URL(`../src/${file}`, import.meta.url).href;
  registerHooks({ load(url, ctx, next) {
    const result = next(url, ctx);
    if (url !== target) return result;
    const source = Buffer.from(result.source).toString('utf8');
    if (source.split(from).length !== 2) throw new Error(`Not one mutation target: ${from}`);
    return { ...result, source: source.replace(from, to) };
  } });
} else {
  for (const [i, [, from, , name, suite = 'phase13']] of cases.entries()) {
    const args = ['--test', '--test-reporter=tap', `--test-name-pattern=${name}`, `scripts/audit/tests/${suite}.test.mjs`];
    const control = spawnSync(process.execPath, args, { encoding: 'utf8' });
    const changed = spawnSync(process.execPath, ['--import', import.meta.url, ...args], {
      env: { ...process.env, BB_PHASE13_MUTANT: String(i) }, encoding: 'utf8',
    });
    if (control.status !== 0 || !/^# pass 1$/m.test(control.stdout) || changed.status !== 1 || !changed.stdout.includes('ERR_ASSERTION')) {
      throw new Error(`Unverified ${from}:\n${control.stdout}\n${changed.stdout}\n${changed.stderr}`);
    }
    console.log(`Killed ${i + 1}: ${from} (${name})`);
  }
}
