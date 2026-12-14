import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseChangelog, codeSpans } from '../../../src/lib/changelog.mjs';

test('parseChangelog reads releases, groups and items', () => {
  const md = '# Changelog\n\nIntro line.\n\n## Unreleased\n\n### Added\n- One `a.yml` thing.\n- Two\n  more words.\n\n### Not done\n- Nothing published.\n';
  const out = parseChangelog(md);
  assert.deepEqual(out.intro, ['Intro line.']);
  assert.equal(out.releases.length, 1);
  assert.equal(out.releases[0].title, 'Unreleased');
  assert.deepEqual(out.releases[0].groups.map((g) => g.title), ['Added', 'Not done']);
  assert.deepEqual(out.releases[0].groups[0].items, ['One `a.yml` thing.', 'Two more words.']);
});

test('parseChangelog copes with Windows line ends and no groups', () => {
  const out = parseChangelog('## 1.0\r\n- Fix\r\nA note.\r\n');
  assert.deepEqual(out.releases[0].notes, ['Fix', 'A note.']);
});

test('codeSpans splits code and strips bold marks', () => {
  assert.deepEqual(codeSpans('Run `npm test` **now**'), [
    { code: false, text: 'Run ' },
    { code: true, text: 'npm test' },
    { code: false, text: ' now' },
  ]);
});
