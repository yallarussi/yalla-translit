#!/usr/bin/env node
/* Build the published data files and the two dist bundles. */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const WORDS_IN = '/downloads/translit-words-merged-live-3946cb5b.json';
const PHRASES_IN = '/downloads/live-translit-phrases-f649fcbb.json';
const SLUGS = path.join(__dirname, 'slugs.json'); // [slug, "word · translit"]

const TRAILING = /[\s.,!?؟،;:]+$/;
const PERSIAN_YEH = /\u06CC/g;

function clean(v) {
  return String(v).replace(PERSIAN_YEH, 'ي').replace(TRAILING, '').trim();
}

/* The raw exports come from the site. A clone does not have them, so fall back
   to the data files already in the repo: they are the same rows, already
   cleaned, and rebuilding from them is a no-op that keeps the build runnable. */
function rawFromData(file, key) {
  const rows = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', file), 'utf8'))[key];
  const map = {};
  for (const row of rows) map[row[0]] = row[1];
  return map;
}

const hasExports = fs.existsSync(WORDS_IN) && fs.existsSync(PHRASES_IN);
const wordsRaw = hasExports ? JSON.parse(fs.readFileSync(WORDS_IN, 'utf8')) : rawFromData('words.json', 'words');
const phrasesRaw = hasExports ? JSON.parse(fs.readFileSync(PHRASES_IN, 'utf8')) : rawFromData('phrases.json', 'phrases');
if (!hasExports) console.log('note            no site export found, rebuilding from data/*.json (no-op)');

let stripped = 0;
let persian = 0;

/* word -> slug, from the site's own word-page list */
const slugOf = new Map();
if (!fs.existsSync(SLUGS)) {
  for (const row of JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'words.json'), 'utf8')).words) {
    if (row[2]) slugOf.set(row[0], row[2]);
  }
}
if (fs.existsSync(SLUGS)) {
  const rows = JSON.parse(fs.readFileSync(SLUGS, 'utf8'));
  for (const [slug, text] of rows) {
    const ru = text.split('·')[0].trim();
    if (ru) slugOf.set(ru, slug);
  }
}

const words = [];
for (const ru of Object.keys(wordsRaw).sort()) {
  const before = wordsRaw[ru];
  const ar = clean(before);
  if (ar !== String(before).trim()) stripped++;
  if (/\u06CC/.test(before)) persian++;
  if (!ru || !ar) continue;
  const slug = slugOf.get(ru) || '';
  words.push(slug ? [ru, ar, slug] : [ru, ar]);
}

const phrases = [];
let phraseStripped = 0;
for (const ru of Object.keys(phrasesRaw)) {
  const before = phrasesRaw[ru];
  const ar = clean(before);
  if (ar !== String(before).trim()) phraseStripped++;
  if (!ru || !ar) continue;
  phrases.push([ru, ar]);
}

const meta = {
  version: require(path.join(ROOT, 'package.json')).version,
  source: 'https://yallarussi.com',
  licence: 'MIT',
  note: 'Published transliterations from yallarussi.com, one pair per row. Trailing punctuation removed; no other value changed.'
};

fs.writeFileSync(path.join(ROOT, 'data/words.json'),
  JSON.stringify(Object.assign({ count: words.length, withPage: words.filter(w => w[2]).length }, meta, { words }), null, 0) + '\n');
fs.writeFileSync(path.join(ROOT, 'data/phrases.json'),
  JSON.stringify(Object.assign({ count: phrases.length }, meta, { phrases }), null, 0) + '\n');

const core = fs.readFileSync(path.join(ROOT, 'src/core.js'), 'utf8');
fs.writeFileSync(path.join(ROOT, 'dist/yalla-translit.js'), core);

const payload = JSON.stringify({ words, phrases, source: meta.source });
const full = core.replace(
  /\n  return api;\n\}\)\);\s*$/,
  '\n  setData(' + payload + ');\n\n  return api;\n}));\n'
);
if (full === core) throw new Error('could not inject the data into the bundle');
fs.writeFileSync(path.join(ROOT, 'dist/yalla-translit.full.js'), full);

console.log('words           ', words.length, '(with a word page:', words.filter(w => w[2]).length + ')');
console.log('phrases         ', phrases.length);
console.log('trailing marks removed from word values  ', stripped);
console.log('trailing marks removed from phrase values', phraseStripped);
console.log('Persian yeh normalised to Arabic yeh    ', persian);
console.log('core bundle     ', (core.length / 1024).toFixed(1) + ' KB');
console.log('full bundle     ', (full.length / 1024).toFixed(1) + ' KB');
