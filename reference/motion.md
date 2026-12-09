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
| القالب | الستايلات | حركات مقترحة |
|---|---|---|
| comic | split، beat، board، podcast | speechBubble، stickerFreeze، rubberPop، doodleBoil، wordDrop، shake |
| cinematic | story، founder، ad2 | kenBurns، blurIn، coverStory، lightRays، scrollReveal، ayahCalm، lightLeak |
| authority | studio، plug، tour، compare، motionFilm | terminalType، typewriter، counter، ringStat، barChart، highlight، checklist، postCard |
| diagram | machine، wheel، cutaway، oneTake، map | beamConnect، wordPath، craneUp، tilt3D، lineChartDraw، dotMap |
| handwriting | map، compare، board | qalamWrite، highlight، doodleBoil، redact، morphWord |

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

القاعدة: مشهد واحد في الكاروسيل غالباً، واثنان على الأكثر، وكل نص داخل المشهد كلمة أو كلمتان من الشريحة نفسها.
الستايلات المنسوخة تحدد المشهد في خطوتها: `"scene": "<الاسم>"` في `flow.beats`، فاكتب الشريحة بـ`fig` من النوع `scene` وبالاسم نفسه.

## قواعد ثابتة
- لا تفكيك لحروف الكلمة العربية؛ الكلمة تتحرك كاملة.
- بطل واحد يتحرك في كل لحظة، وضربتان أو ثلاث في الشريحة على الأكثر.
- لا أرقام أو أسماء مخترعة داخل الحركة: كل نص يأتي من الشريحة نفسها.
- كل كاروسيل في اليوم بستايل مختلف.
