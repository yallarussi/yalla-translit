# The transliteration convention

This is the convention the corpus at [yallarussi.com](https://yallarussi.com) follows. It was written down after the review of 2026-12-19, and every rule below can be checked against rows the site already publishes. The engine in `src/core.js` implements it.

Where the corpus writes one thing more than one way, that is said here rather than hidden. A rule with a silent exception is worse than no rule.

## Consonants

| Russian | Arabic | Note |
|---|---|---|
| б | ب | |
| в | ڤ | devoiced to ف word-finally, see below |
| г | گ | always گ, never غ |
| д | د | |
| ж | ژ | |
| з | ز | |
| к | ك | |
| л | ل | |
| м | م | |
| н | ن | |
| п | پ | |
| р | ر | |
| с | س | |
| т | ت | |
| ф | ف | |
| х | خ | |
| ц | تْس | two letters, sukun on the ت |
| ч | تْش | see below |
| ш | ش | |
| щ | شّ | ش with shadda |
| й | ي | |

### ч

`ч` is always the digraph **ت + ش**, and in this corpus the ت carries a **sukun**.

| Word | Transliteration |
|---|---|
| сейчас | سِيتْشَاسْ |
| очень | أُوتْشِنْ |
| четыре | تْشِيتِيرِي |
| чай | تشَايْ |

Counted in the 1,173 published words: **79 internal occurrences with a sukun, 2 without, and 19 of the 30 word-initial rows also carry it.** The corpus is not consistent word-initially (чай, чаевые and час are written without the sukun, чайная, часов and часто with it). The engine writes the sukun word-initially, which is the majority, and this is the one place where the engine knowingly departs from what a strict reading of the old notes said.

The one genuine sound error in the corpus was `карточка`, published as كَارْتَشْكَا with the ч collapsed into a bare ش. It is now كَارْتَاتْشْكَا everywhere it appears.

### Final в

A final `в` is devoiced to **ف**, as Russian does: `долларов` → دُولَّارَافْ.

The corpus is split on this: 5 of the 8 published rows that end in `в` use ڤ. The engine writes ف, because that is what Russian sounds like, and the phonetically correct reading is the one a learner needs.

## Vowels

A vowel after a consonant is written as a mark on that consonant plus a carrier letter.

| Russian | Stressed | Unstressed |
|---|---|---|
| а | َا | َا |
| о | ُو | َا |
| у | ُو | ُو |
| ы | ِي | ِي |
| и | ِي | ِي |
| е | ِي | ِي |
| э | َا | َا |
| я | ْيَا | ْيِ |
| ю | ْيُو | ْيُو |
| ё | ْيُو | ْيُو |

Word-initially a vowel stands on a hamza: `а` and `э` are أَ, `о` and `у` are أُو, `и`, `е` and `ы` are إِي, `я` is يَا, `ю` and `ё` are يُو.

### о

A stressed `о` is written **و**. An unstressed `о` reduces to **ا**.

| Word | Transliteration | Note |
|---|---|---|
| жарко | ژَارْكَا | final о unstressed |
| готово | گَاتُوڤَا | both reduced |
| шумно | شُومْنَا | first stressed, second reduced |
| восемнадцать | ڤَاسِيمْنَاتْسَاتْ | first о reduced |
| ноль | نُولْ | one syllable, stressed |

Russian stress is not written anywhere, so for a word the corpus does not carry the engine guesses it: the second-to-last vowel when the word ends in a vowel, the last vowel otherwise. That guess is where most of the engine's remaining error comes from.

### The endings

| Ending | Written | Example |
|---|---|---|
| -ый, -ий | ِى | медленный → مْيِدْلِينِى |
| -дцать | ـتْسَاتْ, the д drops | двадцать → دْڤَاتْسَاتْ |
| -десят | ـدِيسْيَتْ | пятьдесят → پِتْدِيسْيَتْ |
| -тся, -ться | ـتْسَا | включается → ڤْكْلْيُوتْشَايِتْسَا |
| -ся | ـسْيَا | потерялся → پَاتْيِرْيَالْسْيَا |
| -стн | ـسْ, the т drops | местное → مْيِسْنَايَه |

### A final й

After a vowel, a final `й` is written **ي**: `рублей` → رُوبْلِييْ, `мой` → مُويْ.

The adjectival endings `-ый` and `-ий` drop it and close on **ى** instead.

### Unstressed я in the numbers

`девять` → دْيِڤِيتْ, `девятнадцать` → دِڤِتْنَاتْسَاتْ, `девяносто` → دِڤِينُوسْتَا. The я is [и] when unstressed, not يَا.

## Punctuation

A transliteration carries none. No trailing `.`, `?` or `،`. The question mark lives in the Arabic meaning, not in the pronunciation.

The library keeps punctuation that sits around Russian text, because it is transliterating a sentence, not a single row. The data files have none.

## Codepoints

The corpus uses five diacritics and nothing else: sukun U+0652, fatha U+064E, kasra U+0650, damma U+064F, shadda U+0651.

There is no second sukun. The suspicion that the corpus writes the sukun between ت and ش two ways turned out to be one fatha in one row: `карточка`, which is now fixed. Two rows also used the Persian yeh U+06CC; the published data normalises those to the Arabic yeh U+064A.

## Where the corpus disagrees with itself

These are the places where a rule cannot reproduce every published row. They are listed so nobody spends a day trying to.

- **Final в**: ف in 3 published rows, ڤ in 5.
- **ы**: ِى in 59 rows, ِي in 25.
- **Final е**: ِي in 72 rows, ِه in 34. The corpus prefers ِه after и (the -ие nouns) and ِي elsewhere, which is what the engine does.
- **Geminated consonants**: sometimes a shadda (доллар → دُولَّارْ), sometimes two letters (медленный → مْيِدْلِينْنى). The engine writes two letters.
- **Word-initial ч**: 19 rows with the sukun, 11 without.
- **Stray marks**: 89 word values and 98 phrase values ended in a period, comma or question mark. The published data strips them.

None of this makes a row unreadable. It does mean the rule engine can match at most about half the corpus character for character, which is why the corpus ships with the engine.
