// Optional tester evidence. Build once, then run: node scripts/test-phase12-mutants.mjs
import { spawnSync } from 'node:child_process';
import { readFileSync, readdirSync } from 'node:fs';
import { registerHooks } from 'node:module';

const data = 'data/practices.mjs';
const progress = 'scripts/progress.ts';
const cases = [
  [data, "id: 'top', right: true", "id: 'top', right: false", 'a sorted trick'],
  [data, 'Source: message 4.', 'Source: message 7.', 'a sorted trick'],
  [data, 'Parts cost extra only if needed.', 'Parts are included.', 'accepted quote'],
  [data, "right: 'change',", "right: 'yes',", 'right choice matches'],
  [data, "r.draft_status !== 'Rejected'", 'true', 'five sample rows'],
  [progress, 'return value === iso ? localDay(date) : null', 'return value === iso ? value : null', 'old backups'],
  [progress, 'PRACTICES.some((p) => p.id === id) &&', '', 'reject unknown names'],
  [progress, 'practiceDay(at) !== null', "typeof at === 'string'", 'reject unknown names'],
  [progress, '${x.receipt} (practice, no sign-in)', '${x.receipt}', 'practice points buy'],
  [progress, 'practices * 20', 'practices * 100', 'practice points buy'],
];

const index = process.env.BB_PHASE12_MUTANT;
if (index !== undefined) {
  const [file, from, to] = cases[Number(index)];
  const target = new URL(`../src/${file}`, import.meta.url).href;
  registerHooks({
    load(url, ctx, next) {
      const result = next(url, ctx);
      if (url !== target) return result;
      const source = Buffer.from(result.source).toString('utf8');
      if (!source.includes(from)) throw new Error(`Missing mutation target: ${from}`);
      return { ...result, source: source.replace(from, to) };
    },
  });
} else {
  for (const [i, [, from, , name]] of cases.entries()) {
    const suite = [3, 4].includes(i) ? 'phase12' : 'phase12-tester';
    const args = ['--test', '--test-reporter=tap', `--test-name-pattern=${name}`, `scripts/audit/tests/${suite}.test.mjs`];
    const control = spawnSync(process.execPath, args, { encoding: 'utf8' });
    const changed = spawnSync(process.execPath, ['--import', import.meta.url, ...args], {
      env: { ...process.env, BB_PHASE12_MUTANT: String(i) }, encoding: 'utf8',
    });
    if (control.status !== 0 || !/^# pass 1$/m.test(control.stdout) || changed.status !== 1 || !changed.stdout.includes('ERR_ASSERTION')) {
      throw new Error(`Unverified ${from}:\n${control.stdout}\n${changed.stdout}\n${changed.stderr}`);
    }
    console.log(`Killed: ${from} (${name})`);
  }

  // Reindex real built pages twice. Change only the beginner signpost, not the query or result list.
  const pagefind = await import('pagefind');
  const { chromium } = await import('playwright');
  const browser = await chromium.launch();
  try {
    for (const mutate of [false, true]) {
      const { index } = await pagefind.createIndex({});
      const files = readdirSync('dist', { recursive: true }).filter(s => s.endsWith('.html'));
      for (const name of files) {
        const path = name.replaceAll('\\', '/');
        let content = readFileSync(`dist/${path}`, 'utf8');
        if (mutate && path === 'try-one/index.html') {
          if (!content.includes('this beginner practice')) throw new Error('Missing beginner signpost');
          content = content.replace('this beginner practice', 'this practice');
        }
        const { errors } = await index.addHTMLFile({ sourcePath: path, content });
        if (errors.length) throw new Error(errors.join('\n'));
      }
      const assets = new Map((await index.getFiles()).files.map(f => [f.path, f.content]));
      const page = await browser.newPage({ serviceWorkers: 'block' });
      await page.route('**/*', route => {
        const path = new URL(route.request().url()).pathname;
        if (path === '/') return route.fulfill({ contentType: 'text/html', body: '<html lang="en"></html>' });
        const bytes = assets.get(path.replace(/^\/pagefind\//, ''));
        if (!bytes) return route.abort();
        return route.fulfill({ contentType: path.endsWith('.js') ? 'text/javascript' : 'application/octet-stream', body: Buffer.from(bytes) });
      });
      await page.goto(`http://127.0.0.1:${process.env.PW_PORT || 4475}/`);
      const first = await page.evaluate(async () => {
        const pf = await import('/pagefind/pagefind.js');
        return (await (await pf.search('beginner')).results[0].data()).url;
      });
      if ((first === '/try-one/') === mutate) throw new Error(`Unverified beginner search: ${first}`);
      console.log(`${mutate ? 'Killed' : 'Control'}: beginner search -> ${first}`);
      await page.close();
      await index.deleteIndex();
    }
  } finally {
    await browser.close();
    await pagefind.close();
  }
}
