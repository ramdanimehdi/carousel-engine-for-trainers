# شكل ملف day.js

الملف يبدأ بـ `var DAY=` ثم JSON صالح (مفاتيح بين علامتي تنصيص مزدوجتين، بلا فواصل زائدة) وينتهي بـ `;`. يضعه Claude في مجلد `studio` بجانب `cfs-studio.html` فيقرؤه المحرر عند فتحه.

```
var DAY = {
  "label": "مواد 30 نوفمبر 2026",          // نص يظهر في رأس المحرر
  "locationId": "", "userId": "",           // اتركهما فارغين: يأخذهما المحرر من brand.js
  "accounts": [],                           // فارغ: يأخذها من brand.js
  "youtube": { type, title, titles[], why, hook, outline[], elements[], thumb, cta, prompt },
  "ideas":   [ { badge, color, title, why, script, topic } ],   // أفكار ريلز وقصص وأسئلة
  "news":    [ { id, cat, color, icon, label, date, title, desc, source, topic } ],
  "carousels": [ { id, goal, news, action, title, kw, angle, source, alt, caption, dm, slides[] } ],
  "posts":   [ { id, goal, action, photo, trigger, hook, sub, alt, caption } ],
  "links":   []
};
```

## حقول الكاروسيل
- `id`: معرّف فريد (مثل `d0612-a`).
- `goal`: `share` (مشاركة) أو `save` (حفظ) أو `brand` (براند وقصة) أو `convert` (تحويل)، وهو الفعل الذي يريده الكاروسيل.
- `action`: جملة تصف ما يفعله القارئ بعد آخر شريحة. إلزامي.
- `news`: معرّف خبر من `news` إن كان الكاروسيل مبنياً على خبر، وإلا فارغ.
- `kw`: كلمة التعليق في الـ cta، فارغة إن لم توجد. يجب أن تطابق `keyword` في شريحة cta.
- `alt`: نص بديل للصور، وفيه عبارة بحث من `seoKeywords` في brand.js.
- `caption`: الكابشن. أول سطر فيه عبارة بحث. المحرر والأداة `inject.py` يضيفان توقيع اسمك.
- `dm`: نص الرسالة التي تصل لمن علّق بالكلمة. فارغ إن لم توجد كلمة.
- `source`: المصدر الحقيقي للفكرة أو الخبر (كتاب، رابط، تجربتك). لا تكتب مصدراً لم ترجع إليه.

## المنشور المفرد `posts`
صورة واحدة بخطاف: `photo` مفتاح من بنك صورك (أو فارغ)، `trigger` نوع الخطاف (سؤال، اعتراف، رقم…)، `hook` و`sub`، ثم `alt` و`caption`.

## القالب والتسلسل (حقول اختيارية في الكاروسيل)
- `look: "ed"` مع `skin`: `authority` أو `cinematic` أو `diagram` أو `hand`، أو `id` ستايل منسوخ (`python3 tools/steal_style.py --list`). أعطِ كل كاروسيل في اليوم جلداً مختلفاً.
- `mstyle`: ستايل الحركة (انظر `motion.md`).
- `flow`: `id` ستايل منسوخ نأخذ منه تسلسل الأفكار فقط، مع أي جلد. إن غاب يُستعمل تسلسل الستايل الذي في `skin` إن وُجد. انظر `style-copy.md`.
