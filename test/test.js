#!/usr/bin/env node
/* Run with: npm test */
const path = require('path');
const fs = require('fs');
const Y = require(path.resolve(__dirname, '..', 'dist', 'yalla-translit.full.js'));

let pass = 0;
let fail = 0;
const failures = [];

function check(name, got, want) {
  if (got === want) { pass++; return; }
  fail++;
  failures.push(name + '\n    want: ' + JSON.stringify(want) + '\n    got:  ' + JSON.stringify(got));
}

/* ---- 1. the corpus is the corpus ---------------------------------- */
const words = JSON.parse(fs.readFileSync(path.resolve(__dirname, '..', 'data', 'words.json'), 'utf8'));
const phrases = JSON.parse(fs.readFileSync(path.resolve(__dirname, '..', 'data', 'phrases.json'), 'utf8'));
const W = new Map(words.words.map(w => [w[0], w[1]]));
const P = new Map(phrases.phrases.map(p => [p[0], p[1]]));

/* Node package entry points, including the original bundle paths */
const core = require('yalla-translit/core');
check('package root', require('yalla-translit'), Y);
check('rules only', core.stats().words, 0);
check('legacy core', require('yalla-translit/dist/yalla-translit.js'), core);
check('legacy full', require('yalla-translit/dist/yalla-translit.full.js'), Y);
check('words export', require('yalla-translit/data/words.json').words.length, words.words.length);
check('phrases export', require('yalla-translit/data/phrases.json').phrases.length, phrases.phrases.length);

check('word count', words.words.length, 1173);
check('phrase count', phrases.phrases.length, 830);

/* rows the site corrected on 2026-12-19: they must be right here */
check('карточка', W.get('карточка'), 'كَارْتَاتْشْكَا');
check('карточка in a phrase', P.get('Вот ваша карточка гостя.'), 'ڤُوتْ ڤَاشَا كَارْتَاتْشْكَا گُوسْتْيَا');
check('жарко', W.get('жарко'), 'ژَارْكَا');
check('рублей', W.get('рублей'), 'رُوبْلِييْ');
check('медленный', W.get('медленный'), 'مْيِدْلِينِى');
check('долларов', W.get('долларов'), 'دُولَّارَافْ');
check('восемнадцать', W.get('восемнадцать'), 'ڤَاسِيمْنَاتْسَاتْ');
check('двести', W.get('двести'), 'دْڤِيسْتِي');
check('четыре', W.get('четыре'), 'تْشِيتِيرِي');
check('тысяча', W.get('тысяча'), 'تِيسْيَاتْشَا');

/* hygiene: a transliteration carries no punctuation, and one yeh */
let dirty = 0;
let persian = 0;
for (const v of W.values()) {
  if (/[.,!?؟،;:]$/.test(v)) dirty++;
  if (/\u06CC/.test(v)) persian++;
}
for (const v of P.values()) {
  if (/[.,!?؟،;:]$/.test(v)) dirty++;
  if (/\u06CC/.test(v)) persian++;
}
check('no value ends in punctuation', dirty, 0);
check('no Persian yeh left', persian, 0);

/* ---- 2. the library ------------------------------------------------ */
check('stats words', Y.stats().words, 1173);
check('stats phrases', Y.stats().phrases, 830);
check('lookup спасибо', Y.lookup('спасибо'), W.get('спасибо'));
check('lookup is case and ё insensitive', Y.lookup('СПАСИБО'), W.get('спасибо'));
check('word is verified', Y.word('карточка').verified, true);
check('word page url', Y.word('спасибо').url, 'https://yallarussi.com/نطق/' + Y.word('спасибо').slug);
check('unknown word is not verified', Y.word('блаблабл').verified, false);
check('phrase hit', Y.phrase('Сколько это стоит?') && Y.phrase('Сколько это стоит?').ar, P.get('Сколько это стоит?'));
check('phrase miss', Y.phrase('этой фразы нет в корпусе'), null);
check('translit a phrase from the corpus', Y.translit('Сколько это стоит?'), P.get('Сколько это стоит?'));
check('translit keeps Latin and punctuation', Y.translit('Wi-Fi, спасибо!'), 'Wi-Fi, ' + W.get('спасибо') + '!');
check('translit an empty string', Y.translit(''), '');
check('rules ignore the dictionary', Y.rules('спасибо') !== '', true);
check('searchPhrases finds by Russian', Y.searchPhrases('карточка').length > 0, true);
check('searchPhrases finds by Arabic', Y.searchPhrases('كَارْتَاتْشْكَا').length > 0, true);
check('searchPhrases empty query', Y.searchPhrases('').length, 0);

/* ---- 3. how close the rules get on their own ----------------------- */
function lev(a, b) {
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    prev = cur;
  }
  return prev[b.length];
}

let exact = 0, within1 = 0, within2 = 0, n = 0;
for (const [ru, ar] of W) {
  if (!/[\u0400-\u04FF]/.test(ru)) continue;
  n++;
  const got = Y.rules(ru);
  const d = lev(got, ar);
  if (d === 0) exact++;
  if (d <= 1) within1++;
  if (d <= 2) within2++;
}

console.log('');
console.log('rules only, against the ' + n + ' verified words:');
console.log('  exact          ' + exact + '  (' + (100 * exact / n).toFixed(1) + '%)');
console.log('  within 1 mark  ' + within1 + '  (' + (100 * within1 / n).toFixed(1) + '%)');
console.log('  within 2 marks ' + within2 + '  (' + (100 * within2 / n).toFixed(1) + '%)');
console.log('');

if (fail) {
  console.log('FAIL ' + fail + ' of ' + (pass + fail));
  for (const f of failures) console.log('  - ' + f);
  process.exit(1);
}
console.log('PASS ' + pass + ' checks');
