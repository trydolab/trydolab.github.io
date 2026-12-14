// The triage log contract. One source for the audit, the pack, the simulator and the self-check page.
// Plain JavaScript with no Node imports, so the browser can use it too.
import { COMPANY } from '../data/brand.mjs';

export const LOG_COLUMNS = [
  'id', 'received', 'from_role', 'subject', 'category', 'urgency',
  'draft_status', 'minutes_old_way', 'minutes_new_way', 'checked', 'notes',
];
export const CATEGORIES = [
  'Quote', 'Status', 'Supplier delay', 'Escalate', 'Admin', 'Other',
  'Finance check', 'Calendar', 'Safety', 'Needs clarification',
];
export const URGENCIES = ['Low', 'Normal', 'High'];
export const DRAFT_STATUSES = ['Draft', 'Approved', 'SentToSelf', 'Rejected', 'None'];
export const FROM_ROLES = ['Customer', 'Supplier', 'Staff', 'Partner', 'Unknown'];
export const SUBJECT_TAG = `[${COMPANY}]`;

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
  const src = text.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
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

const near = (value, list) => list.find((x) => x.toLowerCase() === String(value).trim().toLowerCase());

/**
 * Friendly checks for a triage log. Returns { ok, rows, problems, flags, notes }.
 * problems: things to fix in the file. flags: safety habits to look at. notes: fine, but worth knowing.
 * Each item is { row, column, message } in plain words. row is the line number in the file.
 * strict: true is used by the audit for the 200-row sample, where every minute must be filled in.
 */
export function checkLog(rows, { strict = false } = {}) {
  const problems = [];
  const flags = [];
  const notes = [];
  const add = (list, row, column, message) => list.push({ row, column, message });
  const data = rows.filter((r, i) => i === 0 || r.some((c) => c.trim() !== ''));
  if (!data.length) {
    add(problems, 1, '', 'The file is empty. Download the log again from the simulator.');
    return { ok: false, rows: 0, problems, notes };
  }
  const head = data[0].map((h) => h.trim());
  if (head.join(',') !== LOG_COLUMNS.join(',')) {
    const missing = LOG_COLUMNS.filter((c) => !head.includes(c));
    const extra = head.filter((c) => c && !LOG_COLUMNS.includes(c));
    if (missing.length) add(problems, 1, '', `The first row is missing: ${missing.join(', ')}.`);
    if (extra.length) add(problems, 1, '', `The first row has columns we do not know: ${extra.join(', ')}.`);
    if (!missing.length && !extra.length) add(problems, 1, '', 'The columns are in the wrong order.');
    add(problems, 1, '', `The first row must be exactly: ${LOG_COLUMNS.join(',')}`);
    return { ok: false, rows: data.length - 1, problems, notes };
  }
  const body = data.slice(1);
  if (!body.length) add(notes, 1, '', 'The log has only the header row. That is fine for a fresh log.');
  const ids = new Set();
  const sentUnchecked = [];
  let blankNew = 0;
  let blankOld = 0;
  body.forEach((r, i) => {
    const at = i + 2;
    if (r.length !== LOG_COLUMNS.length) {
      add(problems, at, '', `This row has ${r.length} cells. It needs ${LOG_COLUMNS.length}. Check for a stray comma.`);
      return;
    }
    const [id, received, role, subject, category, urgency, draft, oldWay, newWay, checked] = r;
    if (!/^T-\d{4}$/.test(id)) add(problems, at, 'id', `"${id}" is not a row id. Use T-0001, T-0002 and so on.`);
    else if (ids.has(id)) add(problems, at, 'id', `${id} is used twice. Each row needs its own id.`);
    ids.add(id);
    if (Number.isNaN(Date.parse(received))) add(problems, at, 'received', `"${received}" is not a date. Use a form like 2026-12-07T08:10Z.`);
    if (!FROM_ROLES.includes(role)) {
      const fix = near(role, FROM_ROLES);
      add(problems, at, 'from_role', fix ? `Write "${fix}" with a capital letter.` : `"${role}" is not a sender role. Use ${FROM_ROLES.join(', ')}.`);
    }
    if (!subject.startsWith(SUBJECT_TAG)) add(problems, at, 'subject', `The subject must start with ${SUBJECT_TAG}.`);
    if (!CATEGORIES.includes(category)) {
      const fix = near(category, CATEGORIES);
      add(problems, at, 'category', fix ? `Write "${fix}" exactly like that.` : `"${category}" is not a group we use. Pick one of the 10 groups.`);
    }
    if (!URGENCIES.includes(urgency)) {
      const fix = near(urgency, URGENCIES);
      add(problems, at, 'urgency', fix ? `Write "${fix}" with a capital letter.` : `"${urgency}" is not an urgency. Use Low, Normal or High.`);
    }
    if (!DRAFT_STATUSES.includes(draft)) add(problems, at, 'draft_status', `"${draft}" is not a draft status. Use ${DRAFT_STATUSES.join(', ')}.`);
    if (oldWay === '' && !strict) blankOld++;
    else if (!/^\d+$/.test(oldWay)) add(problems, at, 'minutes_old_way', `"${oldWay}" is not a whole number of minutes.`);
    if (newWay === '' && !strict) blankNew++;
    else if (!/^\d+$/.test(newWay)) add(problems, at, 'minutes_new_way', `"${newWay}" is not a whole number of minutes.`);
    if (!['Y', 'N'].includes(checked)) {
      add(problems, at, 'checked', ['y', 'n', 'yes', 'no'].includes(checked.trim().toLowerCase()) ? 'Write a capital Y or N.' : 'Write Y if a person checked it, or N if not.');
    }
    if (draft === 'SentToSelf' && checked === 'N') sentUnchecked.push(at);
  });
  if (sentUnchecked.length) {
    add(flags, sentUnchecked[0], 'checked', `${sentUnchecked.length} draft${sentUnchecked.length === 1 ? ' was' : 's were'} sent before a person checked. Rows: ${sentUnchecked.slice(0, 8).join(', ')}${sentUnchecked.length > 8 ? ' and more' : ''}. The file is fine. The habit is not.`);
  }
  if (blankOld) add(notes, 0, 'minutes_old_way', `${blankOld} row${blankOld === 1 ? ' has' : 's have'} no "by hand" minutes yet. That is fine. Fill them in when you time yourself.`);
  if (blankNew) add(notes, 0, 'minutes_new_way', `${blankNew} row${blankNew === 1 ? ' has' : 's have'} no "new way" minutes yet. That is fine. Fill them in when you time a helper.`);
  const unchecked = body.filter((r) => r[9] === 'N').length;
  if (unchecked) add(notes, 0, 'checked', `${unchecked} row${unchecked === 1 ? ' is' : 's are'} not checked by a person yet.`);
  return { ok: problems.length === 0, rows: body.length, problems, flags, notes };
}
