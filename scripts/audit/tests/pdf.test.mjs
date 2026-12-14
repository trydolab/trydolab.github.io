import test from 'node:test';
import assert from 'node:assert/strict';
import { jpegToPdf } from '../../../src/lib/pdf.mjs';

const fakeJpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3, 0xff, 0xd9]);
const text = (bytes) => new TextDecoder('latin1').decode(bytes);

test('jpegToPdf makes a one-page PDF with a correct xref table', () => {
  const pdf = jpegToPdf(fakeJpeg, { width: 10, height: 7, title: 'My (test) cert' });
  const s = text(pdf);
  assert.ok(s.startsWith('%PDF-1.4\n'));
  assert.ok(s.trimEnd().endsWith('%%EOF'));
  assert.match(s, /\/Width 10 \/Height 7/);
  assert.match(s, /\/Length 9 >>/);
  assert.match(s, /\/Title \(My test cert\)/);

  const start = Number(s.match(/startxref\n(\d+)\n/)[1]);
  assert.ok(s.slice(start).startsWith('xref\n0 7\n'));
  const rows = s.slice(start).split('\n').slice(3, 9);
  rows.forEach((row, i) => {
    const at = Number(row.slice(0, 10));
    assert.ok(s.slice(at).startsWith(`${i + 1} 0 obj`), `object ${i + 1} offset`);
  });
});

test('jpegToPdf keeps the picture bytes untouched', () => {
  const pdf = jpegToPdf(fakeJpeg, { width: 1, height: 1 });
  const s = text(pdf);
  const at = s.indexOf('stream\n', s.indexOf('/DCTDecode')) + 'stream\n'.length;
  assert.deepEqual([...pdf.slice(at, at + fakeJpeg.length)], [...fakeJpeg]);
});
