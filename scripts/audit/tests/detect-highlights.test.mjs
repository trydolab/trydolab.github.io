// The sidecar detector reads back the outlines and numbers that the capture tool burns in.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import sharp from 'sharp';
import { detect } from '../../detect-highlights.mjs';

/** The same drawing as run 4's highlightImage: 4 px orange outline, white halo, a numbered disc when there are two. */
async function picture(boxes, background = '#ffffff') {
  const shapes = boxes.flatMap((b, i) => [
    `<rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="6" fill="none" stroke="#FFFFFF" stroke-width="7"/>`,
    `<rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="6" fill="none" stroke="#E8590C" stroke-width="4"/>`,
    ...(boxes.length > 1 ? [
      `<circle cx="${b.x}" cy="${b.y}" r="14" fill="#E8590C" stroke="#FFFFFF" stroke-width="3"/>`,
      `<text x="${b.x}" y="${b.y + 6}" font-family="Segoe UI, Arial, sans-serif" font-size="17" font-weight="700" fill="#FFFFFF" text-anchor="middle">${i + 1}</text>`,
    ] : []),
  ]);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500"><rect width="800" height="500" fill="${background}"/><rect x="600" y="20" width="60" height="30" fill="#000"/>${shapes.join('')}</svg>`;
  const file = join(mkdtempSync(join(tmpdir(), 'hl-')), 'shot.webp');
  writeFileSync(file, await sharp(Buffer.from(svg)).webp({ quality: 85 }).toBuffer());
  return file;
}

test('one outline: its box in percent, number 1, and one black redaction box', async () => {
  const r = await detect(await picture([{ x: 100, y: 200, w: 300, h: 50 }]));
  assert.equal(r.boxes.length, 1);
  assert.equal(r.boxes[0].n, 1);
  const b = r.boxes[0].box;
  assert.ok(Math.abs(b.x - 12.5) < 0.6 && Math.abs(b.y - 40) < 0.8, JSON.stringify(b));
  assert.ok(Math.abs(b.width - 37.5) < 1 && Math.abs(b.height - 10) < 1.2, JSON.stringify(b));
  assert.equal(r.redactions, 1);
});

test('two outlines with discs, where disc 2 sits on outline 1: both are found and numbered by their digit', async () => {
  // Outline 2 starts on the bottom-right corner of outline 1, as the Send button does in the real captures.
  for (const bg of ['#ffffff', '#262626']) {
    const r = await detect(await picture([{ x: 120, y: 80, w: 500, h: 260 }, { x: 600, y: 330, w: 50, h: 50 }], bg));
    assert.deepEqual(r.boxes.map((x) => x.n), [1, 2], bg);
    assert.ok(Math.abs(r.boxes[0].box.x - 15) < 0.6 && Math.abs(r.boxes[1].box.x - 75) < 0.6, JSON.stringify(r.boxes));
  }
});
