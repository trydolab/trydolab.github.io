// Glossary words in lab steps. The glossary page is the only list. This reads its table at build time.

const SKIP = new Set(['chat', 'cowork', 'app', 'approval', 'floor', 'ceiling', 'preview']);

/** Read the "Word | In plain words | What it really is" table. */
export function parseGlossary(md) {
  const rows = [];
  for (const line of String(md).replace(/\r\n/g, '\n').split('\n')) {
    const m = /^\|(.+)\|\s*$/.exec(line.trim());
    if (!m) continue;
    const cells = m[1].split('|').map((c) => c.trim());
    if (cells.length < 3 || /^-+$/.test(cells[0]) || cells[0] === 'Word') continue;
    rows.push({ word: cells[0], plain: cells[1], real: cells[2] });
  }
  return rows;
}

/** The words worth a pop-up in a step. Common words and unchecked rows are left out. */
export function stepTerms(rows) {
  return rows
    .filter((r) => !SKIP.has(r.word.toLowerCase()) && !/TO VERIFY/.test(`${r.plain} ${r.real}`))
    .sort((a, b) => b.word.length - a.word.length);
}

const TOKEN = /(\{\{ui:[a-z0-9-]+\}\})/;
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// A capital letter mid-sentence means a name, like "BB Triage helper". Names are left alone.
// A word right after such a capital is part of the name too, like "Untitled workflow".
const midCap = (word, before) => /^["'(]?[A-Z]/.test(word) && /[^\s.!?:]\s*$/.test(before);
const isName = (text, m) => {
  const before = text.slice(0, m.index);
  const prev = /(\S+)\s+$/.exec(before);
  return midCap(m[0], before) || (!!prev && midCap(prev[1], before.slice(0, prev.index)));
};

/**
 * Split step text into plain parts and glossary words. Only the first use of a word per `seen` set is marked.
 * UI label tokens are never marked. `expand` turns label tokens into their text.
 * @returns {({ text: string } | { text: string, term: { word: string, plain: string } })[]}
 */
export function markTerms(text, terms, seen = new Set(), expand = (t) => t) {
  const out = [];
  for (const part of String(text ?? '').split(TOKEN)) {
    if (!part) continue;
    if (TOKEN.test(part)) {
      out.push({ text: expand(part) });
      continue;
    }
    let rest = part;
    while (rest) {
      let best = null;
      for (const t of terms) {
        if (seen.has(t.word)) continue;
        const re = new RegExp(`(?<![\\w./@-])${esc(t.word)}s?(?![\\w-]|\\.\\w)`, 'gi');
        let m;
        while ((m = re.exec(rest)) && isName(rest, m)) {}
        if (m && (!best || m.index < best.m.index)) best = { m, t };
      }
      if (!best) {
        out.push({ text: rest });
        break;
      }
      if (best.m.index) out.push({ text: rest.slice(0, best.m.index) });
      out.push({ text: best.m[0], term: best.t });
      seen.add(best.t.word);
      rest = rest.slice(best.m.index + best.m[0].length);
    }
  }
  return out;
}
