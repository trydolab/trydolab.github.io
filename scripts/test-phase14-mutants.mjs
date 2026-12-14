// Optional negative controls. Module hooks and browser routes never change the checkout.
// Run with PW_PORT set to a preview of the current production build.
import { registerHooks } from 'node:module';
import { spawnSync } from 'node:child_process';
import assert from 'node:assert/strict';
import { chromium, devices } from 'playwright';
import { siteEnv } from './lib/site-env.mjs';

const p = 'scripts/progress.ts', m = 'lib/monday.mjs';
const mutations = [
  [p, 'day <= localDay()', 'true', 'recover optional'],
  [p, 'delete value.practice[key]', 'delete value.practice', 'recover optional'],
  [p, 'if (!isProgress(value)) return null', 'if (!isProgress(value)) return { progress: value, skipped }', 'recover optional'],
  [p, 'skipped++;', 'skipped += 2;', 'recover optional'],
  [p, 'value.practice[id] = practiceDay(at)!', 'value.practice[id] = at', 'old backups still load', 'phase14'],
  [p, 'p.practice?.[x.id]).length', 'p.practice?.[correctedKey(x.id)]).length', 'a corrected note earns', 'phase14'],
  [p, 'if (p.practice?.[correctedKey(x.id)]) out.push', 'if (false) out.push', 'a corrected note earns', 'phase14'],
  [m, "['Safety', 'Finance check', 'Escalate']", "['Finance check', 'Escalate']", 'every subset'],
  [m, '?? mails[0]', '?? mails.at(-1)', 'every subset'],
  [m, 'why: mail.why', 'why: set.lesson', 'every subset'],
  [m, "label: 'One rule I practised'", "label: 'One call I made'", 'every subset'],
];

const which = process.env.BB_PHASE14_MUTANT;
if (which !== undefined) {
  const [file, from, to] = mutations[Number(which)];
  const target = new URL(`../src/${file}`, import.meta.url).href;
  registerHooks({ load(url, ctx, next) {
    const r = next(url, ctx);
    if (url !== target) return r;
    const source = Buffer.from(r.source).toString('utf8');
    assert.equal(source.split(from).length, 2, 'missing mutation target');
    return { ...r, source: source.replace(from, to) };
  } });
} else {
  for (const [i, [, from, , name, suite = 'phase14-tester']] of mutations.entries()) {
    const args = ['--test', '--test-reporter=tap', `--test-name-pattern=${name}`, `scripts/audit/tests/${suite}.test.mjs`];
    const control = spawnSync(process.execPath, args, { encoding: 'utf8' });
    const changed = spawnSync(process.execPath, ['--import', import.meta.url, ...args], {
      env: { ...process.env, BB_PHASE14_MUTANT: String(i) }, encoding: 'utf8',
    });
    assert.ok(control.status === 0 && /^# pass 1$/m.test(control.stdout), control.stdout);
    assert.ok(changed.status === 1 && changed.stdout.includes('ERR_ASSERTION') && !changed.stdout.includes('missing mutation target'), changed.stdout);
    console.log(`Killed ${i + 1}: ${from}`);
  }
  assert.ok(process.env.PW_PORT, 'Set PW_PORT to your production preview.');
  const url = `http://127.0.0.1:${process.env.PW_PORT}${siteEnv().base}/try-one/`;
  const browser = await chromium.launch();
  try {
    for (const mutation of ['', 'open-diff', 'hidden-receipt']) {
      const page = await browser.newPage({ ...devices['Pixel 7'], serviceWorkers: 'block' });
      if (mutation) await page.route(url, async route => {
        const response = await route.fetch();
        const body = await response.text();
        const tag = mutation === 'open-diff' ? /<details\b[^>]*\bdata-t1-diff(?=[\s>])[^>]*>/g : /<div\b[^>]*\bdata-t1-receipt(?=[\s>])[^>]*>/g;
        assert.equal(body.match(tag)?.length, 1);
        await route.fulfill({ response, body: body.replace(tag, m => m.slice(0, -1) + (mutation === 'open-diff' ? ' open>' : ' hidden>')) });
      });
      await page.goto(url);
      for (const s of ['[data-choice=draft]', '[data-sentence=s2]', '[data-t1-replace]']) await page.locator(`${s} > summary`).click();
      const actual = [await page.locator('[data-t1-diff] ol').isVisible(), await page.locator('[data-t1-receipt]').isVisible()];
      const contract = () => assert.deepEqual(actual, [false, true], 'word list closed, receipt visible');
      if (mutation) assert.throws(contract, { code: 'ERR_ASSERTION', message: /word list closed, receipt visible/ });
      else contract();
      console.log(mutation ? `Killed: ${mutation}` : 'Pacing control passed');
      await page.close();
    }
  } finally { await browser.close(); }
}
