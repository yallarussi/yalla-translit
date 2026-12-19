#!/usr/bin/env node
'use strict';
/* yalla-translit CLI: Russian to Arabic transliteration, offline.
   Usage: yalla [word|phrase|search] <text> [--json] [--limit N] */

const fs = require('fs');
const path = require('path');
const Y = require(path.join(__dirname, '..', 'dist', 'yalla-translit.full.js'));
const pkg = require(path.join(__dirname, '..', 'package.json'));

const HELP = [
  'yalla-translit ' + pkg.version + ' — نطق الروسي بالعربي',
  '',
  'الاستخدام:',
  '  yalla <نص>              حوّل النص لنطقه بالعربي',
  '  yalla word <كلمة>       مدخل الكلمة من الكوربس',
  '  yalla phrase <عبارة>    مدخل العبارة من الكوربس',
  '  yalla search <نص>       دوّر في عبارات الكوربس',
  '  cat file | yalla        اقرأ النص من stdin',
  '',
  'خيارات:',
  '  --json       اطبع JSON',
  '  --limit N    أقصى نتائج للبحث (افتراضي 10)',
  '  -h, --help   المساعدة',
  '  -v, --version  الإصدار',
  '',
  'أمثلة:',
  '  yalla "Сколько это стоит?"',
  '  yalla word спасибо',
  '  yalla search спасибо --limit 3',
].join('\n');

function readStdin() {
  try {
    return fs.readFileSync(0, 'utf8');
  } catch (e) {
    return '';
  }
}

function out(obj, plain) {
  process.stdout.write(plain + '\n');
  return obj;
}

function main(argv) {
  const args = [];
  let json = false;
  let limit = 10;

  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '-h' || a === '--help') { process.stdout.write(HELP + '\n'); return 0; }
    if (a === '-v' || a === '--version') { process.stdout.write(pkg.version + '\n'); return 0; }
    if (a === '--json') { json = true; continue; }
    if (a === '--limit') { limit = parseInt(argv[++i], 10) || 10; continue; }
    if (a.indexOf('--limit=') === 0) { limit = parseInt(a.slice(8), 10) || 10; continue; }
    args.push(a);
  }

  let mode = 'translit';
  if (args[0] === 'word' || args[0] === 'phrase' || args[0] === 'search') mode = args.shift();

  let text = args.join(' ').trim();
  if (!text) text = readStdin().trim();
  if (!text) {
    process.stderr.write(HELP + '\n');
    return 2;
  }

  if (mode === 'search') {
    const rows = Y.searchPhrases(text, limit) || [];
    if (json) { process.stdout.write(JSON.stringify(rows, null, 2) + '\n'); return 0; }
    if (!rows.length) { process.stderr.write('مفيش نتائج لـ: ' + text + '\n'); return 1; }
    for (const r of rows) process.stdout.write(r.ru + '  →  ' + r.ar + '\n');
    return 0;
  }

  if (mode === 'word') {
    const entry = Y.word(text);
    if (json) { process.stdout.write(JSON.stringify(entry, null, 2) + '\n'); return 0; }
    let line = entry.ar;
    if (!entry.verified) line += '   (بالقواعد، مش من الكوربس)';
    if (entry.url) line += '\n' + entry.url;
    process.stdout.write(line + '\n');
    return entry.verified ? 0 : 1;
  }

  if (mode === 'phrase') {
    const entry = Y.phrase(text);
    if (json) { process.stdout.write(JSON.stringify(entry || { ru: text, ar: Y.translit(text), verified: false }, null, 2) + '\n'); return entry ? 0 : 1; }
    if (entry) { process.stdout.write(entry.ar + (entry.url ? '\n' + entry.url : '') + '\n'); return 0; }
    process.stdout.write(Y.translit(text) + '\n');
    process.stderr.write('العبارة مش في الكوربس — ده نطق بالقواعد.\n');
    return 1;
  }

  const ar = Y.translit(text);
  if (json) { process.stdout.write(JSON.stringify({ ru: text, ar }, null, 2) + '\n'); return 0; }
  process.stdout.write(ar + '\n');
  return 0;
}

process.exitCode = main(process.argv.slice(2));
