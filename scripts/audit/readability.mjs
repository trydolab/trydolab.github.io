// Plain-language measurement. Flesch-Kincaid grade level with a small syllable heuristic.

export function countSyllables(word) {
  let w = word.toLowerCase().replace(/[^a-z]/g, '');
  if (!w) return 0;
  if (w.length <= 3) return 1;
  w = w.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '').replace(/^y/, '');
  const groups = w.match(/[aeiouy]{1,2}/g);
  return Math.max(1, groups ? groups.length : 1);
}

export function splitSentences(text) {
  return text
    .split(/(?<=[.!?])\s+|\n+/)
    .map((s) => s.trim())
    .filter((s) => /[A-Za-z]/.test(s));
}

export function wordsOf(sentence) {
  return sentence.match(/[A-Za-z][A-Za-z'’-]*/g) ?? [];
}

export function analyse(text) {
  const sentences = splitSentences(text);
  let words = 0;
  let syllables = 0;
  let longest = { words: 0, text: '' };
  for (const s of sentences) {
    const w = wordsOf(s);
    words += w.length;
    for (const x of w) syllables += countSyllables(x);
    if (w.length > longest.words) longest = { words: w.length, text: s };
  }
  if (!sentences.length || !words) return { sentences: 0, words: 0, grade: 0, avgWords: 0, longest };
  const grade = 0.39 * (words / sentences.length) + 11.8 * (syllables / words) - 15.59;
  return { sentences: sentences.length, words, grade: Math.round(grade * 10) / 10, avgWords: Math.round((words / sentences.length) * 10) / 10, longest };
}

/** Remove `{...}` expressions, including nested braces. */
function stripBraces(src) {
  let out = '';
  let depth = 0;
  for (const ch of src) {
    if (ch === '{') depth++;
    else if (ch === '}') depth = Math.max(0, depth - 1);
    else if (!depth) out += ch;
  }
  return out;
}

/** Turn an Astro page into plain sentences for scoring. Code, expressions and markup are dropped. */
export function astroToText(src) {
  const BLOCK = '\u0000';
  const body = stripBraces(
    src
      .replace(/\r\n/g, '\n')
      .replace(/^---\n[\s\S]*?\n---\n?/, '')
      .replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, '')
      .replace(/<!--[\s\S]*?-->/g, ''),
  )
    .replace(/<\/(?:p|li|h[1-6]|dt|dd|summary|legend|label|button|th|td|figcaption|pre)>/gi, BLOCK)
    .replace(/<[^>]*>/g, ' ')
    .replace(/&[a-z]+;/gi, ' ');
  return body
    .split(BLOCK)
    .map((s) => s.replace(/\s+/g, ' ').trim())
    .filter((s) => /[A-Za-z]/.test(s))
    .map((s) => (/[.!?:]$/.test(s) ? s : s + '.'))
    .join('\n');
}

/** Turn Markdown into plain sentences for scoring. Code, tables' separators and URLs are dropped. */
export function markdownToText(md) {
  return md
    .replace(/\r\n/g, '\n')
    .replace(/^---\n[\s\S]*?\n---\n?/, '')
    .replace(/^import .*$/gm, '')
    .replace(/```[\s\S]*?```/g, '')
    .replace(/`[^`]*`/g, 'x')
    .replace(/<[^>]+>/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/^\s*\|?\s*:?-{2,}.*$/gm, '')
    .split('\n')
    .map((line) => {
      if (/^\s*\|/.test(line)) {
        return line
          .split('|')
          .map((c) => c.trim())
          .filter(Boolean)
          .map((c) => (/[.!?]$/.test(c) ? c : c + '.'))
          .join('\n');
      }
      return line
        .replace(/^\s{0,3}#{1,6}\s+/, '')
        .replace(/^\s*(?:[-*+]|\d+\.)\s+/, '')
        .replace(/^\s*>\s?/, '')
        .replace(/[*_]{1,3}/g, '')
        .trim();
    })
    .map((line) => (line && !/[.!?:]$/.test(line) ? line + '.' : line))
    .join('\n');
}
