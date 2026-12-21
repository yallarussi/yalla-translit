# yalla-translit

محرك مفتوح المصدر يحوّل أي كلمة روسية إلى نطقها بالحروف العربية.

ومعه **1,173 كلمة** و**830 عبارة** من موقع [يلا روسي](https://yallarussi.com). مش مولّدة: كل واحدة منها منشورة على الموقع ومتراجعة بالعين قبل ما تنزل.

الفكرة بسيطة: الروسي صعب على العربي مش لأن حروفه غريبة، لكن لأن اللي بيتعلمه بيشوف الكلمة ومش عارف ينطقها. المحرك ده بياخد الكلمة ويكتبلك نطقها بحركات عربية، بنفس الطريقة اللي مكتوبة على [yallarussi.com](https://yallarussi.com) لكل عبارة وكل كلمة.

- **بدون أي اعتماديات.** ملف واحد، مفيش npm install لو مش عايز.
- **يشتغل في المتصفح وفي Node.** script tag واحد أو `require`، وخلاص.
- **الداتا مفتوحة.** 1,173 زوج كلمة و830 زوج عبارة كملفات JSON، منشورة مع الكود.
- **ترخيص MIT.** استخدمه في أي حاجة، تجارية أو شخصية.

---

## جرّبه

في المتصفح، من غير أي تركيب: **[yallarussi.github.io/yalla-translit](https://yallarussi.github.io/yalla-translit/)**، اكتب أي كلمة روسية وهتشوف نطقها، وكل العبارات اللي في الكوربس فيها الكلمة دي.

```js
const Y = require('yalla-translit');

Y.translit('Здравствуйте, как дела?');
// زْدْرَاسْتْڤُويْتِي, كَاكْ دْيِلَا؟

Y.word('спасибо');
// { ru: 'спасибо', ar: 'سْپَاسِيبَا', verified: true, slug: 'spasibo',
//   url: 'https://yallarussi.com/نطق/spasibo' }

Y.phrase('Сколько это стоит?');
// { ru: 'Сколько это стоит?', ar: 'سْكُولْكَا إِيتَا سْتُوِيتْ', page: '', url: '' }
```

## من الترمنال

```bash
npx yalla-translit "Сколько это стоит؟"
# سْكُولْكَا إِيتَا سْتُوِيتْ

npx yalla-translit word спасибо
# سْپَاسِيبَا
# https://yallarussi.com/نطق/spasibo

cat russian.txt | npx yalla-translit
```

أو بعد التركيب من جيت هاب (`npm install github:yallarussi/yalla-translit`)، الأمر بيبقى `yalla` على طول:

```bash
yalla "Здравствуйте"          # نطق نص كامل
yalla word карточка           # مدخل الكلمة من الكوربس
yalla phrase "Спасибо большое"  # مدخل العبارة
yalla search спасибо --limit 3  # بحث في العبارات
yalla --json "Привет"         # مخرجات JSON
```

CLI بيشتغل من غير إنترنت ومن غير أي اعتماديات، ونفس المحرك اللي في المتصفح بالظبط.

## التركيب

### في المتصفح، سطر واحد

```html
<script src="https://cdn.jsdelivr.net/gh/yallarussi/yalla-translit@v1.0.0/dist/yalla-translit.full.js"></script>
<script>
  document.body.textContent = YallaTranslit.translit('Спасибо большое');
</script>
```

النسخة دي فيها الداتا جواها (139 كيلوبايت، حوالي 33 كيلوبايت مضغوطة)، فمحتاج تحميل ملف تاني ولا إعدادات CORS.

### في Node أو مع أي bundler

```bash
npm install github:yallarussi/yalla-translit
```

```js
const Y = require('yalla-translit');        // بالداتا
```

أو لو عايز المحرك لوحده بدون داتا (11 كيلوبايت):

```js
const Y = require('yalla-translit/core');
```

ولو محتاج الكلمات أو العبارات لوحدها، تقدر تقرأ ملفات الكوربس مباشرة:

```js
const { words } = require('yalla-translit/data/words.json');
const { phrases } = require('yalla-translit/data/phrases.json');
```

وفي المتصفح، لو عايز تحمّل الداتا بنفسك:

```html
<script src="https://cdn.jsdelivr.net/gh/yallarussi/yalla-translit@v1.0.0/dist/yalla-translit.js"></script>
<script>
  fetch('https://cdn.jsdelivr.net/gh/yallarussi/yalla-translit@v1.0.0/data/words.json')
    .then(r => r.json())
    .then(d => YallaTranslit.setData({ words: d.words }));
</script>
```

## الـ API

| الدالة | بترجع | ملاحظات |
|---|---|---|
| `translit(text)` | نص عربي | بيجرّب العبارة كاملة في الداتا الأول، وبعدين كل كلمة لوحدها، والكلمة اللي مش موجودة بيتحول بالقواعد |
| `rules(text)` | نص عربي | القواعد بس، من غير داتا |
| `word(w)` | `{ ru, ar, verified, slug, url }` | `verified: true` معناها إن النطق منشور على الموقع، مش محسوب |
| `lookup(w)` | نص أو `null` | النطق المنشور للكلمة |
| `phrase(text)` | `{ ru, ar, page, url }` أو `null` | مطابقة كاملة بعد تجاهل التشكيل والعلامات |
| `searchPhrases(q, limit)` | مصفوفة | بحث بالروسي أو بالعربي المشكّل أو من غيره |
| `setData({ words, phrases })` | المحرك | بتحمّل الداتا بنفسك |
| `stats()` | `{ words, phrases, source }` | |

`translit` بيسيب اللاتيني والعلامات والأرقام زي ما هي، وبيحوّل الروسي بس. يعني `Y.translit('Wi-Fi, спасибо!')` بيرجع `Wi-Fi, سْپَاسِيبَا!`.

## الداتا

| الملف | إيه فيه |
|---|---|
| [`data/words.json`](data/words.json) | 1,173 كلمة روسية بنطقها المنشور، و318 منهم لهم صفحة على الموقع (الـ `slug`) |
| [`data/phrases.json`](data/phrases.json) | 830 عبارة روسية بنطقها المنشور |

كل الأزواج دي منشورة بالفعل على [yallarussi.com](https://yallarussi.com) ومراجعة يدويًا. مش مولّدة بالمحرك.

**التحرير الوحيد اللي عملناه:** شيلنا علامات الترقيم من آخر النطق (89 كلمة و98 عبارة كان آخرها نقطة أو فاصلة، والاتفاقية بتقول إن النطق من غير ترقيم)، ووحّدنا حرف الياء الفارسي (U+06CC) مع الياء العربي (U+064A) في صفين. مفيش أي قيمة تانية اتغيرت.

## القواعد

القواعد كاملة في [`docs/CONVENTION.md`](docs/CONVENTION.md)، وهي مكتوبة من الكوربس نفسه. باختصار:

- **ч** دايمًا ت + ش، وعليها سكون: `четыре` → `تْشِيتِيرِي`
- **в** في آخر الكلمة بتتلفظ ف: `долларов` → `دُولَّارَافْ`
- **о** المشددة و، وغير المشددة ألف: `жарко` → `ژَارْكَا`
- **-ый / -ий** تنتهي بـ ى: `медленный` → `مْيِدْلِينِى`
- **-дцать** بتختصر: `двадцать` → `دْڤَاتْسَاتْ`

## الدقة، بالأرقام

المحرك بيستخدم الداتا الأول، فالكلمات الـ 1,173 والعبارات الـ 830 بيطلعوا بالظبط زي ما هما منشورين. القواعد بتشتغل على أي كلمة تانية، ودي نتيجتها على نفس الكلمات الـ 1,173 لو شغّلناها لوحدها:

| | |
|---|---|
| مطابقة حرف بحرف | **41.7%** |
| فرق علامة واحدة أو أقل | **59.2%** |
| فرق علامتين أو أقل | **80.0%** |

الفرق مش عشوائي: الكوربس نفسه مكتوب بأكتر من طريقة في بعض الحالات (الـ в آخر الكلمة بين ف وڤ، والـ ы بين ى و ي)، فمفيش مجموعة قواعد واحدة تطابق الكل. الأرقام دي بتطلع من `npm test`، ولو عدّلت القواعد هتتغير معاك.

## ليه مفتوح المصدر

لأن مفيش حاجة زي دي بالعربي. أي حد بيعمل موقع أو تطبيق للروس، أو بيعلّم عربي روسي، المفروض ميبدأش من الصفر. خد الداتا، خد القواعد، وابنِ.

ولو عايز تعرف منين جت، أو عايز نسخة بصوت لكل كلمة وعبارة: [yallarussi.com](https://yallarussi.com).

## الترخيص

MIT. استخدمه في أي حاجة، تجارية أو شخصية، من غير ما تطلب إذن. لو عملت حاجة بيه، ياريت تحط لينك لـ [yallarussi.com](https://yallarussi.com).

---

## English

`yalla-translit` turns Russian text into its Arabic transliteration.

It ships two things: a dependency-free rule engine, and the corpus behind [yallarussi.com](https://yallarussi.com): 1,173 words and 830 phrases, every one of them published on the site and checked by hand before it landed here.

```js
const Y = require('yalla-translit');
Y.translit('Здравствуйте, как дела?');   // زْدْرَاسْتْڤُويْتِي, كَاكْ دْيِلَا؟
Y.word('спасибо').verified;              // true
```

```bash
npx yalla-translit "Сколько это стоит?"   # سْكُولْكَا إِيتَا سْتُوِيتْ
yalla word спасибо                        # the corpus entry
echo "Привет" | yalla                     # from stdin
```

- Zero dependencies, 11 KB core, 139 KB with data (33 KB gzipped), works in the browser, in Node and on the command line.
- `translit()` looks a phrase up in the corpus first, then each word, and only then falls back to the rules.
- The rules reproduce 41.7% of the verified words character for character and 80% within two diacritics. The corpus itself writes a few conventions more than one way, so no single rule set matches all of it. `npm test` prints the numbers.
- The only edits to the published data: trailing punctuation removed (89 words, 98 phrases) and two Persian yeh characters normalised to Arabic yeh.
- MIT licence. Use it commercially, no permission needed.

The convention the corpus follows is written down in [`docs/CONVENTION.md`](docs/CONVENTION.md).

---

الموقع: [yallarussi.com](https://yallarussi.com) · الكلمات: [كل الكلمات الروسية](https://yallarussi.com/كل-الكلمات-الروسية) · أداة النطق: [yallarussi.com/pronounce](https://yallarussi.com/pronounce)
