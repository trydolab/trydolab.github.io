import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { classifyStep, countPictures, listCaptures } from '../../lib/captures.mjs';
import { CHECKLIST_FILE, GAP_FILE, buildChecklist, buildGapReport } from '../../screenshot-report.mjs';
import { INTERNAL_ONLY } from '../../lib/public-export.mjs';

const shot = (extra) => ({ screenshot: { light: '/a.png', dark: '/b.png', alt: 'A real screen of the app.', ...extra } });

test('captures: every step lands in exactly one category', () => {
  assert.equal(classifyStep(shot({})), 'real');
  assert.equal(classifyStep(shot({ dark_status: 'dimmed' })), 'dimmed');
  assert.equal(classifyStep(shot({ dark_status: 'light-only' })), 'lightOnly');
  assert.equal(classifyStep(shot({ placeholder: true })), 'placeholder');
  assert.equal(classifyStep(shot({ placeholder: true, alt: 'Example card, not a screenshot. Five points.' })), 'example');
  assert.equal(classifyStep({ see: { kind: 'file' } }), 'file');
  assert.equal(classifyStep({ see: { kind: 'drawing' } }), 'drawing');
  assert.equal(classifyStep({}), 'missing');
});

test('captures: file cards and real pairs need no capture; dimmed needs only the dark file', () => {
  const c = countPictures({ exercises: [{ steps: [shot({}), { see: { kind: 'file' } }, shot({ dark_status: 'dimmed' }), { see: { kind: 'drawing' } }] }] });
  assert.equal(c.steps, 4);
  assert.equal(c.needs, 2);
  assert.equal(c.slots, 3);
});

test('captures: the gap report and the checklist match the labs', { skip: INTERNAL_ONLY }, () => {
  const caps = listCaptures();
  const read = (f) => readFileSync(f, 'utf8').replace(/\r\n/g, '\n');
  assert.equal(read(GAP_FILE), buildGapReport(caps), 'Run: npm run screens:report');
  assert.equal(read(CHECKLIST_FILE), buildChecklist(caps), 'Run: npm run screens:report');
});

/** Every file below dir, with forward slashes, relative to the repository. */
const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((d) => (d.isDirectory() ? walk(`${dir}/${d.name}`) : [`${dir}/${d.name}`]));

test('captures: no picture of a product screen sits in public/ unused, and no sidecar outlives its picture', () => {
  // A picture no page shows still ships and could go public without a reviewed privacy record (coordinator, 2026-12-14).
  const sourceFiles = walk('src').filter((f) => /\.(md|mdx|astro|ts|mjs|js|ya?ml)$/.test(f)).map((f) => readFileSync(f, 'utf8'));
  const sources = sourceFiles.join('\n');
  const files = walk('public/screenshots');
  const pictures = files.filter((f) => /\.(webp|png|jpe?g|gif|svg)$/i.test(f) && !/\/placeholder[.-]/.test(f));
  const stem = (f) => f.replace(/^public/, '').replace(/[.-](light|dark)\.(webp|png|svg)$/i, '').replace(/\.(webp|png|jpe?g|gif|svg)$/i, '');
  const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  // A path in full, or a component that joins its folder and a quoted stem name (FirstRunStrip).
  const used = (s) => new RegExp(`${esc(s)}([.-](light|dark))?\\.(webp|png|jpe?g|gif|svg)`).test(sources)
    || sourceFiles.some((t) => t.includes(s.slice(0, s.lastIndexOf('/'))) && new RegExp(`['"]${esc(s.split('/').pop())}['"]`).test(t));
  const unused = [...new Set(pictures.map(stem))].filter((s) => !used(s));
  assert.deepEqual(unused, [], 'Delete pictures no lab uses, with their sidecars');
  const stems = new Set(pictures.map(stem));
  const orphans = files.filter((f) => f.endsWith('.json') && !stems.has(f.replace(/^public/, '').replace(/\.json$/, '')));
  assert.deepEqual(orphans, [], 'A sidecar needs its picture');
});

test('captures: every picture of a product screen in public/ has its sidecar, whatever its file name', () => {
  // The audit's sidecar rule reads a step's *.light.webp. Older names (-light.webp, .png) slipped past it, so this
  // checks the files themselves (capture wave 10, #72). Our own pictures (site/) and drawn placeholders are not
  // product screens.
  const files = walk('public/screenshots');
  const stem = (f) => f.replace(/[.-](light|dark)\.(webp|png)$/i, '').replace(/\.(webp|png|jpe?g|gif)$/i, '');
  const product = files.filter((f) => /\.(webp|png|jpe?g|gif)$/i.test(f) && !f.startsWith('public/screenshots/site/'));
  const missing = [...new Set(product.map(stem))].filter((s) => !files.includes(`${s}.json`));
  assert.deepEqual(missing, [], 'Every product picture needs <stem>.json with its redaction counts');
});
