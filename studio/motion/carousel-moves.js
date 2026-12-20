/* ══════ carousel-moves.js — الحركات المئة بصيغة الكاروسيل (8 ديسمبر 2026) ══════
   كل حركة من كتالوج مونتاج الريلز (كتالوج مونتاج الريلز) لها هنا:
   {n, id, cat, name, fam, energy, desc, how, kinds, note, dur, sample, bg, theme, demo(fx,t)}
   - how: طريقة تكييفها للكاروسيل (انظر الشرح فوق DEF).
   - kinds: أنواع الشرائح التي تناسبها.
   - demo: مثال جاهز بمدة dur (6 ث افتراضياً) أوله = آخره. الإحداثيات بلغة الريل (النافذة y من 285 إلى 1635).
   الاستعمال: CM.draw(X, fx, 'riseUp', t)  أو  CM.move('riseUp').demo(fx, t) بعد CM.begin(X).
   ⚠ الأرقام والنصوص في الأمثلة للعرض فقط. في المنشور: أرقامك الحقيقية وحدها.
   الاسم والمعرّف والمجال والمنتج في الأمثلة من brand.js (BRAND) إن كان محمّلاً، وإلا قيم محايدة. */
(function () {
  const G = window, CM = G.CM; if (!CM) throw new Error('carousel-moves: حمّل carousel-motion.js أولاً');
  /* هوية المدرب للأمثلة: من brand.js إن وُجد، وإلا قيم محايدة. لا أسعار ولا أسماء حقيقية هنا */
  const BRN = () => (typeof G.BRAND === 'object' && G.BRAND) || {};
  const bName = () => BRN().name || 'اسمك هنا';
  const bHandle = () => BRN().handle || '@yourhandle';
  const bField = () => BRN().field || 'مجالك';
  const bBrand = () => BRN().brandName || 'علامتك';
  const bOffer = () => { const o = (BRN().offers || [])[0]; return (o && String(o.name || '').split(' — ')[0]) || 'برنامجك التدريبي'; };
  /* بيانات الكتالوج (كتالوج مونتاج الريلز): [رقم، المعرّف، الفئة، الاسم، العائلات، الطاقة، الوصف الأصلي] */
  const CAT = [
    [1, "caption", "text", "كلمة تولّع", [], 3, "الكلمة اللي تنقال الحين داخل كبسولة تنزلق من كلمة لكلمة. الكابشن ينقرا بلا صوت."],
    [2, "blurIn", "text", "ضباب يصفى", ["calm"], 1, "كل كلمة تطلع من غباش لحدّة وتستقر. للجمل الهادية."],
    [3, "riseUp", "text", "طلعة متتابعة", ["editorial", "punch", "onetake"], 2, "الكلمات تطلع من خط مخفي وحدة ورا الثانية من اليمين، وتطلع لفوق بالنهاية."],
    [4, "wordSwap", "text", "كلمة تتبدّل", ["punch"], 3, "الجملة ثابتة والكلمة الأخيرة تلف بسبرنق. حلوة للهوك."],
    [5, "focus", "text", "عدسة التركيز", ["calm", "editorial"], 1, "الجملة مغبشة إلا كلمة، وأقواس زوايا تنتقل بين الكلمات المهمة."],
    [6, "decrypt", "text", "فك الشفرة", ["punch"], 3, "حروف عربية عشوائية تتقلب وتستقر من اليمين، والوصلات سليمة."],
    [7, "counter", "text", "عدّاد", ["punch", "editorial"], 3, "كل خانة تلف لحالها وتوقف بالتتابع مع ارتداد. للأرقام القوية."],
    [8, "crossZoom", "transition", "زوم مدموج", ["onetake", "punch"], 2, "المشهدين يندمجون بزوم وغباش يبلغ ذروته بالنص. يحس إنها لقطة وحدة."],
    [9, "softWipe", "transition", "مسحة", ["calm", "editorial"], 1, "المشهد الجديد يمسح من اليمين لليسار بحافة مموّهة."],
    [10, "iris", "transition", "فتحة دائرية", ["onetake"], 2, "نقطة تكبر وتبلع الشاشة وتكشف المشهد اللي بعده."],
    [11, "whip", "transition", "سحبة", ["punch"], 3, "سحبة سريعة لليسار بغباش حركة، بلا قص."],
    [12, "pushIn", "camera", "دخلة", ["calm", "onetake", "editorial"], 1, "زوم 1 إلى 1.12 خلال 1.6 ث على الجملة المهمة، والخلفية تغبش شوي."],
    [13, "pullOut", "camera", "طلعة للخلف", ["onetake"], 2, "نبدأ لاصقين بالعنصر والكاميرا ترجع وتكشف اللي حوله."],
    [14, "zoomWipe", "transition", "زوم ومسحة", ["punch"], 3, "المقطع ينسحب لقدّام بسرعة، وبذروة الزوم المشهد الجاي يمسح من اليمين."],
    [15, "notifs", "card", "إشعارات", ["editorial", "punch"], 2, "كل نقطة تنزل كإشعار جوال، واللي قبلها تنزاح لتحت."],
    [16, "highlight", "card", "قلم تحديد", ["editorial", "calm"], 1, "ضربة ماركر ورا الكلمة من اليمين لليسار، وخط تحت كلمة ثانية."],
    [17, "shine", "card", "لمعة", ["punch", "editorial"], 2, "لمعة مايلة تعبر السعر والزر كل ثانيتين. للأسعار والطلب."],
    [18, "jcut", "rule", "صوت يسبق", ["calm", "punch", "onetake", "editorial"], 0, "قاعدة: صوت اللقطة الجاية يبدأ قبل صورتها بـ4–12 فريم فتختفي القصّة."],
    [19, "matchCut", "rule", "قطع مطابق", ["onetake"], 0, "قاعدة: الشكل يكمل بنفس المكان والحجم باللقطة الثانية، والحركة مستمرة."],
    [20, "ramp", "rule", "تبطيء الضربة", ["punch"], 3, "سرعة عادية ثم 25% بلحظة الضربة ثم ترجع (FX.ramp)."],
    [21, "typewriter", "text", "آلة كاتبة", ["calm", "editorial", "onetake"], 1, "النص ينكتب بمؤشر والحروف ما تنكسر."],
    [22, "kashida", "text", "مطّ الكشيدة", ["editorial", "punch"], 2, "الكلمة المهمة تتمدد بالعرض بالكشيدة ثم ترجع. حركة عربية خالصة."],
    [23, "dotZoom", "transition", "زوم داخل النقطة", ["onetake"], 2, "نقطة آخر الكلمة، الكاميرا تدخلها لين تصير الشاشة كلها."],
    [24, "dipFade", "transition", "غمضة لون", ["calm", "editorial"], 1, "المشهد يغيب بلون الخلفية لحظة ويطلع اللي بعده، مع نفَس زوم خفيف. فاصل هادي بين فكرتين."],
    [25, "slideOver", "transition", "كرت يغطي", ["calm", "editorial", "onetake"], 1, "المشهد الجديد يطلع من تحت ككرت بزوايا دائرية ويغطي القديم، والقديم يرجع لورا ويغمق."],
    [26, "clockWipe", "transition", "عقرب الساعة", ["editorial", "punch"], 2, "المشهد الجاي ينكشف بدورة عقرب من فوق. للوقت والمراحل («بعد ساعة»)."],
    [27, "slices", "transition", "شرائح", ["punch", "editorial"], 2, "المشهد الجديد يطلع من شرائح طولية تعرض من اليمين لليسار، بحافة بلون الهوية."],
    [28, "glitch", "transition", "قلتش", ["punch"], 3, "كتل من الصورة تنزاح وتومض لنص ثانية ويقلب المشهد. للتقنية والتحديثات والضربة."],
    [29, "flip", "transition", "قلبة", ["punch", "editorial"], 2, "الإطار ينقلب ككرت بمنظور والمشهد الثاني على ظهره. للمقارنة: الوجه والقفا."],
    [30, "lightLeak", "transition", "تسريب ضوء", ["calm", "onetake"], 1, "بقع ضوء دافية من ألوانك تعبر الشاشة والمشهد يتبدل تحتها. ناعمة وسينمائية."],
    [31, "handheld", "camera", "كاميرا باليد", ["calm", "onetake", "editorial"], 1, "حركة صغيرة مستمرة كأن أحد ماسك الكاميرا. تعطي اللقطة الثابتة حياة."],
    [32, "kenBurns", "camera", "كين بيرنز", ["calm", "editorial"], 1, "زوم وتحريك بطيء من نقطة لنقطة على لقطة ثابتة أو صورة، بلا ما يبين طرف فاضي."],
    [33, "snapZoom", "camera", "زوم الضربة", ["punch"], 3, "قفزة زوم سريعة بلحظة الكلمة المهمة ترتد وتثبت، وترجع بعدين."],
    [34, "shake", "camera", "رجّة", ["punch"], 3, "رجّة كاميرا قوية بلحظة الضربة تخف وتختفي بأقل من ثانية."],
    [35, "rackFocus", "camera", "تحويل الفوكس", ["calm", "onetake", "editorial"], 1, "الحدّة تنتقل من اللي قدّام للي ورا (أو العكس). تكشف الصورة الكبيرة."],
    [36, "parallax", "camera", "بارالاكس", ["onetake", "editorial"], 2, "طبقات تتحرك بسرعات مختلفة، القريبة أسرع، فيبين عمق بلقطة وحدة."],
    [37, "dollyZoom", "camera", "دولي زوم", ["onetake", "punch"], 2, "الشخص ثابت بحجمه والخلفية تنفتح وراه. للحظة الصدمة أو الإدراك."],
    [38, "scrollReveal", "text", "كشف بالقراءة", ["calm", "onetake", "editorial"], 1, "الجملة باهتة وكل كلمة تصحى (من غباش وميلة) لما تنقال."],
    [39, "wordDrop", "text", "كلمات تطيح", ["punch", "onetake"], 2, "كل كلمة تطيح من فوق وتنط وتستقر، وبالنهاية تطيح لتحت."],
    [40, "rubberPop", "text", "فرقعة مطاطية", ["punch"], 3, "كلمة وحدة تفرقع وتتمطط مثل المطاط مع خطوط ضربة. للضربة والكلمة المفتاح."],
    [41, "strokeFill", "text", "خط يرتسم ويتعبّى", ["editorial", "calm"], 2, "حدود الكلمة ترتسم ثم تتعبّى من تحت لفوق بموجة. الكلمة كاملة، الحروف ما تنفك."],
    [42, "versus", "text", "ضد", ["punch", "editorial"], 3, "كلمتين يدخلون من الجهتين ويتواجهون وعلامة × بالنص، وبعدين وحدة تفوز."],
    [43, "wordPath", "text", "مسار الكلمات", ["onetake"], 2, "الكلمات على مسار والكاميرا تمشي من كلمة لكلمة بلقطة وحدة، والخط يتلوّن ورا."],
    [44, "lowerThird", "card", "اسم وتعريف", ["editorial", "calm"], 1, "شريط بلون الهوية ينمو ويطلع منه الاسم ثم التعريف، تحت يمين داخل المنطقة الآمنة."],
    [45, "checklist", "card", "قائمة صح", ["editorial", "onetake"], 2, "كل نقطة دايرة تتعبّى وصح يرتسم، والخط بين النقاط يتقدم."],
    [46, "priceTag", "card", "بطاقة سعر", ["punch", "editorial"], 3, "بطاقة تتأرجح، السعر القديم ينشطب والجديد يعد لتحت لين يوقف."],
    [47, "ctaPulse", "card", "زر ينبض", ["punch", "calm", "onetake"], 2, "زر بلون الهوية بحلقات نبض، وإصبع ينقره. لآخر الفيديو: سجّل، اكتب، تابع."],
    [48, "compare", "card", "قبل وبعد", ["editorial", "onetake"], 2, "خط فاصل يمشي من اليمين ويكشف «بعد»، ويتمرجح مثل سلايدر المقارنة."],
    [49, "ringStat", "card", "حلقة نسبة", ["editorial", "calm", "onetake"], 1, "حلقة تتعبّى للنسبة والرقم يعد بنصها، وتحتها شنو تعني."],
    [50, "barChart", "card", "أعمدة تكبر", ["editorial", "punch"], 2, "أعمدة تطلع بالتتابع وأرقامها تعد، والعمود المهم بلون الهوية والباقي يبهت."],
    [51, "orbit", "camera", "مدار", ["onetake", "punch"], 3, "الكاميرا تلف حولك وكلماتك حلقة تدور: اللي ورا تمر خلفك واللي قدام تمر قدامك، والخلفية تلف بعمق. ماك بس (قصّ الشخص)؛ بلاه ترجع لكرت فيديو."],
    [52, "couchWall", "card", "جدار الكنبة", ["calm", "editorial"], 2, "تنقص من خلفيتك وتنحط بمشهد جديد: قاعد على كنبة ووراك جدار بوستاتك يطلع وحدة وحدة. ماك بس (قصّ الشخص)؛ بلاه ترجع لكرت فيديو."],
    [53, "uiWorld", "card", "عالم الواجهات", ["editorial", "punch"], 2, "كروت تطبيق (بحث، رقم، زر، رسالة) تطفو حولك بأعماق مختلفة: اللي ورا مغبشة وراك، واللي قدام أكبر. أحلى بالقصّ (ماك)، وتشتغل بلاه."],
    [54, "frameBreak", "card", "كسر الإطار", ["punch", "editorial"], 3, "أنت داخل كرت، وحافته تنزل لين راسك يطلع برّاه، والكلمة الكبيرة ورا راسك. ماك بس (قصّ الشخص)؛ بلاه ترجع لكرت فيديو."],
    [55, "headlineWall", "card", "جدار العناوين", ["editorial"], 2, "لوحة وراك، والعناوين ورق ممزق ينلزق وحدة وحدة بدبوس وخيط بينهم، والكاميرا ترجف مع كل لزقة. ماك بس (قصّ الشخص)؛ بلاه ترجع لكرت فيديو."],
    [56, "doodleBoil", "card", "رسومات ترجف", ["punch", "calm"], 2, "دايرة وسهم ونجوم بخط اليد ترتسم حولك، والخط يغلي (ينرسم من جديد 12 مرة بالثانية) مثل الرسوم المتحركة. أحلى بالقصّ (ماك)، وتشتغل بلاه."],
    [57, "coverStory", "card", "غلاف مجلة", ["editorial", "punch"], 3, "فلاش، وتصير غلاف مجلة: الاسم ورا راسك، سطر العدد، عناوين الغلاف والباركود. ماك بس (قصّ الشخص)؛ بلاه ترجع لكرت فيديو."],
    [58, "glassType", "text", "كلام زجاجي", ["calm", "onetake"], 2, "كلمة كبيرة من زجاج مثلّج تكسر اللي وراها، ولوحة زجاج تحتها بسطر، ولمعة تعبرهم."],
    [59, "phoneMockup", "camera", "الفيديو داخل الجوال", ["onetake", "editorial"], 2, "فيديوك يصغر لين يصير شاشة جوال بواجهة ريلز، والجوال يتمايل بمنظور ثلاثي."],
    [60, "greenScreen", "card", "قرين سكرين بالنص", ["editorial"], 2, "مقال أو لقطة تطلع ورقة كاملة وتمشي ببطء، وقلم يحدد السطر، وأنت مقصوص قدامها تحت. ماك بس (قصّ الشخص)؛ بلاه ترجع لكرت فيديو."],
    [61, "paperCut", "card", "قصاصة ورق", ["calm", "punch"], 2, "تصير ملصق ورق: حافة بيضا ممزقة وملمس ورق وظل، وتنلزق بحركة ستوب موشن 12 فريم. ماك بس (قصّ الشخص)؛ بلاه ترجع لكرت فيديو."],
    [62, "ijamDrop", "text", "نقاط تنزل", ["calm", "editorial"], 2, "السطر يطلع بلا نقاط مثل المصاحف الأولى، والنقاط تنزل وحدة وحدة من اليمين وتستقر بنقرة حبر، وآخرها يلوّن الكلمة المفتاح. ممنوع على نص القرآن."],
    [63, "qalamWrite", "text", "القلم يكتب", ["calm", "editorial"], 1, "كل جزء موصول من الكلمة ينكتب بحافة قلم مايلة، والقلم يرفع بين الأجزاء، والحبر يطلع فاتح ويجف، والنقاط تنحط بعد جزئها."],
    [64, "videoText", "text", "كلمة بالفيديو", ["punch", "onetake"], 3, "كلمة ضخمة والفيديو الحي يشتغل داخل حروفها بس، وبالطلعة الكاميرا تدخل الحرف لين يصير الفيديو الشاشة كلها."],
    [65, "stickerFreeze", "card", "ستيكر", ["punch", "editorial"], 3, "فلاش، والخلفية تصير لون هويتك بنقاط هافتون، وأنت مجمّد ستيكر بحد أبيض يتقشّر، وستيكر كلمة ينلزق. ماك بس (قصّ الشخص)؛ بلاه الفريم كامل يتجمّد صورة بولارويد."],
    [66, "joinSnap", "text", "حروف تتلاصق", ["editorial", "punch"], 2, "الكلمة تطلع حروف منفصلة كل حرف بشكله المنفرد، وبعدين تنسحب لبعض وتتلاصق وتصير الكلمة المتصلة بلمعة على الوصل."],
    [67, "kufiGrid", "text", "كوفي مربع", ["editorial", "punch"], 2, "الكلمة تنبني بلاط على شبكة مثل الخط الكوفي المربع، عمود عمود من اليمين، وبعدين ترجع للنص الحاد بنفس المكان."],
    [68, "beamConnect", "card", "شعاع الربط", ["editorial", "onetake"], 2, "أيقونات حول مركز، ومسارات منحنية بينها، وشعاع ضوء يمشي عليها والعقدة تنبض لما يوصلها. لأي ربط أو سير عمل."],
    [69, "pageTurnRTL", "transition", "صفحة كتاب عربي", ["calm", "editorial"], 1, "الصفحة تنقلب مثل الكتاب العربي (كعبه يمين): خط طي مايل يمشي، وظهر الصفحة باهت، وظل على المشهد الجديد."],
    [70, "lightRays", "card", "أشعة من وراك", ["calm", "onetake"], 1, "أشعة ضوء تطلع من ورا راسك وتلف ببطء. بالقصّ (ماك) الأشعة ورا جسمك؛ بلاه تنزل من فوق مثل ضوء شباك."],
    [71, "tilt3D", "camera", "ميلة الفصل", ["editorial", "onetake"], 2, "الفيديو يصير لوح يميل بمنظور ثلاثي ويصغر، وعنوان الفصل يطفو قدامه، ويرجع. نفس الحركة لكل فصل بالفيديو."],
    [72, "dynamicIsland", "card", "الجزيرة تتمدد", ["calm", "punch", "editorial"], 2, "حبّة سودا فوق تتمدد بسبرنق لكرت فيه أيقونة وسطرين ورقم يعد، ووراها زجاج من الفيديو، وترجع حبّة."],
    [73, "redact", "text", "الحقيقة تنكشف", ["editorial", "punch"], 2, "السطر مكتوب وكلمات مغطاة بأشرطة حبر، كل شريط ينشال بوقت كلمته فتنكشف بلون الهوية، ومع آخر كشف ختم «سري»."],
    [74, "ayahCalm", "text", "آية بسكينة", ["calm"], 1, "الآية بخط عثماني داخل إطار هندسي رفيع يرتسم، والكلمات تطلع بهدوء وحدة وحدة، وآخرها ۝ برقم الآية. للآيات بس، والنص من مصدر موثوق كما هو."],
    [75, "cloneTrio", "card", "نسخ مني", ["punch", "editorial"], 3, "نسختين منك تطلع وراك يمين ويسار بومضة تصفيقة، وعلى كل نسخة ملصق — «فيه 3 أنواع ناس». مع القصّ المتأخر تتحرك كل نسخة بإيقاعها. ماك بس (قصّ الشخص)؛ بلاه 3 كروت فيديو."],
    [76, "nuqtaCurtain", "transition", "ستارة نقاط القلم", ["punch", "editorial"], 2, "معيّنات مايلة بشكل نقطة القلم العربي تكبر من نقطة وتنتشر لين تغطي الشاشة بالمشهد الجديد، وحوافها بلون الهوية."],
    [77, "dotMap", "card", "خريطة نقاط", ["editorial"], 2, "خريطة نقاط تطلع دايرياً من الكويت، دبوس ينبض، وأقواس تطير للمدن وعند كل وصول عدّاد، وتحتها رقم المجموع."],
    [78, "rimOutline", "card", "خط حولك", ["punch", "calm"], 2, "خط بلون الهوية يرتسم على حدودك من فوق راسك للجهتين، وبعدها نقطة مضيئة تلف عليها. ماك بس (قصّ الشخص)؛ بلاه الشعاع يلف على كرت الفيديو."],
    [79, "craneUp", "camera", "رافعة", ["onetake", "editorial"], 2, "الكاميرا تبدأ لاصقة بالفيديو، وترتفع وتميل فوق طاولة كروت حوله، وبالآخر تنزل على الكرت الجاي لين يصير الشاشة."],
    [80, "morphWord", "text", "كلمة تذوب بكلمة", ["calm", "editorial"], 1, "الكلمة الأولى تتغبّش وتذوب، والثانية تتكوّن من نفس السائل، واللون يمشي من الحبر للهوية."],
    [81, "terminalType", "card", "طرفية", ["editorial", "punch"], 2, "نافذة ترمنال: الأمر ينكتب حرف حرف بمؤشر، الناتج يتدفق، دوّامة تحميل، وعلامة صح وتعليق عربي."],
    [82, "glassLens", "transition", "عدسة زجاج", ["calm", "onetake"], 1, "عدسة زجاج تدخل من اليمين وتستقر، داخلها المشهد الجديد مكبّر بلمعة وهامش لوني، وبعدين تكبر لين تغطي الشاشة."],
    [83, "lineChartDraw", "card", "خط يرتسم", ["editorial", "punch"], 2, "المحاور تطلع، الخط ينرسم بقلم مضيء والمساحة تحته تتعبّى، الأرقام تعد، ودبوس على القمة فيه الرقم."],
    [84, "girihBloom", "card", "زخرفة تتفتح", ["calm", "editorial"], 1, "زخرفة مثمّنات ونجوم ثمانية ترتسم من المركز لبرّا وتلف ببطء، وتهدأ لملمس خفيف. آمنة ورا الآية. بالقصّ (ماك) ورا الشخص؛ بلاه فوق الفيديو."],
    [85, "speechBubble", "card", "فقاعة كلام", ["punch", "calm"], 2, "فقاعة كوميك تطلع فوق يسار وجهك وذيلها يأشر على فمك، الكلام ينكتب داخلها، وتطلع بفرقعة. الوجه من التتبع (ماك)؛ بلاه مكان ثابت."],
    [86, "punchCut", "camera", "كاميرا ثانية", ["punch", "editorial"], 2, "قص مباشر لكروب أقرب والوجه على خط الثلث، يثبت لين آخر الجملة ويرجع — كأنها كاميرا ثانية (وثالثة). الوجه من التتبع (ماك)؛ بلاه نقطة ثابتة."],
    [87, "scanLine", "transition", "خط المسح", ["editorial", "punch"], 2, "خط مضيء ينزل: فوقه المشهد الجديد وتحته القديم مجمّد، وتحت الخط سلِت سكان ممطوط. لقبل وبعد والفحص."],
    [88, "postCard", "card", "بوست يطلع", ["editorial"], 2, "كرت بوست عام بلا شعار منصة يطلع من غباش، الكلام ينكتب مع الصوت، الأرقام تعد والقلب ينبض. لقطة حقيقية أو كلامك أنت بس."],
    [89, "bodyFollow", "camera", "الكاميرا تلحقك", ["onetake", "calm"], 1, "كروب خفيف يلحق وجهك بتأخير بسيط والوجه على الثلث، مع ميلان مع حركتك. الوجه من التتبع (ماك)؛ بلاه كاميرا باليد."],
    [90, "echoStack", "text", "صدى الكلمة", ["punch"], 3, "كلمة الهوك مكررة 7 صفوف: النص معبّى بلون الهوية والباقي حدود تبهت، تطلع من النص لبرّا وتنطوي بالآخر."],
    [91, "palmHold", "card", "بكفّك", ["punch", "editorial"], 2, "عنصر (رقم، سعر، منتج) يطفو فوق كفّك ويتمايل لما ترفع إيدك، ويختفي لما تنزلها. الكف من التتبع (ماك)؛ بلاه ثابت تحت يسار."],
    [92, "bentoCut", "transition", "قص البنتو", ["editorial", "onetake"], 2, "المشهد يصغر لخانة بشبكة بنتو، الخانات الثانية تطلع حوله، والكاميرا تنزلق للخانة الجاية وتكبر لين تغطي الشاشة."],
    [93, "receiptPrint", "card", "فاتورة تطبع", ["editorial", "punch"], 2, "ورقة تطلع من طابعة بقفزات: البنود والأسعار، والمجموع يعد ويتظلل، وبالآخر تنقطع وتميل."],
    [94, "searchBar", "card", "بحث وجواب", ["editorial"], 2, "شريط بحث زجاجي: السؤال ينكتب، تنزل اقتراحات، المؤشر ينقر وحدة، والشريط يتحوّل لكرت الجواب."],
    [95, "swishSettle", "camera", "سحبة وتستقر", ["punch", "onetake"], 2, "المشهد يبدأ والكاميرا مزاحة ومايلة بغباش حركة، وتستقر بسرعة وتهدأ. بداية مشهد بلا انتقال."],
    [96, "warpWave", "text", "موجة", ["calm"], 1, "السطر يدخل بموجة تعبر من اليمين لليسار وتهدأ لين يستقر حاد. لجمل البحر والهدوء والتدفق."],
    [97, "doorway", "transition", "باب ينفتح", ["punch"], 3, "المشهد ينقسم لبابين ينفتحون بمنظور ثلاثي، ومن الشق ينزل ضوء، والمشهد الجديد يطلع."],
    [98, "pointerCursor", "card", "مؤشر ينقر", ["editorial"], 1, "سهم ماوس يمشي بمسار ناعم، الزر يكبر لما يحوم عليه، والنقرة تطلع تموّجة. لشرح التطبيقات."],
    [99, "lumaMelt", "transition", "ذوبان الضوء", ["calm", "onetake"], 1, "المشهد الجديد يطلع أول من الأماكن الفاتحة بالقديم، فالضوء يذوب للقطة الثانية."],
    [100, "motionEcho", "camera", "صدى الحركة", ["punch", "onetake"], 2, "نسخ شبح متأخرة تلحق حركتك بلحظة الضربة وتتلوّن بلون الهوية. تحتاج فريم بوقت ثاني؛ أحلى بقصّ الشخص (ماك)."]
  ];
  /* ── أدوات المثال ── */
  const SL = fx => fx.video, SB = fx => fx.videoB, PR = fx => fx.person, FA = fx => () => fx.faceAt();
  const gray = fx => Y => { Y.save(); Y.filter = 'grayscale(1) brightness(0.8)'; fx.videoB(Y); Y.restore(); };
  const pill = (fx, txt, y) => Y => { Y.fillStyle = fx.P.acc; Y.beginPath(); Y.roundRect(190, y, 700, 170, 85); Y.fill(); FXK.text(Y, txt, 540, y + 112, { family: 'display', size: 76, color: '#fff' }); };
  const label = (fx, a, b) => { const X = fx.X, P = fx.P; X.save(); X.fillStyle = 'rgba(248,247,244,.78)'; X.fillRect(0, 285, 1080, 1350); X.fillStyle = 'rgba(13,22,42,.82)'; X.beginPath(); X.roundRect(120, 760, 840, 400, 40); X.fill();
    FXK.text(X, a, 540, 900, { family: 'display', size: 70, color: '#F8F7F4' }); FXK.text(X, b, 540, 1010, { family: 'body', weight: 700, size: 40, color: '#F2A65A', maxWidth: 760 }); X.restore(); };
  
  /* أنواع الشرائح: cover غلاف · text جملة/هوك · quote اقتباس · list قائمة · stat رقم · compare مقارنة · diagram مخطط · shot لقطة شاشة
     · photo صورة المدرب · cta دعوة · code كود/أمر · signature الشريحة الثابتة
     طرق التكييف (how):
     loop   = حركة دخول: الفيديو يبدأ والعنصر مكتمل، ثم يعيد دخوله قبل النهاية (CM.loop)
     native = تعمل كما هي، وأولها = آخرها
     wave   = حركة كاميرا مستمرة تذهب وتعود (CM.wave)، فلا قفزة عند التكرار
     swap   = انتقال داخل الشريحة بين حالتين (قبل ← بعد ← قبل)، لا بين شريحتين: السحب في إنستغرام هو الانتقال
     person = تحتاج صورة المدرب مقصوصة (PNG بشفافية) — tools/cutout ينتجها من أي صورة
     rule   = قاعدة تصميم بين الشرائح، لا حركة داخل الفيديو
     na     = لا معنى لها في الكاروسيل (صوت أو حركة جسم حقيقية) */
  /* بطاقة المنشور بلا أرقام إعجاب (الحركة الأصلية تضع أرقاماً افتراضية لا نملكها): نطلي شريط الأرقام بلون البطاقة */
  const hex = c => { c = c.replace('#', ''); return [0, 2, 4].map(i => parseInt(c.substr(i, 2), 16)); };
  const postCardClean = (fx, t, o) => { FX.postCard(fx, t, o); if (t < o.s) return; const X = fx.X;
    const L = fx.text.layout(X, o.text, { family: 'body', weight: 400, size: 50, maxWidth: 780, lineHeight: 1.5 }), h = 170 + L.lines.length * 75 + 150;
    const kk = fx.E.expoOut(Math.min(1, Math.max(0, (t - o.s) / 0.4))), top = (o.y || 900) - h / 2 + 40 * (1 - kk);
    const a = hex(fx.P.bg), c = a.map(v => Math.round(v * 0.3 + 255 * 0.7)); X.save(); X.globalAlpha = Math.min(1, kk * 1.6);
    X.fillStyle = `rgb(${c.join(',')})`; X.fillRect(120, top + h - 128, 840, 106); X.restore(); };
  /* بطاقة السعر بلا سعر قديم: نمنع خط الشطب (عرضه 12 وطرفه دائري) حتى لا يظهر شطب على فراغ */
  const noStrike = (fx, draw) => { const X = fx.X, st = X.stroke; X.stroke = function () { if (this.lineWidth === 12 && this.lineCap === 'round') return; return st.apply(this, arguments); };
    try { draw(); } finally { delete X.stroke; } };
  const DEF = {
    /* ── النص ── */
    caption:     { how: 'loop', kinds: 'text quote', s: 0, done: 4.3, note: 'الكلمات تضيء واحدة بعد أخرى كأنها تُقال. لجملة الهوك أو الاقتباس.',
                   f: (fx, t) => FX.caption(fx, t, { s: 0, text: 'الخبرة وحدها لا تبيع، النظام هو الذي يبيع', y: 920, size: 92, step: 0.55 }) },
    blurIn:      { how: 'loop', kinds: 'text cover', done: 1.7, note: 'الجملة تصفو من ضباب. للجمل الهادئة والتأمل.',
                   f: (fx, t) => FX.blurIn(fx, t, { text: 'خبرتك تستحق نظاماً', s: 0.2, y: 900, size: 130, accent: [2] }) },
    riseUp:      { how: 'loop', kinds: 'cover text', done: 1.5, note: 'الكلمات تطلع من خط مخفي بالتتابع. أنسب حركة لعنوان الغلاف.',
                   f: (fx, t) => FX.riseUp(fx, t, { text: 'النظام يبيع عنك وأنت نائم', s: 0.2, y: 860, size: 120, accent: [1] }) },
    wordSwap:    { how: 'loop', kinds: 'cover text', done: 2.8, note: 'الجملة ثابتة والكلمة الأخيرة تتبدل. للهوك: «المشكلة ليست في…».',
                   f: (fx, t) => FX.wordSwap(fx, t, { lead: 'المشكلة ليست في', words: ['المحتوى', 'الأدوات', 'الوقت'], s: 0.2, every: 0.8, y: 880, size: 118 }) },
    focus:       { how: 'loop', kinds: 'text quote', done: 2.7, note: 'الجملة مغبشة إلا كلمة، وأقواس تنتقل بين الكلمات المهمة.',
                   f: (fx, t) => FX.focus(fx, t, { text: 'خبرتك أصل يدرّ عليك دخلاً', s: 0.2, seq: [0, 3], dwell: 1.1, y: 920, size: 110 }) },
    decrypt:     { how: 'loop', kinds: 'cover text', done: 3.6, note: 'حروف تتقلب وتستقر. لأخبار التقنية والذكاء الاصطناعي.',
                   f: (fx, t) => FX.decrypt(fx, t, { text: 'الذكاء الاصطناعي', s: 0.2, y: 960, size: 150 }) },
    counter:     { how: 'loop', kinds: 'stat', done: 3.2, note: 'كل خانة تلف وتقف بالتتابع. لشريحة الرقم الكبير (أرقام حقيقية فقط).',
                   f: (fx, t) => FX.counter(fx, t, { value: '99', s: 0.2, y: 960, size: 300, plus: false, label: 'دولاراً ثمن الدورة' }) },
    typewriter:  { how: 'loop', kinds: 'text code', done: 2.2, note: 'النص يُكتب بمؤشر. للأوامر والبرومبتات الجاهزة للنسخ.',
                   f: (fx, t) => FX.typewriter(fx, t, { text: 'اكتب لي صفحة هبوط لدورتي', s: 0.2, dur: 1.8, x: 980, y: 960, size: 74 }) },
    kashida:     { how: 'loop', kinds: 'text cover', done: 2.2, note: 'الكلمة تتمدد بالكشيدة ثم ترجع. حركة عربية خالصة لكلمة مفتاحية.',
                   f: (fx, t) => FX.kashida(fx, t, { text: 'نظام', s: 0.2, hold: 1.1, y: 1000, size: 220, w: 900 }) },
    scrollReveal:{ how: 'loop', kinds: 'text quote', done: 3.0, note: 'الجملة باهتة وكل كلمة تصحو بدورها. للاقتباس الطويل نسبياً.',
                   f: (fx, t) => FX.scrollReveal(fx, t, { text: 'كل كلمة تصحو حين تقرؤها', s: 0.5, step: 0.38, y: 920, size: 110, accent: [1] }) },
    wordDrop:    { how: 'loop', kinds: 'cover text', done: 1.6, note: 'الكلمات تسقط وتنط وتستقر. لعنوان قصير بطاقة.',
                   f: (fx, t) => FX.wordDrop(fx, t, { text: 'ابدأ اليوم', s: 0.2, y: 960, size: 180, accent: [1] }) },
    rubberPop:   { how: 'loop', kinds: 'cover text', s: 0.3, done: 1.4, note: 'كلمة واحدة تفرقع وتتمطط. لكلمة الصدمة («توقّف»).',
                   f: (fx, t) => FX.rubberPop(fx, t, { text: 'توقّف!', s: 0.3, y: 980, size: 240 }) },
    strokeFill:  { how: 'loop', kinds: 'stat cover', done: 1.9, note: 'حدود الكلمة ترتسم ثم تتعبأ. لرقم أو كلمة كبيرة واحدة.',
                   f: (fx, t) => FX.strokeFill(fx, t, { text: '6 أسابيع', s: 0.2, y: 1000, size: 200 }) },
    versus:      { how: 'loop', kinds: 'compare', done: 2.3, note: 'كلمتان تتواجهان ثم تفوز واحدة. لشريحة «هذا ضد هذا».',
                   f: (fx, t) => FX.versus(fx, t, { a: 'محتوى', b: 'نظام', s: 0.2, y: 960, size: 160, win: 1, winAt: 1.7 }) },
    wordPath:    { how: 'loop', kinds: 'diagram list', done: 3.5, note: 'الكلمات على مسار والكاميرا تمشي بينها. لتسلسل خطوات.',
                   f: (fx, t) => FX.wordPath(fx, t, { words: ['فكرة', 'عرض', 'صفحة', 'بيع'], s: 0.2, every: 0.8, size: 150 }) },
    glassType:   { how: 'loop', kinds: 'cover photo', bg: 'slide', sample: 'portrait', done: 1.3, note: 'كلمة زجاجية كبيرة فوق الصورة. لغلاف بصورة المدرب.',
                   f: (fx, t) => FX.glassType(fx, t, { s: 0.2, draw: SL(fx), text: 'الفكرة', sub: 'تتحول إلى دخل', y: 760, size: 240 }) },
    ijamDrop:    { how: 'loop', kinds: 'text cover', done: 2.1, note: 'السطر بلا نقاط ثم تنزل النقاط. حركة عربية للعنوان.',
                   f: (fx, t) => FX.ijamDrop(fx, t, { text: 'خبرتك تستحق', s: 0.2, y: 1000, size: 190, accent: [1] }) },
    qalamWrite:  { how: 'loop', kinds: 'text cover', done: 2.6, note: 'القلم يكتب الكلمة جزءاً جزءاً. لقالب الكتابة اليدوية.',
                   f: (fx, t) => FX.qalamWrite(fx, t, { text: 'نظام', s: 0.2, y: 1000, size: 260 }) },
    videoText:   { how: 'loop', kinds: 'cover', done: 1.5, note: 'كلمة ضخمة والصورة داخل حروفها فقط. لغلاف بكلمة واحدة.',
                   f: (fx, t) => FX.videoText(fx, t, { text: 'أنت', s: 0.2, video: SB(fx) }) },
    joinSnap:    { how: 'loop', kinds: 'text cover', done: 1.9, note: 'الحروف منفصلة ثم تتلاصق. لكلمة «تجتمع» (نظام، فريق، مبيعات).',
                   f: (fx, t) => FX.joinSnap(fx, t, { text: 'مبيعات', s: 0.2, at: 1.3, y: 1000, size: 240 }) },
    kufiGrid:    { how: 'loop', kinds: 'cover', done: 2.5, note: 'الكلمة تُبنى بلاطاً كالكوفي المربع. لكلمة قصيرة جداً.',
                   f: (fx, t) => FX.kufiGrid(fx, t, { text: 'بيع', s: 0.2, y: 960 }) },
    redact:      { how: 'loop', kinds: 'text quote', done: 2.5, note: 'كلمات مغطاة بحبر تنكشف. لشريحة «الحقيقة».',
                   f: (fx, t) => FX.redact(fx, t, { text: 'السر ليس في المحتوى بل في النظام', s: 0.2, hide: [3, 6], at: [1.1, 1.9], y: 900, size: 96, stamp: 'الحقيقة' }) },
    ayahCalm:    { how: 'loop', kinds: 'quote', dur: 8, done: 5.2, note: 'اقتباس داخل إطار هندسي رفيع يرتسم بهدوء. للجمل الخاتمة.',
                   f: (fx, t) => FX.ayahCalm(fx, t, { surah: null, text: 'الخبرة التي لا تُعرض لا تُباع', s: 0.2, y: 960, size: 84 }) },
    morphWord:   { how: 'loop', kinds: 'compare text', done: 2.3, note: 'كلمة تذوب في كلمة. لشريحة التحول (من… إلى…).',
                   f: (fx, t) => FX.morphWord(fx, t, { from: 'فوضى', to: 'نظام', s: 0.2, at: 1.4, y: 1040, size: 280, lead: 'من الفوضى إلى' }) },
    echoStack:   { how: 'loop', kinds: 'cover', done: 1.5, note: 'كلمة الهوك مكررة صفوفاً تبهت. لغلاف بكلمة واحدة قوية.',
                   f: (fx, t) => FX.echoStack(fx, t, { text: 'توقّف', s: 0.2, size: 150, y: 920 }) },
    warpWave:    { how: 'loop', kinds: 'text quote', done: 1.7, note: 'السطر يدخل بموجة ويستقر. للجمل الهادئة.',
                   f: (fx, t) => FX.warpWave(fx, t, { text: 'تدفق هادئ للعملاء', s: 0.2, y: 940, size: 130 }) },
  
    /* ── البطاقات والإنفوغرافيك ── */
    notifs:      { how: 'loop', kinds: 'list cover', theme: 'light', done: 3.0, note: 'كل نقطة تنزل كإشعار جوال. لقائمة نتائج أو رسائل.',
                   f: (fx, t) => FX.notifs(fx, t, { items: [['رسالة جديدة', 'أريد التسجيل في الدورة'], ['تسجيل جديد', bOffer()], ['دفعة مكتملة', 'عبر بوابة الدفع']], s: 0.2, every: 0.8, y: 440, tag: 'الآن' }) },
    highlight:   { how: 'loop', kinds: 'text quote', done: 2.4, note: 'ماركر خلف كلمة وخط تحت أخرى. أهدأ حركة تركيز.',
                   f: (fx, t) => FX.highlight(fx, t, { text: 'العرض هو الذي يبيع', s: 0.2, mark: 1, under: 3, y: 920, size: 120 }) },
    shine:       { how: 'native', kinds: 'cta signature cover', bg: 'slide', note: 'لمعة مائلة تعبر الزر أو الحبة كل 1.5 ث (الدورة تقسم 6 ث فلا قفزة).',
                   f: (fx, t) => FX.shine(fx, t, { s: 0, period: 1.5, draw: pill(fx, 'سجّل الآن', 1380) }) },
    lowerThird:  { how: 'loop', kinds: 'photo signature', bg: 'slide', sample: 'portrait', done: 1.3, note: 'شريط يحمل الاسم والتعريف أسفل الصورة.',
                   f: (fx, t) => FX.lowerThird(fx, t, { name: bName(), title: bField(), s: 0.2, y: 1420 }) },
    checklist:   { how: 'loop', kinds: 'list', done: 3.1, note: 'دوائر تتعبأ وعلامات صح ترتسم. لشريحة القائمة.',
                   f: (fx, t) => FX.checklist(fx, t, { items: ['العرض', 'صفحة الهبوط', 'الإعلان', 'المتابعة'], s: 0.2, every: 0.6, y: 640 }) },
    priceTag:    { how: 'loop', kinds: 'cta stat', done: 2.6, note: 'بطاقة سعر تتأرجح. بالسعر الحقيقي فقط، والقديم يُشطب إن وُجد فعلاً.',
                   f: (fx, t) => noStrike(fx, () => FX.priceTag(fx, t, { old: '', now: '99', s: 0.2, unit: '$', y: 960, label: bOffer() })) },
    ctaPulse:    { how: 'loop', kinds: 'cta', bg: 'slide', done: 0.9, note: 'زر بحلقات نبض وإصبع ينقره. لشريحة الدعوة.',
                   f: (fx, t) => FX.ctaPulse(fx, t, { text: 'اكتب «نظام»', s: 0.2, y: 1400, tap: 1.6 }) },
    compare:     { how: 'loop', kinds: 'compare shot', done: 2.2, note: 'خط فاصل يكشف «بعد» فوق «قبل». يحتاج صورتين لنفس الشيء.',
                   f: (fx, t) => FX.compare(fx, t, { s: 0.2, A: gray(fx), B: SL(fx), labels: ['قبل', 'بعد'] }) },
    ringStat:    { how: 'loop', kinds: 'stat', done: 1.9, note: 'حلقة تتعبأ للنسبة والرقم يعد. لنسبة حقيقية بمصدرها.',
                   f: (fx, t) => FX.ringStat(fx, t, { value: 29, s: 0.2, y: 900, label: 'نسبة (مثال)' }) },
    barChart:    { how: 'loop', kinds: 'stat diagram', done: 2.5, note: 'أعمدة تكبر بالتتابع والمهم بلون الهوية.',
                   f: (fx, t) => FX.barChart(fx, t, { data: [['أ', 18.6], ['ب', 21.9], ['ج', 25.4], ['د', 28.6]], hi: 3, s: 0.2, suffix: '%' }) },
    beamConnect: { how: 'loop', kinds: 'diagram', theme: 'light', done: 2.7, note: 'مركز وعقد وشعاع يمشي بينها. لقالب System Map.',
                   f: (fx, t) => FX.beamConnect(fx, t, { s: 0.2, hub: { label: 'نظامك', icon: 'spark' }, nodes: [{ label: 'إعلان', icon: 'chat' }, { label: 'صفحة', icon: 'doc' }, { label: 'ويبينار', icon: 'cal' }, { label: 'واتساب', icon: 'mail' }, { label: 'الدفع', icon: 'sheet' }], y: 960 }) },
    dynamicIsland:{how: 'loop', kinds: 'cta shot', bg: 'slide', done: 1.3, note: 'حبة سوداء أعلى الشريحة تتمدد لبطاقة إشعار.',
                   f: (fx, t) => { const X = fx.X; fx.video(X); X.save(); X.translate(0, 300); FX.dynamicIsland(fx, t, { s: 0.2, video: Y => { Y.save(); Y.translate(0, -300); fx.video(Y); Y.restore(); }, title: 'تسجيل جديد', sub: bOffer(), value: null, icon: 'check' }); X.restore(); } },
    terminalType:{ how: 'loop', kinds: 'code', done: 3.2, note: 'نافذة طرفية: الأمر يُكتب والناتج يتدفق. لقالب Clean Authority (Code Blocks).',
                   f: (fx, t) => FX.terminalType(fx, t, { s: 0.2, cmd: 'claude "build my funnel"', lines: ['+ landing page', '+ email sequence', '+ checkout'], done: 'Done', note: '# النظام جاهز', y: 940 }) },
    lineChartDraw:{how: 'loop', kinds: 'stat diagram', done: 3.0, note: 'المحاور تطلع والخط يرتسم والأرقام تعد. لنمو حقيقي بأرقامه.',
                   f: (fx, t) => FX.lineChartDraw(fx, t, { s: 0.2, data: [200, 600, 1500, 3200, 6000, 10000], title: 'النمو (مثال)', sub: 'بالأرقام الحقيقية فقط' }) },
    postCard:    { how: 'loop', kinds: 'quote cover', theme: 'light', done: 2.6, note: 'بطاقة منشور تظهر والكلام يُكتب. أسلوب «التغريدة» المدروس.',
                   f: (fx, t) => postCardClean(fx, t, { s: 0.2, text: 'الخبرة وحدها لا تبيع، النظام هو الذي يبيع', name: bName(), handle: bHandle(), verified: true, y: 940 }) },
    receiptPrint:{ how: 'loop', kinds: 'list cta', done: 3.2, note: 'فاتورة تُطبع بنودها والمجموع يعد. لتكديس قيمة العرض بأرقام حقيقية.',
                   f: (fx, t) => { fx.X.save(); fx.X.translate(0, 260); FX.receiptPrint(fx, t, { s: 0.2, items: [{ name: 'البند الأول', price: 100 }, { name: 'البند الثاني', price: 50 }, { name: 'البند الثالث', price: 25 }], currency: '$', title: 'قيمة العرض (مثال)', totalLabel: 'المجموع' }); fx.X.restore(); } },
    searchBar:   { how: 'loop', kinds: 'cover text', theme: 'light', done: 4.4, note: 'السؤال يُكتب في شريط بحث وتظهر إجابة. لهوك على شكل سؤال.',
                   f: (fx, t) => FX.searchBar(fx, t, { s: 0.2, query: 'كيف أبيع دورتي أونلاين؟', suggestions: ['كيف أبيع دورتي أونلاين؟', 'كيف أبني صفحة هبوط', 'كيف أجذب عملاء'], pick: 0, result: { title: 'ابدأ بنظام لا بمحتوى', body: 'عرض واحد، وصفحة واحدة، ومتابعة' } }) },
    pointerCursor:{how: 'native', kinds: 'shot', bg: 'slide', sample: 'shot', dur: 4, note: 'مؤشر يمشي بقوس وينقر. للقطة الشاشة (الزر المهم).',
                   f: (fx, t) => FX.pointerCursor(fx, t, { s: 0.3, out: 3.4, draw: SL(fx), from: [900, 1550], steps: [{ to: [560, 1000], dur: 0.9, click: true }] }) },
    dotMap:      { how: 'loop', kinds: 'diagram stat', done: 3.2, note: 'خريطة نقاط وأقواس تطير للمدن. للانتشار الجغرافي الحقيقي.',
                   f: (fx, t) => FX.dotMap(fx, t, { s: 0.2, from: [3.06, 36.75], title: 'من مدينة إلى العالم العربي', total: { value: 4, label: 'مدن في المثال' }, cities: [{ name: 'الدوحة', lon: 51.53, lat: 25.29, value: 0, side: 'b' }, { name: 'الرياض', lon: 46.7, lat: 24.7, value: 0, side: 'l' }, { name: 'الدار البيضاء', lon: -7.6, lat: 33.57, value: 0, side: 'r' }, { name: 'تونس', lon: 10.18, lat: 36.8, value: 0, side: 'b' }] }) },
  
    /* ── الكاميرا (على صورة الشريحة) ── */
    pushIn:      { how: 'wave', span: 1.8, kinds: 'photo shot cover', note: 'زوم بطيء نحو المهم ثم يعود. بديل هادئ لكين بيرنز.',
                   f: (fx, t) => FX.pushIn(fx, t, { s: 0, dur: 1.8, to: 1.1, focus: [540, 960], draw: SL(fx) }) },
    pullOut:     { how: 'wave', span: 1.8, rev: true, kinds: 'shot photo', note: 'تبدأ الشريحة كاملة، تقترب، ثم ترجع وتكشف ما حول التفصيلة.',
                   f: (fx, t) => FX.pullOut(fx, t, { s: 0, dur: 1.8, from: 1.25, focus: [540, 900], draw: SL(fx) }) },
    handheld:    { how: 'wave', span: 3, kinds: 'photo', sample: 'portrait', note: 'اهتزاز صغير كأن الكاميرا باليد. يعطي الصورة الثابتة حياة.',
                   f: (fx, t) => FX.handheld(fx, t, { s: 0, draw: SL(fx) }) },
    kenBurns:    { how: 'wave', span: 3, kinds: 'photo cover', sample: 'portrait', note: 'زوم وتحريك بطيء على الصورة. الحركة الافتراضية للغلاف بالصورة.',
                   f: (fx, t) => FX.kenBurns(fx, t, { s: 0, dur: 3, from: [540, 960, 1.0], to: [580, 900, 1.12], draw: SL(fx) }) },
    snapZoom:    { how: 'native', kinds: 'stat cover', bg: 'slide', sample: 'stat', note: 'قفزة زوم على الرقم ترتد وتثبت وترجع. ضربة واحدة لا أكثر.',
                   f: (fx, t) => FX.snapZoom(fx, t, { s: 0.6, to: 1.18, focus: [540, 960], back: 2.4, draw: SL(fx) }) },
    shake:       { how: 'native', kinds: 'stat cta', bg: 'slide', sample: 'stat', note: 'رجة قصيرة تخف في أقل من ثانية. للحظة الصدمة فقط.',
                   f: (fx, t) => FX.shake(fx, t, { s: 0.6, draw: SL(fx) }) },
    rackFocus:   { how: 'wave', span: 1.2, kinds: 'cta shot', note: 'الحدة تنتقل من الخلفية إلى الزر وتعود.',
                   f: (fx, t) => FX.rackFocus(fx, t, { s: 0, dur: 1.2, to: 'front', back: SL(fx), front: pill(fx, 'سجّل الآن', 1300) }) },
    parallax:    { how: 'wave', span: 2.6, kinds: 'cover photo', sample: 'portrait', note: 'طبقتان بسرعتين: الصورة بطيئة والعنوان أسرع، فيظهر عمق.',
                   f: (fx, t) => FX.parallax(fx, t, { s: 0, dur: 2.6, layers: [{ depth: 0.2, draw: SL(fx) }, { depth: 1, draw: Y => FXK.text(Y, 'العمق', 540, 560, { family: 'display', size: 170, color: '#F8F7F4' }) }] }) },
    dollyZoom:   { how: 'wave', span: 2.2, kinds: 'cover', note: 'العنصر ثابت والخلفية تنفتح وراءه. للحظة الإدراك.',
                   f: (fx, t) => FX.dollyZoom(fx, t, { s: 0, dur: 2.2, back: SL(fx), front: Y => { Y.fillStyle = fx.P.acc; Y.beginPath(); Y.arc(540, 960, 160, 0, 6.2832); Y.fill(); }, dir: 'in' }) },
    phoneMockup: { how: 'loop', kinds: 'shot', sample: 'shot', done: 1.4, note: 'الشريحة تصغر لتصير شاشة جوال تتمايل. للقطة تطبيق أو صفحة.',
                   f: (fx, t) => FX.phoneMockup(fx, t, { s: 0.2, video: SL(fx), title: 'صفحة الهبوط', handle: bHandle() }) },
    tilt3D:      { how: 'loop', kinds: 'cover diagram', done: 1.5, note: 'الشريحة لوح يميل ويطفو أمامه عنوان الفصل. لشريحة «المرحلة 2».',
                   f: (fx, t) => FX.tilt3D(fx, t, { s: 0.2, video: SL(fx), title: 'المرحلة الثانية', num: '2' }) },
    craneUp:     { how: 'wave', span: 2.0, kinds: 'diagram list', note: 'الكاميرا ترتفع من الشريحة فوق طاولة كروت حولها ثم تعود. لخريطة الأجزاء.',
                   f: (fx, t) => FX.craneUp(fx, t, { s: 0, at: 99, video: SL(fx), cards: [{ label: 'العرض', icon: 'doc' }, { label: 'الصفحة', icon: 'sheet' }, { label: 'المتابعة', icon: 'mail' }, { label: 'الإعلان', icon: 'chat' }, { label: 'الدفع', icon: 'cal' }, { label: 'التسليم', icon: 'check' }] }) },
    punchCut:    { how: 'native', kinds: 'photo', bg: 'slide', sample: 'portrait', note: 'قص مفاجئ لكروب أقرب على الوجه ثم يعود. ضربة واحدة.',
                   f: (fx, t) => FX.punchCut(fx, t, { s: 0.8, out: 3.4, draw: SL(fx), face: FA(fx), third: 1.6 }) },
    bodyFollow:  { how: 'wave', span: 3, kinds: 'photo', sample: 'portrait', note: 'كروب خفيف يتبع الوجه على خط الثلث.',
                   f: (fx, t) => FX.bodyFollow(fx, t, { s: 0, draw: SL(fx), face: FA(fx) }) },
    swishSettle: { how: 'loop', kinds: 'cover photo', s: 0, done: 0.9, note: 'الشريحة تدخل مائلة بغباش وتستقر.',
                   f: (fx, t) => FX.swishSettle(fx, t, { s: 0, draw: SL(fx) }) },
    orbit:       { how: 'person', kinds: 'photo cover', sample: 'portrait', done: 1.2, note: 'كلمات تدور حول المدرب: الخلفية خلفه والأمامية أمامه.',
                   f: (fx, t) => FX.orbit(fx, t, { s: 0.2, person: PR(fx), video: SL(fx), words: ['إعلان', 'صفحة', 'ويبينار', 'متابعة', 'بيع', 'نظام'], hi: 5 }) },
  
    /* ── الانتقالات: داخل الشريحة بين حالتين ── */
    crossZoom: { how: 'swap', kinds: 'compare shot' }, softWipe: { how: 'swap', kinds: 'compare' }, iris: { how: 'swap', kinds: 'compare', o: { at: [540, 1400] } },
    whip: { how: 'swap', kinds: 'compare' }, zoomWipe: { how: 'swap', kinds: 'compare shot' }, dotZoom: { how: 'swap', kinds: 'compare', o: { dot: [540, 1100] } },
    dipFade: { how: 'swap', kinds: 'compare' }, slideOver: { how: 'swap', kinds: 'compare shot' }, clockWipe: { how: 'swap', kinds: 'compare stat' },
    slices: { how: 'swap', kinds: 'compare' }, glitch: { how: 'swap', kinds: 'compare' }, flip: { how: 'swap', kinds: 'compare' }, lightLeak: { how: 'swap', kinds: 'compare photo' },
    pageTurnRTL: { how: 'swap', kinds: 'compare text' }, nuqtaCurtain: { how: 'swap', kinds: 'compare', o: { from: [540, 960] } }, glassLens: { how: 'swap', kinds: 'compare shot' },
    scanLine: { how: 'swap', kinds: 'compare shot' }, bentoCut: { how: 'swap', kinds: 'compare diagram' }, doorway: { how: 'swap', kinds: 'compare' }, lumaMelt: { how: 'swap', kinds: 'compare photo' },
  
    /* ── صورة المدرب مقصوصة ── */
    couchWall:   { how: 'person', kinds: 'cover photo', done: 1.8, note: 'المدرب أمام جدار منشوراته.',
                   f: (fx, t) => FX.couchWall(fx, t, { s: 0.2, person: PR(fx), video: SL(fx), handle: bHandle(), posts: [['الخبرة لا تبيع', ''], ['النظام', ''], ['العرض', ''], ['المتابعة', ''], ['الصفحة', ''], ['الإعلان', '']] }) },
    uiWorld:     { how: 'person', kinds: 'cover photo', done: 1.6, note: 'بطاقات واجهات تطفو حول المدرب بأعماق مختلفة.',
                   f: (fx, t) => FX.uiWorld(fx, t, { s: 0.2, person: PR(fx), video: SL(fx), panels: [{ type: 'search', text: 'كيف أبدأ؟', x: 540, y: 420, z: 0.55 }, { type: 'toggle', text: 'النشر التلقائي', x: 820, y: 760, z: 0.8 }, { type: 'chat', text: 'أريد التسجيل', x: 240, y: 1180, z: 0.9 }] }) },
    frameBreak:  { how: 'person', kinds: 'cover', done: 1.8, note: 'المدرب داخل بطاقة ورأسه يخرج من إطارها، والكلمة خلفه.',
                   f: (fx, t) => FX.frameBreak(fx, t, { s: 0.2, person: PR(fx), video: SL(fx), text: 'خارج الصندوق' }) },
    headlineWall:{ how: 'person', kinds: 'cover', done: 3.0, note: 'عناوين ورقية تُثبت على لوحة خلفه بدبابيس وخيط.',
                   f: (fx, t) => FX.headlineWall(fx, t, { s: 0.2, person: PR(fx), video: SL(fx), items: ['الذكاء الاصطناعي يغيّر التدريب', 'المدرب يحتاج نظاماً', 'المحتوى وحده لا يكفي'] }) },
    doodleBoil:  { how: 'person', kinds: 'photo cover', done: 1.4, note: 'دائرة وسهم ونجوم بخط اليد تغلي حوله. يناسب قالب الكتابة اليدوية.',
                   f: (fx, t) => FX.doodleBoil(fx, t, { s: 0.2, person: PR(fx), video: SL(fx), text: 'انتبه!' }) },
    coverStory:  { how: 'person', kinds: 'cover', done: 1.8, note: 'فلاش ثم غلاف مجلة: الاسم خلف الرأس وعناوين الغلاف. للقالب السينمائي.',
                   f: (fx, t) => FX.coverStory(fx, t, { s: 0.2, person: PR(fx), video: SL(fx), title: bBrand(), issue: 'العدد 1', lines: [['3', 'خدمات'], ['النظام', 'يبيع عنك']], big: 'خبرتك تستحق' }) },
    greenScreen: { how: 'person', kinds: 'shot photo', done: 1.2, note: 'المدرب أمام صفحة أو مقال يتحرك ببطء خلفه.',
                   f: (fx, t) => FX.greenScreen(fx, t, { s: 0.2, person: PR(fx), video: SL(fx), source: SB(fx), scroll: 120 }) },
    paperCut:    { how: 'person', kinds: 'cover photo', done: 1.4, note: 'المدرب ملصق ورق بحافة بيضاء ممزقة.',
                   f: (fx, t) => FX.paperCut(fx, t, { s: 0.2, person: PR(fx), video: SL(fx), text: 'خبرتك' }) },
    stickerFreeze:{how: 'person', kinds: 'cover', s: 0.3, done: 1.2, note: 'خلفية بلون الهوية بنقاط، والمدرب ستيكر بحد أبيض. لغلاف مرح.',
                   f: (fx, t) => FX.stickerFreeze(fx, t, { s: 0.3, person: PR(fx), personAt: (Y) => fx.person(Y), video: SL(fx), videoAt: (Y) => fx.video(Y), text: 'توقّف!' }) },
    lightRays:   { how: 'person', kinds: 'photo signature', done: 1.0, note: 'أشعة تدور ببطء خلف رأس المدرب.',
                   f: (fx, t) => FX.lightRays(fx, t, { s: 0.2, person: PR(fx), video: SL(fx), at: [540, 640] }) },
    cloneTrio:   { how: 'person', kinds: 'compare', done: 1.4, note: 'نسختان من المدرب يمين ويسار بملصقات (ثلاثة أنواع من العملاء).',
                   f: (fx, t) => FX.cloneTrio(fx, t, { s: 0.2, person: PR(fx), personAt: (Y) => fx.person(Y), video: SL(fx), videoAt: (Y) => fx.video(Y), labels: ['المتردد', 'المستهلك', 'المنفّذ'] }) },
    rimOutline:  { how: 'person', kinds: 'photo signature', done: 1.6, note: 'خط بلون الهوية يرتسم حول حدود المدرب.',
                   f: (fx, t) => FX.rimOutline(fx, t, { s: 0.2, person: PR(fx), video: SL(fx) }) },
    girihBloom:  { how: 'person', kinds: 'photo signature', done: 1.8, note: 'زخرفة هندسية تتفتح خلفه وتدور ببطء.',
                   f: (fx, t) => FX.girihBloom(fx, t, { s: 0.2, person: PR(fx), video: SL(fx), at: [540, 640] }) },
    speechBubble:{ how: 'person', kinds: 'photo quote', bg: 'slide', done: 1.8, note: 'فقاعة كوميك فوق الوجه والكلام يُكتب داخلها. لغلاف مرح.',
                   f: (fx, t) => FX.speechBubble(fx, t, { s: 0.2, text: 'قلتُ لنفسي: يكفي تأجيلاً', face: () => { const f = fx.faceAt(); return f && Object.assign({}, f, { y: f.y + 240, my: f.my + 240 }); }, accent: [3] }) },
    palmHold:    { how: 'person', kinds: 'cta stat', bg: 'slide', done: 0.8, note: 'رقم أو سعر يطفو فوق يد المدرب ويتمايل.',
                   f: (fx, t) => FX.palmHold(fx, t, { s: 0.2, video: SL(fx), value: '99', label: '$', at: [560, 1330] }) },
    motionEcho:  { how: 'na', kinds: '', note: 'يحتاج حركة جسم حقيقية بين الإطارات؛ على صورة ثابتة لا يظهر شيء. للريلز فقط.' },
  
    /* ── القواعد ── */
    jcut:        { how: 'na', kinds: '', note: 'قاعدة صوت (الصوت يسبق الصورة). الكاروسيل صامت، فلا تنطبق.' },
    matchCut:    { how: 'rule', kinds: 'cover text', note: 'قاعدة بين الشرائح: العنصر المشترك (رقم، دائرة، خط) في نفس المكان والحجم في الشريحة التالية، فيبدو السحب حركة واحدة.' },
    ramp:        { how: 'native', kinds: 'stat', bg: 'slide', sample: 'stat', note: 'تبطيء لحظة الضربة. يُطبّق على زوم الضربة في شريحة الرقم.',
                   f: (fx, t) => FX.snapZoom(fx, FX.ramp(t, { hit: 1.2 }), { s: 1.0, to: 1.2, focus: [540, 960], back: 2.4, draw: SL(fx) }) },
  };

  /* شفافية لحركة كاملة (الحركات تضبط globalAlpha بنفسها، فنرسمها على لوح جانبي ثم نخفته) */
  CM.fade = function (fx, a, draw) {
    if (a >= 0.999) { draw(); return; } if (a <= 0.001) return;
    const X = fx.X, c = CM._off || (CM._off = document.createElement('canvas')); c.width = CM.W; c.height = CM.H;
    const Y = c.getContext('2d'); Y.setTransform(1, 0, 0, 1, 0, -CM.OY); fx.X = Y;
    try { draw(); } finally { fx.X = X; }
    X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.globalAlpha = a; X.drawImage(c, 0, 0); X.restore();
  };
  /* يحوّل تعريف DEF إلى demo(fx,t) بقاعدة الحلقة */
  function build(d, T) {
    if (d.how === 'loop' || d.how === 'person') { const s = d.s == null ? 0.2 : d.s;
      return (fx, t) => { const L = CM.loop(t, { s, done: d.done, T }); CM.fade(fx, L.alpha, () => d.f(fx, L.lt)); }; }
    if (d.how === 'wave') return (fx, t) => { const w = CM.wave(t, T); d.f(fx, (d.rev ? 1 - w : w) * d.span); };
    if (d.how === 'swap') return (fx, t) => { const h = T / 2, o = d.o || {}, A = fx.video, B = fx.videoB;
      if (t < h) FX[d.id](fx, t, Object.assign({ s: 0.6, A, B }, o)); else FX[d.id](fx, t - h, Object.assign({ s: 0.6, A: B, B: A }, o)); };
    if (d.f) return d.f;
    return (fx, t) => { fx.video(fx.X); label(fx, d.name, d.how === 'na' ? 'لا تنطبق على الكاروسيل' : 'قاعدة تصميم بين الشرائح'); };
  }
  CM.MOVES = CAT.map(([n, id, cat, name, fam, energy, desc]) => {
    const d = Object.assign({ id, name }, DEF[id] || { how: 'na', kinds: '', note: '' });
    const dur = d.dur || 6;
    if (d.how === 'swap' && !d.note) d.note = 'انتقال داخل الشريحة بين حالتين (قبل ← بعد)، يعود إلى الأولى قبل نهاية الفيديو.';
    return { n, id, cat, name, fam, energy, desc, how: d.how, kinds: d.kinds ? d.kinds.split(' ') : [], note: d.note, dur,
      sample: d.sample || (d.how === 'person' ? 'portrait' : d.how === 'swap' ? 'slide' : (d.how === 'wave' || d.how === 'native') ? 'slide' : 'slide'),
      bg: d.bg || ((d.how === 'loop') ? 'panel' : 'slide'), theme: d.theme || 'dark', demo: build(d, dur), raw: d.f || null };
  });
  const miss = Object.keys(DEF).filter(k => !CAT.some(c => c[1] === k)); if (miss.length) console.warn('carousel-moves: تعريفات بلا حركة في الكتالوج', miss);
  /* فهارس */
  CM.HOW = { loop: 'دخول بحلقة تبدأ مكتملة', native: 'تعمل كما هي', wave: 'كاميرا تذهب وتعود', swap: 'انتقال داخل الشريحة بين حالتين', person: 'تحتاج صورة المدرب مقصوصة', rule: 'قاعدة تصميم بين الشرائح', na: 'لا تنطبق على الكاروسيل' };
  CM.byKind = k => CM.MOVES.filter(m => m.kinds.includes(k));
  CM.byFamily = f => CM.MOVES.filter(m => m.fam.includes(f));
})();
