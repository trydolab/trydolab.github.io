import { test } from 'node:test';
import assert from 'node:assert/strict';
import { zipSync, strToU8 } from 'fflate';
import { checkWithheld, WITHHELD_DIR } from '../withheld.mjs';

test('withheld: the benchmark folder fails when it exists', () => {
  const out = checkWithheld([], { dirExists: true });
  assert.equal(out.length, 1);
  assert.equal(out[0].file, WITHHELD_DIR);
});

test('withheld: benchmark pictures fail in the tree and inside a download', () => {
  const zip = zipSync({ 'kit/img/benchmark/a.jpg': strToU8('x'), 'kit/readme.md': strToU8('ok') });
  const out = checkWithheld([
    { file: 'docs/findings/img/benchmark/mcs-labs-home-desktop-light.jpg' },
    { file: 'public/downloads/kit.zip', data: zip },
    { file: 'public/screenshots/level-50/step-1-light.png' },
  ], { dirExists: false });
  assert.deepEqual(out.map((f) => f.file), [
    'docs/findings/img/benchmark/mcs-labs-home-desktop-light.jpg',
    'public/downloads/kit.zip!/kit/img/benchmark/a.jpg',
  ]);
});

test('withheld: the repository itself has no benchmark pictures', () => {
  assert.deepEqual(checkWithheld([]), []);
});
