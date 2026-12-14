// In-step help: say what a pack file is, show its text right in the step, and show the web address.
// Pure functions, so the node tests can check them.

/** One plain line per file type. "What is this file and what do I do with it." */
export const FILE_KIND = {
  zip: 'One download holding all the practice files. Open it to see them.',
  eml: 'A saved email. Read it as plain words, not in your mail app.',
  csv: 'A table file. Excel opens it. So does any text app.',
  md: 'Plain text notes. Any text app opens it.',
  xlsx: 'An Excel workbook. Excel opens it.',
};

/** Longest text we show in a step. Bigger files stay in the pack. */
export const MAX_INLINE = 8000;

const FILE = /(?<![\w/.-])((?:[\w-]+\/)?[\w-]+\.(eml|csv|md|xlsx))\b/g;

/**
 * Pack files a step asks you to open, copy or paste, in the order they appear.
 * `files` maps a pack path like "emails/01-quote.eml" to its text.
 * @returns {{ name: string, path: string, kind: string, text: string | null }[]}
 */
export function packFilesIn(instruction, files) {
  const text = String(instruction ?? '');
  if (!/\b(open|copy|paste)\b/i.test(text)) return [];
  const paths = Object.keys(files);
  const out = [];
  for (const m of text.matchAll(FILE)) {
    const name = m[1];
    const path = paths.find((p) => p === name || p.endsWith(`/${name}`));
    if (!path || out.some((f) => f.path === path)) continue;
    const body = files[path];
    const inline = m[2] !== 'xlsx' && typeof body === 'string' && body.length <= MAX_INLINE;
    out.push({ name, path, kind: FILE_KIND[m[2]], text: inline ? body.replace(/\r\n/g, '\n') : null });
  }
  return out;
}

const HOST = /\b((?:[a-z0-9-]+\.)+(?:cloud\.microsoft|microsoft\.com|office\.com))\b/i;

/** The first web address named in a step's help text, so it can sit in the step itself. */
export function webAddress(help) {
  const m = HOST.exec(String(help ?? ''));
  return m ? m[1].toLowerCase() : null;
}

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };

/**
 * The words on an example card SVG, one line each. Card frame lines are left out:
 * the title strip and the "not a real product screen" footer are already said in the caption.
 */
export function cardText(svg) {
  const out = [];
  for (const m of String(svg).matchAll(/<text\b[^>]*>([\s\S]*?)<\/text>/g)) {
    const line = m[1].replace(/<[^>]+>/g, '').replace(/&(#\d+|\w+);/g, (all, e) => e[0] === '#' ? String.fromCharCode(Number(e.slice(1))) : ENTITIES[e] ?? all).replace(/\s+/g, ' ').trim();
    if (!line || /^What you should see/i.test(line) || /not a real product screen/i.test(line)) continue;
    out.push(line);
  }
  return out;
}

/** One plain line for a step that keeps the chat or starts an empty one. Null when the step says neither. */
export function chatSwitch(instruction) {
  const t = String(instruction ?? '');
  if (/\b(fresh|new) chat\b/i.test(t)) return { kind: 'new', text: 'Start an empty chat. Copilot forgets what you pasted before. Paste only what this step says.' };
  if (/\bsame chat\b/i.test(t)) return { kind: 'same', text: 'Keep the chat you already have. Copilot still has what you pasted. Do not paste it again.' };
  return null;
}
