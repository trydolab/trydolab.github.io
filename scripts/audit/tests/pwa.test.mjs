import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { shouldPrecache, urlFor, buildServiceWorker } from '../../pwa/pwa.mjs';

test('shouldPrecache keeps pages and assets, never search, the pack or big files', () => {
  assert.ok(shouldPrecache('index.html', 10));
  assert.ok(shouldPrecache('labs/l50/index.html', 10));
  assert.ok(shouldPrecache('_astro/page.abc.js', 10));
  assert.ok(shouldPrecache('_astro/font.woff2', 10));
  assert.ok(shouldPrecache('manifest.webmanifest', 10));
  assert.ok(!shouldPrecache('pack/bright-bikes.zip', 10));
  assert.ok(!shouldPrecache('pagefind/pagefind.js', 10));
  assert.ok(!shouldPrecache('sw.js', 10));
  assert.ok(!shouldPrecache('screenshots/a.webp', 10));
  assert.ok(!shouldPrecache('big/index.html', 5_000_000));
});

test('urlFor keeps the base and the trailing slash', () => {
  assert.equal(urlFor('/copilot-skills-labs', 'index.html'), '/copilot-skills-labs/');
  assert.equal(urlFor('/copilot-skills-labs/', 'labs/index.html'), '/copilot-skills-labs/labs/');
  assert.equal(urlFor('/', '_astro/a.js'), '/_astro/a.js');
});

test('buildServiceWorker writes a new version when a file changes', () => {
  const dir = mkdtempSync(join(tmpdir(), 'bb-sw-'));
  try {
    mkdirSync(join(dir, '_astro'));
    mkdirSync(join(dir, 'pagefind'));
    writeFileSync(join(dir, 'index.html'), '<h1>Hi</h1>');
    writeFileSync(join(dir, '_astro', 'a.js'), 'x');
    writeFileSync(join(dir, 'pagefind', 'pagefind.js'), 'x');
    const template = readFileSync(new URL('../../pwa/sw-template.js', import.meta.url), 'utf8');
    const one = buildServiceWorker({ dir, base: '/copilot-skills-labs', template });
    assert.deepEqual([...one.urls].sort(), ['/copilot-skills-labs/', '/copilot-skills-labs/_astro/a.js'].sort());
    assert.match(one.sw, /const BASE = "\/copilot-skills-labs\/";/);
    assert.doesNotMatch(one.sw, /__BB_/);
    writeFileSync(join(dir, 'index.html'), '<h1>Hello</h1>');
    const two = buildServiceWorker({ dir, base: '/copilot-skills-labs', template });
    assert.notEqual(one.version, two.version);
    const three = buildServiceWorker({ dir, base: '/copilot-skills-labs', template: `${template}\n// new worker code` });
    assert.notEqual(two.version, three.version);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
