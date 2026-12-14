// General-content rule. The labs are English only and name no country or customer context.
// The build fails when a tracked file contains a country-specific term, a locale code for it,
// or characters from its scripts. The patterns are built from fragments so this file does not
// itself contain the terms in clear text. This is the only file the rule allows.
import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import { extname, join } from 'node:path';
import { gunzipSync } from 'node:zlib';
import { unzipSync } from 'fflate';

export const RULE_FILE = 'scripts/audit/general-content.mjs';

const j = (...parts) => parts.join('');
const country = j('ja', 'pan');
const code = j('j', 'a');
const localeSegment = new RegExp(`(?:^|[/\\\\])${code}(?:[/\\\\]|$)`, 'i');

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const codes = Array.from({ length: 676 }, (_, n) =>
  String.fromCharCode(65 + Math.floor(n / 26), 65 + n % 26));
const regionNames = new Intl.DisplayNames('en', { type: 'region', fallback: 'none' });
const languageNames = new Intl.DisplayNames('en', { type: 'language', fallback: 'none' });
// Names that are also everyday lower-case English words ("polish the draft", "fine china").
// These match only when written as a name: Capitalised or ALL CAPS. Every other name matches in any case.
export const HOMOGRAPHS = new Set(['Afar', 'Chad', 'China', 'Ewe', 'Guinea', 'Jersey', 'Polish']);
const names = (values) => [...new Set(values.filter(Boolean))].sort((a, b) => b.length - a.length)
  .map(escapeRegex).join('|');
const regionList = codes.map((value) => regionNames.of(value)).filter((value) =>
  value && value !== 'Unknown Region' && value.toLowerCase() !== country);
const languageList = codes.map((value) => languageNames.of(value.toLowerCase())).filter((value) =>
  value && !['English', 'Latin', `${country[0].toUpperCase()}${country.slice(1)}ese`].includes(value));
const anyCase = (list) => names(list.filter((value) => !HOMOGRAPHS.has(value)));
const nameCase = (list) => names(list.filter((value) => HOMOGRAPHS.has(value)).flatMap((value) => [value, value.toUpperCase()]));
const word = (alternation, flags) => new RegExp(`(?<![\\p{L}\\p{N}_])(?:${alternation})(?![\\p{L}\\p{N}_])`, flags);

export const PATTERNS = [
  { name: 'country name', re: new RegExp(country, 'i') },
  { name: 'other country name', re: word(anyCase(regionList), 'iu') },
  { name: 'other country name', re: word(nameCase(regionList), 'u') },
  { name: 'other language name', re: word(anyCase(languageList), 'iu') },
  { name: 'other language name', re: word(nameCase(languageList), 'u') },
  { name: 'country variant', re: new RegExp(`\\b(?:${[j('nip', 'pon'), j('ni', 'hon'), j('han', 'ko'), j('y', 'en'), j('to', 'kyo'), j('osa', 'ka')].join('|')})\\b`, 'i') },
  { name: 'split country name', re: new RegExp(`\\b${[...country].join('[\\t\\r\\n ]*')}\\b`, 'i') },
  { name: 'language name', re: new RegExp(`\\b${j('ni', 'hon', 'go')}\\b`, 'i') },
  { name: 'register term', re: new RegExp(`\\b${j('kei', 'go')}\\b`, 'i') },
  { name: 'approval term', re: new RegExp(`\\b${j('rin', 'gi')}\\b`, 'i') },
  { name: 'reading aid term', re: new RegExp(`\\b${j('furi', 'gana')}\\b`, 'i') },
  { name: 'locale code', re: new RegExp(`\\b${code}[-_]${j('j', 'p')}\\b`, 'i') },
  { name: 'alternate English region tag', re: /\ben[-_](?!us\b)[a-z]{2}\b/i },
  { name: 'locale phrase', re: new RegExp(`\\b(?:${code}|${j('j', 'p')})[\\s-]+locale\\b`, 'i') },
  { name: 'lang attribute', re: /<[A-Za-z][^<>]*\s(?:xml:)?lang\s*=\s*(?:"(?!en(?:-US)?")[\w-]+"|'(?!en(?:-US)?')[\w-]+'|(?!en(?:-US)?(?=[\s/>]))[\w-]+(?=[\s/>]))/i },
  { name: 'HTML region tag', re: /<html\b[^<>]*\slang\s*=\s*(?:"(?!en")[\w-]+"|'(?!en')[\w-]+'|(?!en(?=[\s>]))[\w-]+(?=[\s>]))/i },
  { name: 'document language', re: /<(?:[\w-]+:)?language(?:\s[^<>]*)?>\s*(?!en(?:-US)?\s*<)[a-z]{2}(?:[-_][a-z]{2})?\s*</i },
  { name: 'alternate language link', re: new RegExp(`<[A-Za-z][^<>]*\\s${j('href', 'lang')}\\s*=`, 'i') },
  { name: 'locale value', re: /(?:^|[\s{,])["']?locale["']?\s*:\s*["']?(?!en(?:-US)?(?=["'\s,}\]]|$))[a-z]{2}(?:[-_][a-z]{2})?(?=["'\s,}\]]|$)/im },
  { name: 'locale key', re: new RegExp(`(?:^|[\\s{,])${code}\\s*:\\s*\\{`, 'im') },
  { name: 'locale route', re: new RegExp(`(?:^|[\\s(\`'"\\[])\\/${code}\\/`, 'im') },
  { name: 'locale file', re: new RegExp(`(?:\\.|^|[/\\\\])${code}\\.(?:ya?ml|json|mdx?|html|xml|svg)\\b`, 'i') },
  { name: 'alternate language feature', re: new RegExp(`\\b(?:${j('locali', '[sz]', 'ation')}|${j('language ', 'switcher')})\\b`, 'i') },
  { name: 'named customer context', re: /\b(?:[Pp]repared|[Ww]ritten|[Bb]uilt)\s+for\s+(?:[\p{Lu}][\p{L}\d'-]*\s+){1,6}(?:Corporation|Corp\.?|Ltd\.?|Inc\.?|LLC)\b/u },
  { name: 'non-Latin script', re: /[[\p{Letter}&&[^\p{Script_Extensions=Latin}\p{Script=Common}]]\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/v },
];

/** Names of the patterns found in a piece of text (file content or a file path). */
export function findRegional(text) {
  const views = [text];
  for (let i = 0; i < 3; i++) {
    const previous = views.at(-1);
    const decoded = previous
      .replace(/(?:%[\da-f]{2})+/gi, (part) => {
        try { return decodeURIComponent(part); } catch { return part; }
      })
      .replace(/\\u(?:\{([\da-f]{1,6})\}|([\da-f]{4}))|\\x([\da-f]{2})|&#(?:x([\da-f]+)|([0-9]+));?/gi,
        (raw, a, b, c, d, decimal) => {
          const value = Number.parseInt(decimal ?? a ?? b ?? c ?? d, decimal ? 10 : 16);
          return value <= 0x10ffff ? String.fromCodePoint(value) : raw;
        })
      .replace(/&(?:ZeroWidthSpace|zwnj|zwj);/g, '')
      .replace(/&(?:nbsp|Tab|NewLine);/g, ' ')
      .replace(/&quot;/g, '"').replace(/&apos;/g, "'")
      .replace(/&amp;/g, '&')
      .normalize('NFKC').replace(/\p{Cf}/gu, '');
    if (decoded === previous) break;
    views.push(decoded);
  }
  const rendered = views.at(-1).replace(/<\/?(?:text|tspan|span|b|i|em|strong|w:t|a:t)(?=[\s>])[^>]*>/gi, '');
  if (rendered !== views.at(-1)) views.push(rendered);
  // Invisible joiners and combining marks (CGJ, variation selectors, a stray dot above) can split a word.
  const unmarked = views.at(-1).normalize('NFD').replace(/\p{M}/gu, '');
  if (unmarked !== views.at(-1)) views.push(unmarked);
  const matches = [...new Set(PATTERNS.filter((p) => views.some((view) => p.re.test(view))).map((p) => p.name))];
  return matches.includes('country name') ? matches.filter((name) => name !== 'split country name') : matches;
}

const zipExtensions = new Set(['.zip', '.xlsx', '.docx', '.pptx', '.xlsm', '.docm', '.pptm']);
const mediaExtensions = new Set(['.png', '.webp', '.jpg', '.jpeg', '.gif', '.ico', '.woff', '.woff2', '.pdf', '.wasm']);
const pagefindBinary = new Set(['.pf_index', '.pf_meta', '.pagefind']);
const pagefindHeader = Buffer.from('pagefind_dcd');
const maxExpanded = 128 * 1024 * 1024;
const utf8 = new TextDecoder('utf-8', { fatal: true });

function decodeText(data) {
  const head = data.subarray(0, 256);
  const zeroesAt = (offset) => head.filter((byte, i) => byte === 0 && i % 2 === offset).length;
  for (const [encoding, first, second, offset] of [['utf-16le', 255, 254, 1], ['utf-16be', 254, 255, 0]]) {
    if ((head[0] === first && head[1] === second) ||
        (head.length >= 6 && head.length % 2 === 0 && zeroesAt(offset) >= head.length / 4 && zeroesAt(1 - offset) === 0)) {
      return new TextDecoder(encoding, { fatal: true }).decode(data);
    }
  }
  try { return utf8.decode(data); } catch { return Buffer.from(data).toString('latin1'); }
}

function* inspect(file, data, depth = 0, budget = { expanded: 0 }) {
  yield { file };
  if (!data) return;
  const extension = extname(file).toLowerCase();
  if (file === RULE_FILE) return;
  try {
    const zip = data[0] === 80 && data[1] === 75 && (data[2] === 3 || data[2] === 5);
    const gz = data[0] === 31 && data[1] === 139;
    if (zip || zipExtensions.has(extension) || gz) {
      if (depth >= 8) throw new Error('archive nesting limit exceeded');
      if (gz) {
        const expanded = gunzipSync(data, { maxOutputLength: Math.max(1, maxExpanded - budget.expanded) });
        budget.expanded += expanded.length;
        if (budget.expanded > maxExpanded) throw new Error('archive size limit exceeded');
        if (expanded.subarray(0, pagefindHeader.length).equals(pagefindHeader)) {
          // Search fragments hold text; the companion indexes and engine are binary.
          if (pagefindBinary.has(extension)) return;
          yield { file, text: decodeText(expanded.subarray(pagefindHeader.length)) };
          return;
        }
        yield* inspect(file, expanded, depth + 1, budget);
      } else {
        const entries = unzipSync(data, { filter(entry) {
          budget.expanded += entry.originalSize;
          if (budget.expanded > maxExpanded) throw new Error('archive size limit exceeded');
          return true;
        } });
        for (const [name, entry] of Object.entries(entries)) {
          yield* inspect(`${file}!/${name}`, entry, depth + 1, budget);
        }
      }
    } else if (!mediaExtensions.has(extension)) {
      yield { file, text: decodeText(data) };
    }
  } catch (error) {
    yield { file, error: `could not scan content: ${error.message}` };
  }
}

/** Findings for paths, decoded text and nested downloads. */
export function checkGeneralContent(files) {
  const out = [];
  for (const input of files) {
    for (const { file, text, error } of input.data ? inspect(input.file, input.data) : [input]) {
      const rule = 'general-content';
      if (error) { out.push({ level: 'error', rule, file, message: error }); continue; }
      if (file === RULE_FILE) continue;
      const hits = new Set(findRegional(file));
      if (localeSegment.test(file)) hits.add('locale path');
      if (text != null) {
        for (const part of text.split('\0')) for (const hit of findRegional(part)) hits.add(hit);
      }
      if (hits.size) {
        const message = `out-of-scope content: ${[...hits].join(', ')}. The labs are English only.`;
        if (!out.some((finding) => finding.file === file && finding.message === message)) {
          out.push({ level: 'error', rule, file, message });
        }
      }
    }
  }
  return out;
}

function readInput(file, path = file) {
  try { return { file, data: readFileSync(path) }; }
  catch (error) {
    return error.code === 'ENOENT' ? { file } : { file, error: `could not read file: ${error.message}` };
  }
}

export function builtFiles(directory, label = directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    const file = `${label}/${entry.name}`;
    return entry.isDirectory() ? builtFiles(path, file) : [readInput(file, path)];
  });
}

/** Every tracked (and new, not ignored) file, or null when git is unavailable. */
export function trackedFiles() {
  let list;
  try {
    const args = ['ls-files', '-z', '--cached', '--others', '--exclude-standard'];
    list = [...new Set(execFileSync('git', args, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }).split('\0').filter(Boolean))];
  } catch {
    return null;
  }
  return list.map((file) => readInput(file));
}
