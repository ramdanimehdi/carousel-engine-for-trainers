# مكتبة حركة الكاروسيل: 100 حركة و17 ستايل

من إعداد مهدي رمضاني. كل حركة هنا مكيّفة لإطار الكاروسيل 1080×1350: **الإطار الأول مقروء كاملاً، وآخر إطار يساوي أوله** (إنستغرام يعيد الفيديو تلقائياً).

## الملفات
| الملف | ما فيه |
|---|---|
| `motion/vendor/fxbridge.js` + `motion/vendor/moves.js` | محرك الحركة الأصلي (MIT، انظر LICENSE في المجلد نفسه) |
| `motion/carousel-motion.js` | `CM`: يضع إطار الكاروسيل داخل مساحة الريل، ويحوّل أي حركة إلى حلقة مغلقة |
| `motion/carousel-moves.js` | `CM.MOVES`: الحركات المئة وطريقة تكييف كل واحدة |
| `motion/carousel-styles.js` | `CM.STYLES` و`CM.TEMPLATES`: الستايلات السبعة عشر وربطها بالقوالب |
| `motion/studio-motion.js` | `SM`: ستايل حركة لكل كاروسيل داخل الاستوديو (كاميرا، علامة العنوان، الصفوف، ضربة الرقم) |
| `motion/lab/` | مختبر المعاينة: `node lab/render.js sheet|mp4|style <out> <arg>` |

## الاستعمال في الاستوديو
في `day.js` أضف لكل كاروسيل `"mstyle": "<مفتاح الستايل>"`. إن غاب يُشتق من القالب (`skin`) وترتيب الكاروسيل في اليوم، فلا يتكرر ستايل في اليوم نفسه.

**الحركة من الفكرة (`idea-first.md`):**
- اختر `mstyle` لإحساس الفكرة، لا للجلد. بلا `mstyle` يتحرك كل كاروسيل بالجلد نفسه بالطريقة نفسها، و`check.js` ينبّه لذلك.
- **`mstyle` في الشريحة نفسها** يتقدّم على ستايل الكاروسيل: `{"kind": "ecover", "anim": true, "mstyle": "story", …}`.
- `"fig": {"type": "scene", "name": "…", "place": "top", "w": 1000}`: المشهد في أعلى الشريحة بعرض أكبر، والعنوان تحته. يصلح لأي `fig`.
- شريحتان متحركتان (`anim`) على الأكثر. المشهد بلا `anim` يُنشر صورة ثابتة.
- `feel` و`motion` في الشريحة لا أثر لهما في محرك التصدير الحالي. القيم المعروفة لـ`feel`: `calm`، `premium`، `corporate`، `playful`، `energetic`.
- جدول «القالب ← الستايلات» اقتراح للبداية، لا ربط إلزامي.

## الستايلات السبعة عشر
| المفتاح | الاسم | الإحساس | الكاميرا | علامة العنوان | الصفوف | ضربة الرقم/الدعوة | الغلاف |
|---|---|---|---|---|---|---|---|
| `studio` | الاستوديو | editorial | push | marker | check | circle | swish |
| `plug` | لوحة التوصيل | editorial | none | line | tick | box | push |
| `split` | الشاشة المقسومة | punch | none | shine | bar | snap | snap |
| `founder` | المؤسس يحكي | calm | ken | pen | circle | circle | hand |
| `story` | الحكاية السينمائية | calm | ken | glow | glow | glow | dolly |
| `motionFilm` | فيلم الموشن | punch | push | shine | circle | snap | swish |
| `oneTake` | اللقطة الواحدة | onetake | drift | line | tick | zoom | push |
| `machine` | الآلة المرسومة | editorial | none | bracket | badge | bracket | push |
| `beat` | على الإيقاع | punch | none | shine | flash | shake | snap |
| `podcast` | البودكاست | calm | hand | pen | circle | circle | hand |
| `board` | لوحة التحقيق | editorial | none | stamp | pin | stamp | swish |
| `compare` | القائمتان المتقابلتان | editorial | none | line | tick | circle | push |
| `wheel` | العجلة | editorial | none | bracket | circle | ring | push |
| `cutaway` | المقطع الجانبي | onetake | drift | line | bar | ring | pull |
| `map` | الخريطة | calm | drift | pen | circle | circle | ken |
| `tour` | جولة المنصة | editorial | none | shine | tick | ring | push |
| `ad2` | وجه وشاشات موشن | punch | ken | shine | check | snap | swish |

## القالب ← الستايلات والحركات المناسبة
القوالب أربعة: `authority` و`cinematic` و`diagram` و`hand`. الحركات المقترحة لمختبر الحركة وللمعاينة، والمحرر يختار حركة كل شريحة من ستايل الحركة (`mstyle`).
| القالب | الستايلات | حركات مقترحة |
|---|---|---|
| cinematic | story، founder، ad2 | kenBurns، blurIn، coverStory، lightRays، scrollReveal، ayahCalm، lightLeak |
| authority | studio، plug، tour، compare، motionFilm | terminalType، typewriter، counter، ringStat، barChart، highlight، checklist، postCard |
| diagram | machine، wheel، cutaway، oneTake، map | beamConnect، wordPath، craneUp، tilt3D، lineChartDraw، dotMap |
| hand | map، compare، board | qalamWrite، highlight، doodleBoil، redact، morphWord |

## أنواع التكييف
| النوع | المعنى | عدد الحركات |
|---|---|---|
| `loop` | دخول يكتمل ثم يتلاشى ويعاد | 46 |
| `swap` | انتقال داخل الشريحة نفسها A←B←A | 20 |
| `wave` | تتحرك ذهاباً وإياباً | 9 |
| `native` | دورية أصلاً | 6 |
| `na` | لا تناسب الكاروسيل (تُعرض كبطاقة شرح) | 2 |
| `rule` | قاعدة مونتاج لا حركة مرئية | 1 |
| `person` | تحتاج صورة مقصوصة للمتحدث | 16 |

## الحركات المئة
| # | المعرّف | الفئة | الاسم | التكييف | الشرائح المناسبة |
|---|---|---|---|---|---|
| 1 | `caption` | text | كلمة تولّع | loop | text، quote |
| 2 | `blurIn` | text | ضباب يصفى | loop | text، cover |
| 3 | `riseUp` | text | طلعة متتابعة | loop | cover، text |
| 4 | `wordSwap` | text | كلمة تتبدّل | loop | cover، text |
| 5 | `focus` | text | عدسة التركيز | loop | text، quote |
| 6 | `decrypt` | text | فك الشفرة | loop | cover، text |
| 7 | `counter` | text | عدّاد | loop | stat |
| 8 | `crossZoom` | transition | زوم مدموج | swap | compare، shot |
| 9 | `softWipe` | transition | مسحة | swap | compare |
| 10 | `iris` | transition | فتحة دائرية | swap | compare |
| 11 | `whip` | transition | سحبة | swap | compare |
| 12 | `pushIn` | camera | دخلة | wave | photo، shot، cover |
| 13 | `pullOut` | camera | طلعة للخلف | wave | shot، photo |
| 14 | `zoomWipe` | transition | زوم ومسحة | swap | compare، shot |
| 15 | `notifs` | card | إشعارات | loop | list، cover |
| 16 | `highlight` | card | قلم تحديد | loop | text، quote |
| 17 | `shine` | card | لمعة | native | cta، signature، cover |
| 18 | `jcut` | rule | صوت يسبق | na |  |
| 19 | `matchCut` | rule | قطع مطابق | rule | cover، text |
| 20 | `ramp` | rule | تبطيء الضربة | native | stat |
| 21 | `typewriter` | text | آلة كاتبة | loop | text، code |
| 22 | `kashida` | text | مطّ الكشيدة | loop | text، cover |
| 23 | `dotZoom` | transition | زوم داخل النقطة | swap | compare |
| 24 | `dipFade` | transition | غمضة لون | swap | compare |
| 25 | `slideOver` | transition | كرت يغطي | swap | compare، shot |
| 26 | `clockWipe` | transition | عقرب الساعة | swap | compare، stat |
| 27 | `slices` | transition | شرائح | swap | compare |
| 28 | `glitch` | transition | قلتش | swap | compare |
| 29 | `flip` | transition | قلبة | swap | compare |
| 30 | `lightLeak` | transition | تسريب ضوء | swap | compare، photo |
| 31 | `handheld` | camera | كاميرا باليد | wave | photo |
| 32 | `kenBurns` | camera | كين بيرنز | wave | photo، cover |
| 33 | `snapZoom` | camera | زوم الضربة | native | stat، cover |
| 34 | `shake` | camera | رجّة | native | stat، cta |
| 35 | `rackFocus` | camera | تحويل الفوكس | wave | cta، shot |
| 36 | `parallax` | camera | بارالاكس | wave | cover، photo |
| 37 | `dollyZoom` | camera | دولي زوم | wave | cover |
| 38 | `scrollReveal` | text | كشف بالقراءة | loop | text، quote |
| 39 | `wordDrop` | text | كلمات تطيح | loop | cover، text |
| 40 | `rubberPop` | text | فرقعة مطاطية | loop | cover، text |
| 41 | `strokeFill` | text | خط يرتسم ويتعبّى | loop | stat، cover |
| 42 | `versus` | text | ضد | loop | compare |
| 43 | `wordPath` | text | مسار الكلمات | loop | diagram، list |
| 44 | `lowerThird` | card | اسم وتعريف | loop | photo، signature |
| 45 | `checklist` | card | قائمة صح | loop | list |
| 46 | `priceTag` | card | بطاقة سعر | loop | cta، stat |
| 47 | `ctaPulse` | card | زر ينبض | loop | cta |
| 48 | `compare` | card | قبل وبعد | loop | compare، shot |
| 49 | `ringStat` | card | حلقة نسبة | loop | stat |
| 50 | `barChart` | card | أعمدة تكبر | loop | stat، diagram |
| 51 | `orbit` | camera | مدار | person | photo، cover |
| 52 | `couchWall` | card | جدار الكنبة | person | cover، photo |
| 53 | `uiWorld` | card | عالم الواجهات | person | cover، photo |
| 54 | `frameBreak` | card | كسر الإطار | person | cover |
| 55 | `headlineWall` | card | جدار العناوين | person | cover |
| 56 | `doodleBoil` | card | رسومات ترجف | person | photo، cover |
| 57 | `coverStory` | card | غلاف مجلة | person | cover |
| 58 | `glassType` | text | كلام زجاجي | loop | cover، photo |
| 59 | `phoneMockup` | camera | الفيديو داخل الجوال | loop | shot |
| 60 | `greenScreen` | card | قرين سكرين بالنص | person | shot، photo |
| 61 | `paperCut` | card | قصاصة ورق | person | cover، photo |
| 62 | `ijamDrop` | text | نقاط تنزل | loop | text، cover |
| 63 | `qalamWrite` | text | القلم يكتب | loop | text، cover |
| 64 | `videoText` | text | كلمة بالفيديو | loop | cover |
| 65 | `stickerFreeze` | card | ستيكر | person | cover |
| 66 | `joinSnap` | text | حروف تتلاصق | loop | text، cover |
| 67 | `kufiGrid` | text | كوفي مربع | loop | cover |
| 68 | `beamConnect` | card | شعاع الربط | loop | diagram |
| 69 | `pageTurnRTL` | transition | صفحة كتاب عربي | swap | compare، text |
| 70 | `lightRays` | card | أشعة من وراك | person | photo، signature |
| 71 | `tilt3D` | camera | ميلة الفصل | loop | cover، diagram |
| 72 | `dynamicIsland` | card | الجزيرة تتمدد | loop | cta، shot |
| 73 | `redact` | text | الحقيقة تنكشف | loop | text، quote |
| 74 | `ayahCalm` | text | آية بسكينة | loop | quote |
| 75 | `cloneTrio` | card | نسخ مني | person | compare |
| 76 | `nuqtaCurtain` | transition | ستارة نقاط القلم | swap | compare |
| 77 | `dotMap` | card | خريطة نقاط | loop | diagram، stat |
| 78 | `rimOutline` | card | خط حولك | person | photo، signature |
| 79 | `craneUp` | camera | رافعة | wave | diagram، list |
| 80 | `morphWord` | text | كلمة تذوب بكلمة | loop | compare، text |
| 81 | `terminalType` | card | طرفية | loop | code |
| 82 | `glassLens` | transition | عدسة زجاج | swap | compare، shot |
| 83 | `lineChartDraw` | card | خط يرتسم | loop | stat، diagram |
| 84 | `girihBloom` | card | زخرفة تتفتح | person | photo، signature |
| 85 | `speechBubble` | card | فقاعة كلام | person | photo، quote |
| 86 | `punchCut` | camera | كاميرا ثانية | native | photo |
| 87 | `scanLine` | transition | خط المسح | swap | compare، shot |
| 88 | `postCard` | card | بوست يطلع | loop | quote، cover |
| 89 | `bodyFollow` | camera | الكاميرا تلحقك | wave | photo |
| 90 | `echoStack` | text | صدى الكلمة | loop | cover |
| 91 | `palmHold` | card | بكفّك | person | cta، stat |
| 92 | `bentoCut` | transition | قص البنتو | swap | compare، diagram |
| 93 | `receiptPrint` | card | فاتورة تطبع | loop | list، cta |
| 94 | `searchBar` | card | بحث وجواب | loop | cover، text |
| 95 | `swishSettle` | camera | سحبة وتستقر | loop | cover، photo |
| 96 | `warpWave` | text | موجة | loop | text، quote |
| 97 | `doorway` | transition | باب ينفتح | swap | compare |
| 98 | `pointerCursor` | card | مؤشر ينقر | native | shot |
| 99 | `lumaMelt` | transition | ذوبان الضوء | swap | compare، photo |
| 100 | `motionEcho` | camera | صدى الحركة | na |  |

## المشاهد الشارحة المتحركة (9 ديسمبر 2026)
رسم مرسوم في `studio/motion/carousel-scenes.js` يشرح الفكرة ويتحرك في فيديو الشريحة. الإطار الأول = الأخير = الصورة الثابتة، والألوان من الستايل وبراندك.
الاستعمال في أي شريحة تحريرية (`edef` وأخواتها، والغلاف `ehero` إن كان مشهداً مرسوماً): `"fig": {"type": "scene", "name": "<الاسم>", ...خياراته}`. الشريحة تُصدَّر فيديو تلقائياً.

| الاسم | ماذا يشرح | يتحرك | خيارات |
|---|---|---|---|
| `road` | «العائق أنت» / من يصل إلى الهدف | عناصر تصطدم في الطريق، ثم «أنت» تقفز في الوسط بحلقات | `goal`، `you` |
| `neon` | أطفئ ما يشتتك | حبل يُسحب، الكلمة تنطفئ ثم تعود بوميض | `text`، `word` |
| `phone` | قبل/بعد إعداد واحد | مؤشر ينقر المفتاح، البطاقات تتبدل، النجمة تضيء وتُشطب | `cards` (4)، `on` |
| `scan` | رقم كبير فيه ثغرات | خط فحص يمسح الرقم ويكشف نقاطاً، وشريط يمتلئ | `num`، `holes`، `segs` |
| `grid` | حجم كبير في وقت قصير | النوافذ تمتلئ بالتتابع، وعدّاد الأيام يتقدم | `n`، `days`، `label` |
| `iso` | الأداة تعمل عنك | حاوية ترتفع وتنقلب، وحبّة الحالة تتبدل (3 كلمات) | `steps` |
| `conveyor` | مراحل بالترتيب | ثلاث أدوات تنزل على الورقة، والسير ينقلها | `tools` |
| `sorter` | من يقرر ماذا | ذراع تفرز ورقتين إلى صندوقين | `a`، `b` |
| `stations` | نظام البيع محطات (من أين يأتي المشتري، وأين يتسرّب) | لوح مجسّم: المحطات تنبثق من اليمين إلى اليسار ويمتد الطريق إليها، ثم يمشي الزوار ويقلّون من محطة إلى أخرى، وتنبض المحطة الأهم | `stations` (2–6: `{name, kind, hero}`، و`kind`: `phone`·`screen`·`building`·`house`·`box`)، `counts`، `people:false`، `focus` |
| `peopleGrid` | «من كل 100، كم يصل؟» | 100 أيقونة تظهر رمادية، ثم يتلوّن الرقم ويُعدّ بجانبها | `n`، `of`، `label`، `unit` |

**المحطات المجسّمة (10 ديسمبر 2026، من ستايل «المخطط المجسّم» في مونتاج الريلز 2.16.0):** `stations` للغلاف أو شريحة «نظامك»، و`peopleGrid` لشريحة الرقم، و`stations` مع `focus` لشريحة تشرح محطة واحدة. ست محطات على الأكثر وكلمة لكل محطة، والأرقام (`counts` و`n`) من نص الشريحة فقط. مثال:
```json
{ "kind": "edef", "title": "نظام البيع عندك [في 4 محطات]", "anim": true,
  "fig": { "type": "scene", "name": "stations", "stations": [ {"name": "الإعلان", "kind": "phone"}, {"name": "الصفحة", "kind": "screen"}, {"name": "الرسائل", "kind": "building"}, {"name": "البيع", "kind": "box", "hero": true} ] } }
```

**المشاهد المجسّمة (3D):** `word3d` و`domino3d` و`funnel3d` و`steps3d` و`balance3d` و`layers3d` و`phone3d` و`iceberg3d`. ضوء وظل ومنظور حقيقي، مع `"place": "hero"` ليصير المشهد بطل الشريحة. الجدول والخيارات ومتى لا تستعملها في `motion-3d.md`.

القاعدة: مشهد واحد في الكاروسيل غالباً، واثنان على الأكثر، وكل نص داخل المشهد كلمة أو كلمتان من الشريحة نفسها.
الستايلات المنسوخة تحدد المشهد في خطوتها: `"scene": "<الاسم>"` في `flow.beats`، فاكتب الشريحة بـ`fig` من النوع `scene` وبالاسم نفسه.

## ابتكار مشهد جديد حسب الموضوع
المكتبة نقطة بداية لا حدّ. قبل كتابة أي كاروسيل اسأل عن فكرته الأساسية: **ما الصورة التي تشرحها في ثانيتين قبل أن تُقرأ؟**

### 1) القرار: مكتبة أم ابتكار؟
1. اكتب الفكرة في جملة واحدة: «X يحدث لـ Y بسبب Z».
2. ابحث عن مشهد يطابقها في الجدول أعلاه، وفي `motion/my-scenes.js` (مشاهد سبق ابتكارها: `node tools/scene_preview.js --list`).
3. إن طابقها مشهد بخيارات مختلفة (نصوص، أعداد) فاستعمله.
4. إن لم يطابقها أي مشهد، أو كان المطابق يشرح فكرة أخرى بالقوة، فابتكر مشهداً. هذا مطلوب لا ممنوع: الهدف أن تُفهم الفكرة، لا أن نعيد استعمال ما عندنا.
5. سقف اليوم: مشهد جديد واحد أو اثنان. الباقي من المكتبة أو من حركات الستايل.

### 2) تصميم المشهد قبل الكود
- **الاستعارة:** شيء ملموس يعرفه القارئ (طريق، ميزان، قمع، باب، جسر، سلّم، دلو يتسرّب، إشارة مرور...). اختر ما يحمل الفكرة، لا ما يزيّنها.
- **ثلاث ضربات على الأكثر:** الحالة الأولى، ثم ما يتغير، ثم النتيجة. اكتبها بالثواني قبل الرسم، مثلاً: «0.4–1.4 الماء يتسرب من الثقب · 1.6–2.2 يد تسدّه · 2.4–3.2 الدلو يمتلئ».
- **الإطار الأخير هو الرسالة:** يُفهم وحده كصورة ثابتة، فهو صورة الشريحة.
- **نص قليل:** كلمة أو كلمتان من الشريحة نفسها. لا أرقام أو أسماء غير موجودة في النص.

### 3) العقد التقني
اكتب المشهد في `studio/motion/my-scenes.js` (ملفك، لا يمسّه تحديث الإضافة). في أوله مثال جاهز للنسخ.
```js
(function () {
  const SC = window.SC; if (!SC) return;
  const { TAU, pr, eo, eio, back, rr, txt, ring, check, person, sparks, pill, cursorTap } = SC.h;
  SC.scenes.leakyBucket = { W: 900, H: 600, draw(X, t, o, c) { /* ... */ } };
})();
```
- `t` من 0 إلى `SC.T` (6.6 ث). **الرسم عند t=0 يساوي الرسم عند t=6.6** (الحالة النهائية): الحركة تبدأ من النهاية، تذهب، ثم تعود إليها.
- الحركة بين 0.2 و3.5 ث تقريباً، ثم ثبات 2.5 ث على الأقل للقراءة.
- الألوان من `c` فقط: `ink` و`acc` و`bg` و`mut` و`paper`. لا لون ثابت إلا الأبيض وأخضر علامة الصح.
- العرض 900 على الأكثر. الكلمة العربية ترسم كاملة (`txt`)، والأرقام لاتينية، ولا إيموجي: ارسم الأيقونة.
- الأدوات في `SC.h`: `pr(t,a,b)` نسبة التقدم بين ثانيتين، و`eo`/`eio`/`back` منحنيات، و`txt` نص عربي (`{max}` يصغّره ليتسع)، و`ring` حلقة نبض، و`check` علامة صح ترتسم، و`person` و`sparks` و`pill` و`cursorTap`.

### 4) الفحص ثم العرض
```bash
node tools/scene_preview.js leakyBucket '{"a":"يتسرّب"}' /tmp/leaky.jpg
```
يرسم 8 لحظات بألوانك ويطبع: هل أول إطار = آخر إطار، ومتى تبدأ الحركة ومتى تثبت. أصلح كل ❌ و⚠️، ثم انظر إلى الصورة بعينك: هل تُفهم الفكرة من الإطار الأخير وحده؟
بعدها ضعه في الشريحة (`"fig": {"type": "scene", "name": "leakyBucket"}`)، وصدّر الفيديو، واعرضه على صاحب الحساب مع المحتوى، وقل إنه مشهد جديد.

**لا تعرض النسخة الأولى:** ارسم، وانظر إلى الصورة، وحسّن الحجم والمسافات والتباين، ثم ارسم مرة ثانية. ولمشهد مجسّم اتبع `motion-3d.md` ← «مشهد مجسّم جديد».

### 5) بعد الاعتماد
المشهد المعتمد يبقى في `my-scenes.js` ويُستعمل في كاروسيلات قادمة. وإن تكرر نجاحه فانقله إلى المكتبة (`carousel-scenes.js`) وأضف سطره في جدول المشاهد.

## قواعد ثابتة
- لا تفكيك لحروف الكلمة العربية؛ الكلمة تتحرك كاملة.
- بطل واحد يتحرك في كل لحظة، وضربتان أو ثلاث في الشريحة على الأكثر.
- لا أرقام أو أسماء مخترعة داخل الحركة: كل نص يأتي من الشريحة نفسها.
- كل كاروسيل في اليوم بستايل مختلف.
