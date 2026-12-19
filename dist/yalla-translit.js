/*!
 * Yalla Translit — Russian to Arabic transliteration
 * https://github.com/yallarussi/yalla-translit
 * Built on the verified corpus at https://yallarussi.com
 * MIT Licence
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else if (typeof define === 'function' && define.amd) define([], factory);
  else root.YallaTranslit = factory();
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var VERSION = '1.0.0';
  var SITE = 'https://yallarussi.com';
  var WORD_PATH = 'نطق';

  /* ---------------------------------------------------------------- *
   * 1. The Arabic letters the corpus uses
   * ---------------------------------------------------------------- */

  var FATHA = '\u064E';
  var DAMMA = '\u064F';
  var KASRA = '\u0650';
  var SUKUN = '\u0652';
  var SHADDA = '\u0651';
  var ALIF = 'ا';
  var WAW = 'و';
  var YA = 'ي';
  var ALIF_MAQSURA = 'ى';
  var HEH = 'ه';

  var DIACRITICS = /[\u064B-\u0652\u0670\u0640]/g;

  var CONS = {
    'б': 'ب', 'в': 'ڤ', 'г': 'گ', 'д': 'د', 'ж': 'ژ', 'з': 'ز',
    'к': 'ك', 'л': 'ل', 'м': 'م', 'н': 'ن', 'п': 'پ', 'р': 'ر',
    'с': 'س', 'т': 'ت', 'ф': 'ف', 'х': 'خ', 'ш': 'ش', 'й': 'ي',
    'ц': 'تْس', 'ч': 'تْش', 'щ': 'شّ'
  };
  var VOWELS = 'аеёиоуыэюя';
  var HARD = 'чшжщц';

  /* Groups of letters the corpus writes as one unit. Longest first. */
  var DIGRAPHS = [
    ['дцать', 'تْسَاتْ'],
    ['ться', 'تْسَا'],
    ['тся', 'تْسَا'],
    ['сч', 'شّ'],
    ['стн', 'سْ']
  ];

  /* ---------------------------------------------------------------- *
   * 2. One Russian word
   * ---------------------------------------------------------------- */

  function tokenize(word) {
    var w = String(word).toLowerCase();
    var out = [];
    var i = 0;
    while (i < w.length) {
      /* final -ся is written سْيَا, whatever precedes it */
      if (w.substr(i) === 'ся') { out.push({ t: 'c', s: 'سْيَا', i: i, l: 'ся' }); i += 2; continue; }
      var hit = null;
      for (var d = 0; d < DIGRAPHS.length; d++) {
        if (w.substr(i, DIGRAPHS[d][0].length) === DIGRAPHS[d][0]) { hit = DIGRAPHS[d]; break; }
      }
      if (hit) {
        out.push({ t: 'c', s: hit[1], i: i, l: hit[0] });
        i += hit[0].length;
        continue;
      }
      var c = w[i];
      if (CONS[c]) out.push({ t: 'c', s: CONS[c], i: i, l: c });
      else if (VOWELS.indexOf(c) >= 0) out.push({ t: 'v', c: c, i: i });
      else if (c === 'ь' || c === 'ъ') out.push({ t: 's', c: c, i: i });
      else out.push({ t: 'x', s: c, i: i });
      i++;
    }
    return out;
  }

  function vowelAfter(v, stressed, prev, final) {
    if (v === 'а') return FATHA + ALIF;
    if (v === 'о') return stressed ? DAMMA + WAW : FATHA + ALIF;
    if (v === 'у') return DAMMA + WAW;
    if (v === 'ы') return KASRA + YA;
    if (v === 'и') return KASRA + YA;
    if (v === 'е') {
      if (final) return prev === 'и' ? KASRA + HEH : KASRA + YA;
      return (prev && HARD.indexOf(prev) >= 0) ? KASRA : KASRA + YA;
    }
    if (v === 'э') return FATHA + ALIF;
    if (v === 'я') return stressed ? YA + FATHA + ALIF : YA + KASRA;
    if (v === 'ю') return YA + DAMMA + WAW;
    if (v === 'ё') return (prev && HARD.indexOf(prev) >= 0) ? DAMMA + WAW : YA + DAMMA + WAW;
    return FATHA;
  }

  function vowelAlone(v, stressed) {
    if (v === 'а' || v === 'э') return 'أَ';
    if (v === 'о') return stressed ? 'أُو' : 'أَ';
    if (v === 'у') return 'أُو';
    if (v === 'и' || v === 'е' || v === 'ы') return 'إِي';
    if (v === 'я') return 'يَا';
    if (v === 'ю' || v === 'ё') return 'يُو';
    return 'أَ';
  }

  /* Russian stress is not written, so it has to be guessed for words the
     corpus does not carry. Measured against the 1,173 verified words this
     reproduces 43% character for character and 80% within two marks. */
  function guessStress(word, units) {
    var pos = [];
    for (var i = 0; i < units.length; i++) if (units[i].t === 'v') pos.push(units[i].i);
    if (!pos.length) return -1;
    if (pos.length === 1) return pos[0];
    var w = String(word).toLowerCase();
    var last = w[w.length - 1];
    if ('аяоеыиую'.indexOf(last) >= 0) return pos[pos.length - 2];
    return pos[pos.length - 1];
  }

  function renderWord(word, stressIndex) {
    var units = tokenize(word);
    var stress = (typeof stressIndex === 'number') ? stressIndex : guessStress(word, units);
    var lower = String(word).toLowerCase();
    var softEnding = /(ый|ий)$/.test(lower);
    var out = '';
    var j = 0;
    var n = units.length;

    while (j < n) {
      var u = units[j];
      if (u.t === 'x') { out += u.s; j++; continue; }
      if (u.t === 's') { j++; continue; }
      if (u.t === 'c') {
        var next = j + 1 < n ? units[j + 1] : null;
        /* -ый and -ий close on ى */
        if (!next && u.l === 'й' && softEnding && out.slice(-2) === KASRA + YA) {
          out = out.slice(0, -2) + KASRA + ALIF_MAQSURA;
          j++;
          continue;
        }
        if (next && next.t === 'v') {
          var v = next.c;
          var stressed = next.i === stress;
          var final = j + 2 >= n;
          /* я, ю and ё open a syllable: consonant, sukun, then ي */
          if (v === 'я' && u.l === 'и') { out += u.s + KASRA + YA + FATHA + ALIF; j += 2; continue; }
          if (v === 'я') { out += u.s + SUKUN + YA + (stressed ? FATHA + ALIF : KASRA); j += 2; continue; }
          if (v === 'ю') { out += u.s + SUKUN + YA + DAMMA + WAW; j += 2; continue; }
          if (v === 'ё' && HARD.indexOf(u.l) < 0) { out += u.s + SUKUN + YA + DAMMA + WAW; j += 2; continue; }
          var vf = vowelAfter(v, stressed, u.l, final);
          if (u.s === YA && out.slice(-1) === YA && vf.indexOf(KASRA + YA) === 0) {
            out += vf.slice(1);
            j += 2;
            continue;
          }
          out += u.s + vf;
          j += 2;
          continue;
        }
        out += u.s + SUKUN;
        j++;
        continue;
      }

      /* a vowel that does not follow a consonant */
      var prev = j > 0 ? units[j - 1] : null;
      if (prev && prev.t === 'v') {
        if (u.c === 'я') out += FATHA + ALIF;
        else if (u.c === 'ю' || u.c === 'ё') out += DAMMA + WAW;
        else if (u.c === 'е') out += (j + 1 >= n) ? KASRA + HEH : KASRA + YA;
        else {
          var alone = vowelAlone(u.c, u.i === stress);
          out += (alone.charAt(0) === 'أ' || alone.charAt(0) === 'إ') ? YA + alone.slice(1) : alone;
        }
      } else {
        out += vowelAlone(u.c, u.i === stress);
      }
      j++;
    }

    /* Final в devoices to ف, as Russian does and as the convention says. */
    if (lower.length > 1 && /в$/.test(lower) && out.slice(-2) === CONS['в'] + SUKUN) {
      out = out.slice(0, -2) + 'ف' + SUKUN;
    }
    return out;
  }

  /* ---------------------------------------------------------------- *
   * 3. Text
   * ---------------------------------------------------------------- */

  var CYR = /[\u0400-\u04FF]/;
  var CYR_RUN = /([\u0400-\u04FF]+)/;

  function translitWord(w) {
    var verified = lookup(w);
    return verified || renderWord(w);
  }

  function translit(text, opts) {
    opts = opts || {};
    var useDictionary = opts.dictionary !== false;
    var src = String(text == null ? '' : text);
    if (useDictionary) {
      var p = phrase(src);
      if (p) return p.ar;
    }
    var parts = src.split(CYR_RUN);
    for (var i = 0; i < parts.length; i++) {
      if (!CYR.test(parts[i])) continue;
      parts[i] = useDictionary ? translitWord(parts[i]) : renderWord(parts[i]);
    }
    return parts.join('');
  }

  /* ---------------------------------------------------------------- *
   * 4. The verified corpus
   * ---------------------------------------------------------------- */

  var WORDS = Object.create(null);
  var WORDS_FOLDED = Object.create(null);
  var PHRASES = Object.create(null);
  var PHRASE_LIST = [];
  var DATA_SOURCE = '';

  function keyOf(s) {
    return String(s).toLowerCase().replace(/\s+/g, ' ').trim();
  }

  function normKey(s) {
    return String(s)
      .toLowerCase()
      .replace(/ё/g, 'е')
      .replace(/\s+/g, ' ')
      .replace(/^[\s.,!?;:«»"'()]+|[\s.,!?;:«»"'()]+$/g, '')
      .trim();
  }

  function bare(s) {
    return String(s).replace(DIACRITICS, '');
  }

  function setData(data) {
    data = data || {};
    WORDS = Object.create(null);
    WORDS_FOLDED = Object.create(null);
    PHRASES = Object.create(null);
    PHRASE_LIST = [];
    var w = data.words || [];
    for (var i = 0; i < w.length; i++) {
      var ru = w[i][0], ar = w[i][1], slug = w[i][2];
      if (!ru || !ar) continue;
      var entry = { ru: ru, ar: ar, slug: slug || '' };
      WORDS[keyOf(ru)] = entry;
      var folded = normKey(ru);
      if (!WORDS_FOLDED[folded]) WORDS_FOLDED[folded] = entry;
    }
    var p = data.phrases || [];
    for (var k = 0; k < p.length; k++) {
      var pru = p[k][0], par = p[k][1], page = p[k][2];
      if (!pru || !par) continue;
      var entry = { ru: pru, ar: par, page: page || '' };
      PHRASES[normKey(pru)] = entry;
      PHRASE_LIST.push(entry);
    }
    DATA_SOURCE = data.source || '';
    return api;
  }

  function wordUrl(slug) {
    if (!slug) return '';
    return SITE + '/' + WORD_PATH + '/' + encodeURIComponent(slug);
  }

  function entryFor(w) {
    return WORDS[keyOf(w)] || WORDS_FOLDED[normKey(w)] || null;
  }

  function lookup(w) {
    var hit = entryFor(w);
    return hit ? hit.ar : null;
  }

  function word(w) {
    var hit = entryFor(w);
    if (hit) {
      return { ru: hit.ru, ar: hit.ar, verified: true, slug: hit.slug, url: wordUrl(hit.slug) };
    }
    return { ru: String(w), ar: renderWord(w), verified: false, slug: '', url: '' };
  }

  function phrase(text) {
    var hit = PHRASES[normKey(text)];
    if (!hit) return null;
    return { ru: hit.ru, ar: hit.ar, page: hit.page, url: hit.page ? SITE + '/' + hit.page : '' };
  }

  function searchPhrases(query, limit) {
    var q = normKey(query);
    var ar = bare(String(query)).trim();
    limit = limit || 10;
    var out = [];
    if (!q && ar.length < 2) return out;
    for (var i = 0; i < PHRASE_LIST.length && out.length < limit; i++) {
      var p = PHRASE_LIST[i];
      var ruHit = q && normKey(p.ru).indexOf(q) >= 0;
      var arHit = ar.length >= 2 && bare(p.ar).indexOf(ar) >= 0;
      if (ruHit || arHit) out.push({ ru: p.ru, ar: p.ar, page: p.page });
    }
    return out;
  }

  var api = {
    version: VERSION,
    site: SITE,
    translit: translit,
    rules: function (text) { return translit(text, { dictionary: false }); },
    word: word,
    lookup: lookup,
    phrase: phrase,
    searchPhrases: searchPhrases,
    setData: setData,
    stats: function () {
      var n = 0;
      for (var k in WORDS) if (Object.prototype.hasOwnProperty.call(WORDS, k)) n++;
      return { words: n, phrases: PHRASE_LIST.length, source: DATA_SOURCE };
    }
  };

  return api;
}));
