import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { sizeOf, sizeOfFile } from '../../../src/lib/image-size.mjs';

const walk = (d) => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));

test('reads the real size of a picture that is not 16:9', () => {
  // Capture wave 10 deleted the last PNG capture (1518 x 1148). A 4:3 WebP capture takes its place, and a
  // PNG header keeps the PNG branch covered.
  assert.deepEqual(sizeOfFile('public/screenshots/agent-builder-check/r1-knowledge-settings.light.webp', null), { width: 1000, height: 750 });
  const png = Buffer.alloc(32);
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]).copy(png);
  png.writeUInt32BE(1518, 16);
  png.writeUInt32BE(1148, 20);
  assert.deepEqual(sizeOf(png), { width: 1518, height: 1148 });
});

test('reads SVG width and height, then viewBox, and falls back when unknown', () => {
  assert.deepEqual(sizeOf(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="640" height="480">')), { width: 640, height: 480 });
  assert.deepEqual(sizeOf(Buffer.from('<svg viewBox="0 0 1280 720">')), { width: 1280, height: 720 });
  assert.equal(sizeOf(Buffer.from('not a picture')), null);
  assert.deepEqual(sizeOfFile('public/screenshots/missing.png', { width: 1, height: 2 }), { width: 1, height: 2 });
});

test('every lab picture has a readable size', () => {
  // A capture's <stem>.json sidecar (its highlight boxes, site-ia.md E12) sits next to the picture. It is not a picture.
  for (const f of walk('public/screenshots').filter((x) => !x.endsWith('.json'))) {
    const s = sizeOfFile(f, null);
    assert.ok(s && s.width > 0 && s.height > 0, f);
  }
});
