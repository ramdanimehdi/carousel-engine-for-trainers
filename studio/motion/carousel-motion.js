/* ══════ carousel-motion.js — مكتبة حركة الكاروسيل (8 ديسمبر 2026) ══════
   طلب مهدي: «خذ الحركات من الجيت هاب… 100 حركة و17 ستايل، وخليها متوافقة مع الكاروسيل».
   المصدر: مشروع trainers-reels-montage (motion/fxbridge.js وmotion/moves.js، MIT © 2026 Majed Alzaabi، والترخيص في vendor/).

   الفكرة: حركات الريل مصممة على لوح 1080×1920. الكاروسيل 1080×1350 هو «نافذة» في وسط ذلك اللوح:
   y_الكاروسيل = y_الريل − 285. فكل حركة تعمل كما هي، وإحداثياتها بلغة الريل، ونرى منها ما يقع في النافذة.
   الترتيب: vendor/fxbridge.js ← vendor/moves.js ← carousel-motion.js ← carousel-moves.js ← carousel-styles.js

   قواعد الكاروسيل (من مبادئ الريل ومن ملاحظات مهدي):
   1) الإطار الأول مقروء كاملاً. حركات الدخول تُشغَّل بـ CM.loop: الفيديو يبدأ والعنصر مكتمل، ثم يخرج ويدخل بالحركة ويثبت.
   2) الإطار الأخير = الإطار الأول، فيعيد إنستغرام الفيديو بلا قفزة.
   3) بطل واحد يتحرك في كل لحظة، و2–3 ضربات في الشريحة على الأكثر، وثبات 1.2 ث على الأقل بعد كل ضربة.
   4) الكلمة العربية تتحرك كاملة، والأرقام لاتينية، ولا إيموجي بدل الأيقونات. */
(function () {
  const G = window;
  if (!G.FXK || !G.FX) throw new Error('carousel-motion: حمّل vendor/fxbridge.js ثم vendor/moves.js أولاً');
  const CM = G.CM = G.CM || {};
  CM.W = 1080; CM.H = 1350; CM.OY = 285;          // النافذة داخل لوح الريل
  CM.version = '1.0.0';

  /* تحويل الإحداثيات */
  CM.y = yc => yc + CM.OY;                         // من الكاروسيل إلى الريل
  CM.yc = yr => yr - CM.OY;                        // من الريل إلى الكاروسيل
  CM.box = b => ({ x: b.x, y: b.y + CM.OY, w: b.w, h: b.h });   // صندوق عنصر من الشريحة ← لغة الريل

  /* السياق: FXK.ctx بهويتنا، وفيديو الريل = صورة الشريحة نفسها في النافذة */
  CM.ctx = function (opt = {}) {
    const fx = FXK.ctx(Object.assign({ theme: opt.theme || 'light' }, opt));
    const slide = () => (opt.slide ? opt.slide() : G.SLIDE);
    fx.carousel = true; fx.H = 1920;
    const fit = (X, I, R) => { R = R || { x: 0, y: CM.OY, w: CM.W, h: CM.H }; const sw = I.naturalWidth || I.width, sh = I.naturalHeight || I.height, sc = Math.max(R.w / sw, R.h / sh), cw = R.w / sc, ch = R.h / sc;
      X.drawImage(I, (sw - cw) / 2, (sh - ch) * 0.3, cw, ch, R.x, R.y, R.w, R.h); };
    /* فيديو الريل = صورة الشريحة · videoB = الحالة الثانية (للانتقال داخل الشريحة) */
    fx.video = Y => { const I = slide(); const X = Y || fx.X; if (I) fit(X, I); };
    fx.videoB = Y => { const I = opt.slideB ? opt.slideB() : null; const X = Y || fx.X; if (I) fit(X, I); else fx.video(X); };
    fx.frameAt = (Y, tt) => { fx.video(Y); return true; };
    /* المتحدث المقصوص = صورة مهدي مقصوصة (PNG بشفافية) بنفس إطار الشريحة، والوجه بإحداثيات الكاروسيل */
    const per = () => (opt.person ? opt.person() : G.PIMG);
    fx.person = (Y, R) => { const I = per(); if (!I) return false; fit(Y || fx.X, I, R); return true; };
    fx.person.ok = () => !!per();
    fx.personAt = (Y, tt, R) => fx.person(Y, R); fx.personAt.ok = () => !!per();
    fx.faceAt = () => { const f = opt.face ? opt.face() : null; if (!f) return null; const y = f.y + CM.OY; return { x: f.x, y, w: f.w, h: f.h, mx: f.x + f.w / 2, my: y + f.h * 0.78 }; };
    fx.palmAt = () => (opt.palm ? opt.palm() : null);
    fx.settle = () => Promise.resolve(); fx.pending = () => 0;
    fx.win = () => ({ x: 0, y: CM.OY, w: CM.W, h: CM.H, r: 0 });
    fx.resetTransform = Y => (Y || fx.X).setTransform(1, 0, 0, 1, 0, -CM.OY);
    fx.slideBox = () => ({ x: 0, y: CM.OY, w: CM.W, h: CM.H });
    return fx;
  };

  /* ابدأ الرسم بلغة الريل على كانفس الكاروسيل */
  CM.begin = function (X) { X.setTransform(1, 0, 0, 1, 0, -CM.OY); X.globalAlpha = 1; X.filter = 'none'; X.globalCompositeOperation = 'source-over'; };
  CM.end = function (X) { X.setTransform(1, 0, 0, 1, 0, 0); X.globalAlpha = 1; X.filter = 'none'; X.globalCompositeOperation = 'source-over'; };

  /* القاعدة 1: حلقة تبدأ مكتملة.
     الحركة تدخل من s إلى done، وتثبت. الفيديو (T ثانية) يبدأ عند done (العنصر مكتمل)، ويثبت hold ثانية،
     ثم يخفت العنصر خلال out ثانية، ويعيد الحركة من s، فيصل إلى done مع نهاية الفيديو. */
  CM.loop = function (t, o) {
    const s = o.s || 0, done = o.done, T = o.T, out = o.out == null ? 0.35 : o.out;
    const replay = done - s;                      // مدة الدخول
    const hold = T - replay - out;                // الثبات في أول الفيديو
    if (t < hold) return { lt: done + t, alpha: 1 };                         // مكتمل
    if (t < hold + out) return { lt: done + t, alpha: 1 - (t - hold) / out }; // يخفت
    return { lt: s + (t - hold - out), alpha: 1 };                          // يدخل من جديد
  };

  /* القاعدة 2: الإطار الأخير = الأول للحركات المستمرة (كاميرا، لمعة، نبض): زمن دوري */
  CM.cycle = (t, T) => ((t % T) + T) % T;
  CM.wave = (t, T) => (1 - Math.cos(2 * Math.PI * CM.cycle(t, T) / T)) / 2;   // 0 ← 1 ← 0

  /* ميزانية التتابع من FX.D: مجموع التأخير لا يتجاوز 0.5 ث */
  CM.stagger = (n, per = 0.12, max = 0.5) => (n <= 1 ? 0 : Math.min(per, max / (n - 1)));

  /* السجل: كل حركة كاروسيل = {n,id,name,cat,role,kinds,how,note,dur,demo(fx,t)} يملؤها carousel-moves.js */
  CM.MOVES = CM.MOVES || [];
  CM.move = id => CM.MOVES.find(m => m.id === id || m.n === id);
  /* الستايلات السبعة عشر يملؤها carousel-styles.js */
  CM.STYLES = CM.STYLES || {};

  /* تشغيل حركة بالاسم على شريحة (للاستوديو): يرسم الشريحة ثم الحركة */
  CM.draw = function (X, fx, id, t, o = {}) {
    const m = CM.move(id); if (!m) throw new Error('CM: حركة غير موجودة ' + id);
    fx.X = X; CM.begin(X);
    try { (o.f || m.demo)(fx, t, o); } finally { CM.end(X); }
  };
})();
