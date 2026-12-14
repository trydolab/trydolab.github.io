import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  parseStore,
  serialise,
  recordVote,
  findVote,
  summarise,
  toExport,
  notHelpfulUrl,
  suggestUrl,
  problemUrl,
  labFromPage,
  matchesFilter,
  tagId,
  isRecord,
  MAX_ITEMS,
} from '../../../src/lib/feedback.mjs';
import { SITE_NAME, DISCLAIMER, SHOW_PRODUCT_ICONS, PRODUCTS } from '../../../src/data/brand.mjs';

const REPO = 'https://github.com/example/repo';
const page = '/base/labs/level-50-see-it/';

test('a new vote replaces the old vote for the same page and step', () => {
  let items = recordVote([], { page, step: 'exercise-1-step-2', vote: 'yes', date: '2026-12-01' });
  items = recordVote(items, { page, step: 'exercise-1-step-2', vote: 'no', date: '2026-12-02' });
  items = recordVote(items, { page, step: '', vote: 'yes', date: '2026-12-02' });
  assert.equal(items.length, 2);
  assert.equal(findVote(items, page, 'exercise-1-step-2'), 'no');
  assert.equal(findVote(items, page), 'yes');
  assert.equal(findVote(items, '/other/'), null);
});

test('bad votes are refused and bad stored data is dropped', () => {
  assert.throws(() => recordVote([], { page, step: '', vote: 'maybe', date: '2026-12-01' }));
  assert.throws(() => recordVote([], { page: 'https://evil.invalid/', step: '', vote: 'yes', date: '2026-12-01' }));
  assert.deepEqual(parseStore('not json'), []);
  assert.deepEqual(parseStore('{"v":1,"items":null}'), []);
  const raw = JSON.stringify({ v: 1, items: [{ page, step: '', vote: 'yes', date: '2026-12-01', name: 'x' }, { page, vote: 'no' }] });
  assert.deepEqual(parseStore(raw), [{ page, step: '', vote: 'yes', date: '2026-12-01' }]);
});

test('stored votes round-trip and stay under the size cap', () => {
  let items = [];
  for (let i = 0; i < MAX_ITEMS + 20; i++) items = recordVote(items, { page: `/p${i}/`, step: '', vote: 'yes', date: '2026-12-01' });
  assert.equal(items.length, MAX_ITEMS);
  assert.deepEqual(parseStore(serialise(items)), items);
});

test('the summary counts votes per page, newest first', () => {
  const items = [
    { page: '/a/', step: '', vote: 'yes', date: '2026-12-01' },
    { page: '/a/', step: 's1', vote: 'no', date: '2026-12-03' },
    { page: '/b/', step: '', vote: 'no', date: '2026-12-02' },
  ];
  const s = summarise(items);
  assert.deepEqual([s.total, s.yes, s.no], [3, 1, 2]);
  assert.deepEqual(s.pages.map((p) => [p.page, p.yes, p.no, p.last]), [
    ['/a/', 1, 1, '2026-12-03'],
    ['/b/', 0, 1, '2026-12-02'],
  ]);
});

test('the export holds votes only, no personal data', () => {
  const items = [{ page, step: '', vote: 'no', date: '2026-12-01' }];
  const out = JSON.parse(toExport(items, new Date('2026-12-05T10:00:00Z')));
  assert.equal(out.exported, '2026-12-05');
  assert.deepEqual(out.items, items);
  assert.deepEqual(Object.keys(out).sort(), ['about', 'exported', 'items', 'version']);
});

test('the not-helpful link is prefilled with lab, step and date', () => {
  const u = new URL(notHelpfulUrl(REPO, { page, step: 'exercise-2-step-1', date: '2026-12-01' }));
  assert.equal(u.pathname, '/example/repo/issues/new');
  const q = u.searchParams;
  assert.equal(q.get('template'), 'page-feedback.yml');
  assert.equal(q.get('labels'), 'feedback,lab:level-50-see-it');
  assert.equal(q.get('step'), 'exercise-2-step-1');
  assert.equal(q.get('date'), '2026-12-01');
  assert.equal(q.get('page'), page);
  assert.match(q.get('title'), /level-50-see-it exercise-2-step-1/);
  const whole = new URL(notHelpfulUrl(REPO, { page: '/base/glossary/', date: '2026-12-01' })).searchParams;
  assert.equal(whole.get('labels'), 'feedback');
  assert.equal(whole.get('step'), 'whole page');
});

test('suggest and problem links point at the existing forms', () => {
  const s = new URL(suggestUrl(REPO + '/', { page, step: 'exercise-1-step-1' })).searchParams;
  assert.equal(s.get('template'), 'content-idea.yml');
  assert.match(s.get('idea'), /Step: exercise-1-step-1/);
  assert.equal(problemUrl(REPO + '/'), `${REPO}/issues/new/choose`);
  assert.equal(labFromPage('/base/labs/x-y/'), 'x-y');
  assert.equal(labFromPage('/base/labs/'), '');
});

test('card filters match level and tag, and empty means any', () => {
  const lab = { level: 200, tags: ['copilot-studio', 'outlook'] };
  assert.ok(matchesFilter(lab));
  assert.ok(matchesFilter(lab, { level: '200', tag: 'outlook' }));
  assert.ok(!matchesFilter(lab, { level: '50' }));
  assert.ok(!matchesFilter(lab, { tag: 'copilot-cowork' }));
  assert.equal(tagId('Copilot Studio'), 'copilot-studio');
});

test('brand settings keep icons off and the name free of a leading Microsoft mark', () => {
  assert.equal(SHOW_PRODUCT_ICONS, false);
  assert.ok(!/^microsoft/i.test(SITE_NAME));
  assert.ok(DISCLAIMER.startsWith(SITE_NAME));
  assert.match(DISCLAIMER, /not affiliated with/);
  assert.deepEqual(PRODUCTS, ['Microsoft Copilot', 'Copilot Cowork', 'Copilot Studio', 'Power Platform']);
  assert.ok(isRecord({ page: '/', step: '', vote: 'yes', date: '2026-01-01' }));
});

test('every issue form label is in the MAINTAINING.md table and lands in triage', async () => {
  const { readFileSync, readdirSync } = await import('node:fs');
  const doc = readFileSync('docs/MAINTAINING.md', 'utf8');
  const table = doc.slice(doc.indexOf('## Labels'), doc.indexOf('## Triage flow'));
  const known = new Set([...table.matchAll(/`([^`]+)`/g)].map((m) => m[1]));
  const dir = '.github/ISSUE_TEMPLATE';
  for (const f of readdirSync(dir).filter((n) => n.endsWith('.yml') && n !== 'config.yml')) {
    const line = readFileSync(`${dir}/${f}`, 'utf8').match(/^labels:\s*\[(.*)\]$/m);
    assert.ok(line, `${f} has a labels line`);
    const labels = [...line[1].matchAll(/"([^"]+)"/g)].map((m) => m[1]);
    assert.ok(labels.includes('status:triage'), `${f} adds status:triage`);
    for (const l of labels) assert.ok(known.has(l), `${f} label ${l} is in the Labels table`);
  }
  for (const m of doc.matchAll(/labelled `([^`]+)`/g)) {
    assert.ok(known.has(m[1]), `the doc names label ${m[1]} that is not in the Labels table`);
  }
  const url = new URL(notHelpfulUrl('https://github.com/o/r', { page: '/labs/x/', date: '2026-01-01' }));
  for (const l of url.searchParams.get('labels').split(',')) {
    assert.ok(known.has(l) || l.startsWith('lab:'), `link label ${l} is in the Labels table`);
  }
});
