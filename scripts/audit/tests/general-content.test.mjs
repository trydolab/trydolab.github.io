import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gzipSync, strToU8, unzipSync, zipSync } from 'fflate';
import { checkGeneralContent, findRegional, RULE_FILE, trackedFiles } from '../general-content.mjs';

// Built from fragments so this test file passes the rule it tests.
const j = (...parts) => parts.join('');
const country = j('Ja', 'pan');
const code = j('j', 'a');

test('general-content: flags the country name and its adjective in any case', () => {
  assert.deepEqual(findRegional(`Made for ${country}.`), ['country name']);
  assert.deepEqual(findRegional(`${country.toUpperCase()}ESE labels`), ['country name']);
});

test('general-content: flags culture terms only as whole words', () => {
  assert.ok(findRegional(`Write in ${j('kei', 'go')}.`).includes('register term'));
  assert.ok(findRegional(`A ${j('rin', 'gi')} form.`).includes('approval term'));
  assert.ok(findRegional(`Add ${j('furi', 'gana')}.`).includes('reading aid term'));
  assert.ok(findRegional(`${j('Ni', 'hon', 'go')} page`).includes('language name'));
  assert.deepEqual(findRegional('A boat was late bringing the parts.'), []);
});

test('general-content: flags locale scaffolding but not ordinary words', () => {
  assert.ok(findRegional(`locale: ${code}-${j('J', 'P')}`).includes('locale code'));
  assert.ok(findRegional(`the ${code} locale`).includes('locale phrase'));
  assert.ok(findRegional(`<html lang="${code}">`).includes('lang attribute'));
  assert.ok(findRegional(`  ${code}: { label: 'x' },`).includes('locale key'));
  assert.ok(findRegional(`goto(\`/${code}/safety/\`)`).includes('locale route'));
  assert.ok(findRegional(`src/data/ui-labels.${code}.yml`).includes('locale file'));
  assert.deepEqual(findRegional(`locale: en-US, lang="en", jam, ninja, Jason, sha512-ab/${code}/cd`), []);
});

test('general-content: flags kana and ideographs', () => {
  for (const cp of [0x3042, 0x30a2, 0x65e5, 0xff71, 0x20000, 0x041F]) {
    assert.deepEqual(findRegional(`x${String.fromCodePoint(cp)}y`), ['non-Latin script']);
  }
  assert.deepEqual(findRegional('Caf\u00e9 \u2014 \u00a3 \u2713'), []);
});

test('general-content: errors name the file, check file names and skip only the rule file', () => {
  const found = checkGeneralContent([
    { file: 'docs/a.md', text: `See ${country}.` },
    { file: `src/data/ui-labels.${code}.yml`, text: 'labels: []' },
    { file: 'public/x.png', text: `\u0000${country}` },
    { file: RULE_FILE, text: country },
    { file: 'docs/ok.md', text: 'Bright Bikes is a bike shop.' },
  ]);
  assert.deepEqual(found.map((x) => [x.level, x.rule, x.file]), [
    ['error', 'general-content', 'docs/a.md'],
    ['error', 'general-content', `src/data/ui-labels.${code}.yml`],
    ['error', 'general-content', 'public/x.png'],
  ]);
});

test('general-content: checks encodings and words split by markup', () => {
  const [first, ...rest] = country;
  const tail = rest.join('');
  const escape = String.fromCharCode(92);
  const unapproved = String.fromCharCode(0xFF2A, 0xFF41, 0xFF50, 0xFF41, 0xFF4E);
  const fixtures = new Map([
    ['wide.txt', Buffer.from(country, 'utf16le')],
    ['wide-with-marker.txt', Buffer.concat([Buffer.from([254, 255]), Buffer.from(country, 'utf16le').swap16()])],
    ['stamp.txt', Buffer.from(`\uFEFF${country}`)],
    ['uri.txt', strToU8(Array.from(country, (c) => '%' + c.charCodeAt(0).toString(16)).join(''))],
    ['theme.svg', strToU8(`<text>&amp;#${first.charCodeAt(0)};${tail}</text>`)],
    ['mapping.json', strToU8(JSON.stringify({ value: country }).replace(first, `${escape}u004a`))],
    ['hard-wrap.md', strToU8(`${country.slice(0, 2)}\n${country.slice(2)}`)],
    ['markup.html', strToU8(`${country.slice(0, 2)}<b>${country.slice(2)}</b>`)],
    ['wide-glyphs.md', strToU8(unapproved)],
    ['untyped.dat', strToU8(`invalid\0${country}`)],
  ]);
  for (const [file, data] of fixtures) {
    assert.ok(checkGeneralContent([{ file, data }]).some(({ message }) =>
      /(?:split )?country name/.test(message)), file);
  }
});

test('general-content: sees through invisible joiners and combining marks', () => {
  const [first, ...rest] = country;
  for (const mark of ['\u034F', '\uFE0F', '\u0307', '\u202E', '\u2066']) {
    assert.ok(findRegional(`${first}${mark}${rest.join('')}`).includes('country name'), mark.codePointAt(0).toString(16));
  }
  assert.deepEqual(findRegional('Caf\u00e9 na\u00efve r\u00e9sum\u00e9'), []);
});

test('general-content: catches alternate languages, filenames and named scenarios', () => {
  const other = j('f', 'r');
  for (const text of [
    j('Ca', 'nada'), j('Ni', 'ppon'), j('han', 'ko'), j('y', 'en'), j('To', 'kyo'), j('Osa', 'ka'),
    `<html lang="${other}">`, `<link ${j('href', 'lang')}="${other}">`,
    `<html lang="${j('en', '-US')}">`, `<dc:language>${other}</dc:language>`, `<g xml:lang=&quot;${other}&quot;>`,
    `{"locale":"${code}"}`, j('locali', 'zation'), j('language ', 'switcher'),
    'Prepared ' + 'for Example ' + 'Corporation',
  ]) assert.notEqual(findRegional(text).length, 0);
  const files = [`data/settings.${code}.json`, `${country}/slides.txt`, `base/${code}/note.xml`];
  assert.equal(checkGeneralContent(files.map((file) => ({ file }))).length, files.length);
  assert.deepEqual(findRegional('<html lang="en"><node xml:lang="en-US">'), []);
  assert.deepEqual(findRegional('<dc:language>en-US</dc:language>'), []);
});

test('general-content: everyday words that are also names pass in lower case only', () => {
  const lang = j('Pol', 'ish');
  const region = j('Ch', 'ina');
  for (const text of [`Add a final ${lang.toLowerCase()} to the draft.`, `fine ${region.toLowerCase()} cups`,
    'a guinea pig, a jersey and a ewe from afar']) {
    assert.deepEqual(findRegional(text), [], text);
  }
  assert.deepEqual(findRegional(`Write it in ${lang}.`), ['other language name']);
  assert.deepEqual(findRegional(`${lang.toUpperCase()} VERSION`), ['other language name']);
  assert.deepEqual(findRegional(`Made in ${region}.`), ['other country name']);
  assert.deepEqual(findRegional(j('Ger', 'man').toLowerCase()), ['other language name']);
  assert.deepEqual(findRegional(j('Fr', 'ance').toLowerCase()), ['other country name']);
});

test('general-content: checks nested archive members, contents and corrupt files', () => {
  const nested = zipSync({
    'xl/theme/theme1.xml': strToU8(`<theme font="${String.fromCodePoint(0x65e5)}"/>`),
    [`parts/${country.toUpperCase()}/text.xml`]: strToU8('Bright Bikes'),
  });
  const data = zipSync({
    'sheet.xlsx': nested,
    'letter.docx': nested,
    'slides.pptx': nested,
    'item.txt.gz': gzipSync(strToU8(country)),
    'broken.zip': strToU8('not an archive'),
  });
  const findings = checkGeneralContent([{ file: 'downloads/pack.zip', data }]);
  for (const name of ['sheet.xlsx', 'letter.docx', 'slides.pptx', 'item.txt.gz', 'broken.zip']) {
    assert.ok(findings.some(({ file }) => file.includes(name)), name);
  }
  assert.ok(findings.some(({ file }) => file.includes('/parts/')));
  const file = 'pack/bright-bikes/triage-log.xlsx';
  const workbook = { file, data: readFileSync(file) };
  assert.match(new TextDecoder().decode(unzipSync(workbook.data)['xl/tables/table1.xml']), /name="TriageLog"/);
  assert.deepEqual(checkGeneralContent([workbook]), []);
});

test('general-content: the repository itself is clean', () => {
  const files = trackedFiles();
  assert.ok(files && files.length > 0);
  assert.deepEqual(checkGeneralContent(files), []);
});
