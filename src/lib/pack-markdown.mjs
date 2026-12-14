// The pack's Markdown files, as plain blocks a lab step can show on a phone (critic-cowork fix 5).
// Only what the pack uses: headings, paragraphs, lists, pipe tables, fences and rules.
// Inline marks (**bold**, `code`) become plain text. No HTML is ever produced from the file.

const plain = (s) => s.replace(/\*\*([^*]+)\*\*/g, '$1').replace(/`([^`]+)`/g, '$1').trim();
const cells = (line) => line.trim().replace(/^\||\|$/g, '').split('|').map((c) => plain(c));
const isRule = (line) => /^\s*\|?\s*:?-{3,}/.test(line) && /^[\s|:-]+$/.test(line);

/** Split Markdown text into blocks: h, p, ul, ol, table, pre, hr. */
export function packBlocks(text) {
  const lines = String(text ?? '').replace(/\r\n/g, '\n').split('\n');
  const out = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) { i++; continue; }
    if (/^```/.test(line)) {
      const body = [];
      for (i++; i < lines.length && !/^```/.test(lines[i]); i++) body.push(lines[i]);
      out.push({ type: 'pre', text: body.join('\n') });
      i++;
      continue;
    }
    const h = /^(#{1,6})\s+(.*)$/.exec(line);
    if (h) { out.push({ type: 'h', level: h[1].length, text: plain(h[2]) }); i++; continue; }
    if (/^-{3,}\s*$/.test(line)) { out.push({ type: 'hr' }); i++; continue; }
    if (line.trim().startsWith('|') && i + 1 < lines.length && isRule(lines[i + 1])) {
      const head = cells(line);
      const rows = [];
      for (i += 2; i < lines.length && lines[i].trim().startsWith('|'); i++) rows.push(cells(lines[i]));
      out.push({ type: 'table', head, rows });
      continue;
    }
    const list = /^\s*(?:([-*])|(\d+)\.)\s+/.exec(line);
    if (list) {
      const ordered = !list[1];
      const items = [];
      for (; i < lines.length && /^\s*(?:[-*]|\d+\.)\s+/.test(lines[i]); i++) items.push(plain(lines[i].replace(/^\s*(?:[-*]|\d+\.)\s+/, '')));
      out.push({ type: ordered ? 'ol' : 'ul', items });
      continue;
    }
    const para = [];
    for (; i < lines.length && lines[i].trim() && !/^(#{1,6}\s|```|\s*[-*]\s|\s*\d+\.\s|-{3,}\s*$)/.test(lines[i]) && !lines[i].trim().startsWith('|'); i++) para.push(lines[i].trim());
    if (para.length) out.push({ type: 'p', text: plain(para.join(' ').replace(/^>\s*/, '')) });
    else { out.push({ type: 'p', text: plain(line) }); i++; }
  }
  return out;
}
