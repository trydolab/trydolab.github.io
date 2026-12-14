import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

export const PACK_DIR = 'pack/bright-bikes';
export const CSV_NAME = 'sample-emails.csv';
export { LOG_COLUMNS } from '../../src/lib/triage-log.mjs';


export const draftNeedsHumanCheck = (status) => ['Approved', 'SentToSelf', 'Rejected'].includes(status);

/** @param {string} text */
export function parseEml(text) {
  const normal = text.replace(/\r\n/g, '\n');
  const split = normal.indexOf('\n\n');
  const head = normal.slice(0, split);
  const body = normal.slice(split + 2).replace(/\n+$/, '');
  /** @type {Record<string, string>} */
  const headers = {};
  for (const line of head.split('\n')) {
    const i = line.indexOf(':');
    if (i > 0) headers[line.slice(0, i).trim().toLowerCase()] = line.slice(i + 1).trim();
  }
  return { headers, body };
}

export function readEmails(root = PACK_DIR) {
  const dir = join(root, 'emails');
  return readdirSync(dir)
    .filter((f) => f.endsWith('.eml'))
    .sort()
    .map((file) => ({ file, ...parseEml(readFileSync(join(dir, file), 'utf8')) }));
}

export function csvCell(value) {
  const s = String(value ?? '');
  return /[",\n\r]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s;
}

export function toCsv(rows) {
  return rows.map((r) => r.map(csvCell).join(',')).join('\n') + '\n';
}

export function parseCsv(text) {
  const rows = [];
  let row = [];
  let cell = '';
  let quoted = false;
  const src = text.replace(/\r\n/g, '\n');
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (quoted) {
      if (c === '"' && src[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') quoted = false;
      else cell += c;
    } else if (c === '"') quoted = true;
    else if (c === ',') { row.push(cell); cell = ''; }
    else if (c === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; }
    else cell += c;
  }
  if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
  return rows;
}

export function emailsCsv(root = PACK_DIR) {
  const emails = readEmails(root);
  const rows = [['id', 'received', 'from', 'to', 'subject', 'body']];
  emails.forEach((e, i) => {
    rows.push([
      `E-${String(i + 1).padStart(2, '0')}`,
      new Date(e.headers.date).toISOString(),
      e.headers.from,
      e.headers.to,
      e.headers.subject,
      e.body,
    ]);
  });
  return toCsv(rows);
}
