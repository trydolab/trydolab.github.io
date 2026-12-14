// Optional negative controls for the journey-first front door. Module hooks change code in memory only.
// The checkout is never touched. Run: node scripts/test-phase16-mutants.mjs
// Each mutant must make exactly one named unit test in scripts/audit/tests/phase16.test.mjs fail.
import { registerHooks } from 'node:module';
import { spawnSync } from 'node:child_process';
import assert from 'node:assert/strict';

const J = 'src/lib/journeys.ts';
const P = 'src/lib/journey-progress.ts';
const mutations = [
  [J, 'minutes: sum(ready.filter((s) => !s.optional)),', 'minutes: sum(ready),', 'view: optional steps are counted apart', 'optional steps count in the journey time'],
  [J, 'Math.round((minutes / 60) * 2) / 2', 'Math.round(minutes / 60)', 'formatMinutes: plain', 'times lose their half hours'],
  [J, "${hash !== undefined ? `#${hash}` : ''}", '', 'withJourney keeps the path', 'the #step part of a link is dropped'],
  [J, 'prev: link(ready[index - 1])', 'prev: link(ready[index])', 'bar: a step shows its place', 'previous points at the same step'],
  [J, 'const after = item.n !== null ? ready[item.n] :', 'const after = item.n !== null ? ready[item.n - 1] :', 'bar: a practice or helper shows the step', 'a practice says next is the step it belongs to'],
  [J, "if (j.group === 'microsoft-365') {", 'if (false) {', 'validator: a Microsoft 365 journey must not need', 'retrieval and Cowork may ask for a solution'],
  [J, "else if (j.lines.join(' ').length > 140)", "else if (j.lines.join(' ').length > 1400)", 'validator: card lines stay short', 'card lines can grow without limit'],
  [J, 'if (s.soon !== undefined && !s.soon.trim())', 'if (false)', 'validator: a coming-soon step must say', 'coming soon can be blank'],
  [J, "if (!first || first.steps[0]?.kind !== 'practice' || first.steps[0] !== firstReady || !first.access.includes('no-sign-in'))", 'if (!first)', 'validator: the first journey starts with a no-sign-in practice', 'the five-minute first win can move'],
  [J, 'if (dupes.length) say', 'if (false) say', 'validator: a page listed twice', 'a page can be listed twice'],
  [J, "if (goal === 'tasks' && who === 'me') {", 'if (false) {', 'picker: a task just for you', 'a job for one person gets a full agent'],
  [P, 'exercises > 0 && ticks >= exercises', '(quizPassed || ticks >= exercises)', 'progress: a quiz pass alone is never done', 'a quiz pass alone counts as done'],
  [P, 'const done = required.length > 0 && required.every(', 'const done = required.length > 0 && tracked.every(', 'progress: optional steps never block done', 'an optional step blocks done'],
  ['src/lib/journeys-sidebar.ts', 'link: withJourney(s.href, v.journey.id)', 'link: s.href', 'sidebar: grouped by journey', 'menu steps lose their journey'],
  ['src/data/journeys.ts', "page: '/try-one/', minutes: 5", "page: '/try-one-old/', minutes: 5", 'journeys: the real data passes every rule', 'a step points at a page that is not built'],
  ['scripts/pwa/pwa.mjs', "if (path.endsWith('.html')) return true;", "if (path.endsWith('.html')) return !path.startsWith('journeys/');", 'precache: journey and desk pages', 'journey pages are not kept offline'],
  [J, "else if ((s.status === 'new') !== (s.soon !== undefined))", 'else if (false)', 'validator: status new means coming soon', 'a coming-soon step can claim it is built'],
  [J, "if (goal === 'auto' && answers.built === 'no') {", 'if (false) {', 'picker: the fourth question is asked only', 'a first-timer goes straight to the autonomous path'],
  [J, "if (journey === 'cowork-skills' && RANK[opens] >= RANK.m365) notes.push(PICK_WORDS.billing);", '', 'picker: a licence starts Cowork', 'Cowork billing is never mentioned'],
  [J, "if (journey === 'retrieval-agent' && RANK[opens] >= RANK.chat) notes.push(PICK_WORDS.agentBuilder);", '', 'picker: Copilot Chat users start the retrieval path', 'the Agent Builder check is skipped'],
  [J, '    start: ready[0] ?? null,', '    start: ready.find((s) => !s.optional) ?? ready[0] ?? null,', 'view: optional steps are counted apart', 'the start skips the build-it-yourself step'],
  [J, 'const ask = j.access.filter((a) => RANK[opens] < RANK[ACCESS_FROM[a]]);', 'const ask = [];', 'picker: nothing open leads with', 'no one is told what to ask IT for'],
  [J, "return lab ? !!labs[lab] && !labs[lab].sample && labs[lab].status !== 'retired' : pageExists(path);", 'return lab ? true : pageExists(path);', 'validator: a lab offered as a helper must be a real lab', 'a helper can point at a lab that does not exist'],
];

const which = process.env.BB_PHASE16_MUTANT;
if (which !== undefined) {
  const [file, from, to] = mutations[Number(which)];
  const target = new URL(`../${file}`, import.meta.url).href;
  registerHooks({ load(url, ctx, next) {
    const r = next(url, ctx);
    if (url !== target) return r;
    const source = Buffer.from(r.source).toString('utf8');
    assert.equal(source.split(from).length, 2, 'missing mutation target');
    return { ...r, source: source.replace(from, () => to) };
  } });
} else {
  const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  for (const [i, [, , , name, label]] of mutations.entries()) {
    const args = ['--test', '--test-reporter=tap', `--test-name-pattern=${escape(name)}`, 'scripts/audit/tests/phase16.test.mjs'];
    const control = spawnSync(process.execPath, args, { encoding: 'utf8' });
    const changed = spawnSync(process.execPath, ['--import', import.meta.url, ...args], {
      env: { ...process.env, BB_PHASE16_MUTANT: String(i) }, encoding: 'utf8',
    });
    assert.ok(control.status === 0 && /^# pass 1$/m.test(control.stdout), `control ${i}:\n${control.stdout}`);
    assert.ok(changed.status === 1 && changed.stdout.includes('ERR_ASSERTION') && !changed.stdout.includes('missing mutation target'), `mutant ${i}:\n${changed.stdout}`);
    console.log(`Killed ${i + 1}: ${label}`);
  }
  console.log(`All ${mutations.length} journey mutants were caught.`);
}
