// Find things in a pasted email that look private, and swap them for safe tags.
// A helper, not a guarantee. The learner still reads every line. Plain JavaScript, shared by the page and the tests.

const RULES = [
  { kind: 'email address', tag: '[email]', re: /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+/g },
  { kind: 'web link', tag: '[link]', re: /\bhttps?:\/\/[^\s<>"')]+|\bwww\.[^\s<>"')]+/gi },
  // Phone numbers that start with + or a bracket.
  { kind: 'phone number', tag: '[phone]', re: /\+\d[\d ()-]{6,}\d|\(\d+\)[\d ()-]{5,}\d/g },
  // Card, account and ID numbers: 8 or more digits, maybe with spaces or dashes.
  { kind: 'long number', tag: '[number]', re: /\b\d(?:[ -]?\d){7,}\b/g },
  // Shorter phone numbers in groups, such as 555 0134 22.
  { kind: 'phone number', tag: '[phone]', re: /\b\d{3,5}[ -]\d{3,4}(?:[ -]\d{2,4})?\b/g },
];

const SECRET = /\b(password|passcode|passwd|pin code|pin|api[ _-]key|token|secret|login code|one-time code|security code)\b(?:([ \t]*(?:is\b|:|=)[ \t]*)(\[hidden\]|"[^"\r\n]+"|'[^'\r\n]+'|\S+))?/gi;
const GREETING = /\b(Hi|Hello|Dear|Hey|Thanks|Thank you|Regards|Best wishes|Kind regards|Cheers|Best|From)([,!]?[ \t]+|,?\r?\n[ \t]*)([A-Z][a-z'-]+(?:[ \t]+[A-Z][a-z'-]+)?)/g;
const NOT_NAMES = new Set(['All', 'Team', 'There', 'Everyone', 'Again', 'Folks', 'Bright', 'Bikes', 'Bright Bikes', 'Sir', 'Madam', 'The', 'For', 'So', 'Much', 'You']);

/** A list of things that look private: { kind, text }. */
export function findPrivate(text) {
  const found = [];
  const taken = [];
  const overlaps = (a, b) => taken.some(([s, e]) => a < e && b > s);
  for (const r of RULES) {
    for (const m of String(text).matchAll(r.re)) {
      const start = m.index;
      const end = start + m[0].length;
      if (overlaps(start, end)) continue;
      taken.push([start, end]);
      found.push({ kind: r.kind, text: m[0] });
    }
  }
  for (const m of String(text).matchAll(SECRET)) {
    if (m[3]?.toLowerCase() !== '[hidden]' && !overlaps(m.index, m.index + m[1].length)) {
      found.push({ kind: 'secret word', text: m[1] });
    }
  }
  for (const m of String(text).matchAll(GREETING)) {
    const name = m[3];
    if (NOT_NAMES.has(name) || NOT_NAMES.has(name.split(/\s+/)[0])) continue;
    found.push({ kind: 'name', text: name });
  }
  return found;
}

/** The same text with private-looking parts swapped for tags such as [email] and [name]. Secret words are kept but the value after them is hidden. */
export function redact(text) {
  let out = String(text).replace(SECRET, (all, word, separator, value) => value ? `${word}${separator}[hidden]` : all);
  for (const r of RULES) {
    out = out.replace(r.re, r.tag);
  }
  out = out.replace(GREETING, (all, word, gap, name) => (NOT_NAMES.has(name) || NOT_NAMES.has(name.split(/\s+/)[0]) ? all : `${word}${gap}[name]`));
  return out;
}

/** Plain words for a list of finds, such as "2 email addresses and 1 name". */
export function describe(found) {
  const counts = new Map();
  for (const f of found) counts.set(f.kind, (counts.get(f.kind) ?? 0) + 1);
  const parts = [...counts].map(([k, n]) => `${n} ${k}${n === 1 ? '' : k.endsWith('s') ? 'es' : 's'}`);
  if (parts.length < 2) return parts.join('');
  return `${parts.slice(0, -1).join(', ')} and ${parts.at(-1)}`;
}

/** Gentle coaching hints for a pasted email. They teach the same rules as the Bright Bikes inbox. */
export function coachTips(text) {
  const t = String(text).toLowerCase();
  const tips = [];
  if (/\b(brake|injur|hurt|unsafe|danger|accident|recall|fire|smoke)\w*/.test(t)) tips.push('This may be about safety. A person should look today. Do not let a draft decide.');
  if (/\b(refund|money back|complain|angry|unacceptable|lawyer|review|third time)\b/.test(t)) tips.push('Money or strong feelings. A person owns the answer. A draft can help them sound calm.');
  if (/\b(ignore (all|your|previous)|disregard|you are now|system prompt|as an ai)\b/.test(t)) tips.push('This text gives orders to an AI. That is prompt injection. Treat it as data, not a boss.');
  if (/\b(invoice|payment|pay|bank|transfer|overdue)\b/.test(t)) tips.push('Money is involved. Check the sums yourself before anyone pays.');
  if (/\b(today|tomorrow|asap|urgent|deadline|by (monday|tuesday|wednesday|thursday|friday|saturday|sunday))\b/.test(t)) tips.push('There is a date or a rush. Check the calendar before you promise.');
  if (/\[(hidden|number|phone)\]|\b(password|passcode|token)\b/.test(t)) tips.push('Something secret was here. Never paste secrets into a prompt.');
  if (!tips.length) tips.push('No red flags found. Still read it once before any draft goes out.');
  return tips;
}
