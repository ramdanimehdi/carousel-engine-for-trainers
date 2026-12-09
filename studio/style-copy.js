/* ===== style-copy.js — «انسخ هذا الستايل» للكاروسيل (9 ديسمبر 2026) =====
   الطريقة مأخوذة من «انسخ هالستايل» في بلقن الفيديو عند ماجد الزعابي (35_moves.py steal)، ومكيّفة للكاروسيل:
   مرجع (رابط أو صور شرائح) ← قياس الألوان والإيقاع والهوامش ← عين Claude ← ستايل محفوظ بمفردات الاستوديو.
   الستايل المحفوظ مفردات + أرقام، لا نسخة: لا صور المرجع ولا كلامه ولا شعاره ولا اسمه.

   المصدر: user-styles.js (يولّده tools/steal_style.py --save من studio/styles/*.json) يعرّف USER_STYLES.
   كل ستايل يرث قالباً معتمداً (base) ويغيّر فوقه: الألوان، الخط، الرأس، شكل التمييز، الزوايا، الحبيبات، الإيقاع الداكن/الفاتح، والحركة.
   الاستعمال في day.js: "skin": "<id الستايل>" (ومعه "look": "ed" كالعادة). يُحمَّل بعد templates.js وstudio-motion.js. */
(function () {
  var US = window.USER_STYLES || {};
  var PAL = ['bg', 'bg2', 'ink', 'mut', 'hair', 'paper', 'acc', 'acc2', 'pillInk', 'pos', 'neg', 'badge', 'badgeInk', 'arrow', 'goldT'];
  window.STYLE_COPY = { styles: US, base: function (k) { return US[k] ? US[k].base : k; } };
  if (typeof ED_SKINS === 'undefined') return;

  /* 0) ألوان البراند: «brand.orange» وأمثالها تُحلّ من BRAND.colors للمدرب الذي يستعمل الستايل.
     الستايل ينسخ تصميم المرجع وتسلسله وحركته، والألوان دائماً من هوية صاحب الحساب. */
  var BC = (window.BRAND && BRAND.colors) || {};
  function bc(v) { var m = typeof v === 'string' && v.match(/^brand\.(\w+)$/); return m ? (BC[m[1]] || '#888888') : v; }
  function bcAll(o) { if (!o || typeof o !== 'object') return o; Object.keys(o).forEach(function (k) { o[k] = (o[k] && typeof o[k] === 'object') ? bcAll(o[k]) : bc(o[k]); }); return o; }
  Object.keys(US).forEach(function (id) { var s = US[id]; ['palette', 'tones', 'accents', 'motion'].forEach(function (k) { if (s[k] && typeof s[k] === 'object') bcAll(s[k]); }); if (s.glowCol) s.glowCol = bc(s.glowCol); });

  /* 1) كل ستايل = جلد جديد مبني على جلد قالبه */
  Object.keys(US).forEach(function (id) {
    var s = US[id], b = ED_SKINS[s.base] || {}, p = s.palette || {}, sk = Object.assign({}, b);
    PAL.forEach(function (k) { if (p[k]) sk[k] = p[k]; });
    if (p.acc && !p.badge) sk.badge = p.acc;
    if (p.acc && !p.arrow) sk.arrow = p.acc2 || p.acc;
    if (p.acc && !p.goldT) sk.goldT = p.acc;
    if (s.dark != null) sk.dark = s.dark ? 1 : 0;
    if (s.head) sk.head = s.head;
    if (s.font && s.font.body && s.base !== 'hand') { sk.font = s.font.body; sk.mono = s.font.body; }
    sk.glow = s.glow ? 1 : 0;
    ED_SKINS[id] = sk;
  });

  /* 2) القالب الأصل يبقى هو المرجع في كل منطق templates.js (TPL.skin = base)، والستايل في TPL.user */
  var _edSkin = edSkin;
  edSkin = function (k, d) { _edSkin(k, d); var s = US[k]; if (typeof TPL !== 'undefined') { TPL.user = s ? k : ''; if (s) TPL.skin = s.base; } };

  /* 3) الإيقاع: ألوان الشرائح الداكنة/الكريمية/البديلة ونوع الشريحة ← لونها */
  if (typeof tplRun === 'function') {
    var _run = tplRun;
    tplRun = function (sp, fn) {
      var s = US[TPL.user]; if (!s) return _run(sp, fn);
      var T0 = TPL_TONES, D0 = TPL_DEF_TONE;
      TPL_TONES = Object.assign({}, T0);
      Object.keys(s.tones || {}).forEach(function (t) { TPL_TONES[t] = Object.assign({}, T0[t] || T0.dark, s.tones[t]); });
      if (s.kindTone) { TPL_DEF_TONE = Object.assign({}, D0); TPL_DEF_TONE[s.base] = Object.assign({}, D0[s.base] || {}, s.kindTone); }
      try { return _run(sp, fn); } finally { TPL_TONES = T0; TPL_DEF_TONE = D0; }
    };
  }

  /* 3ب) ألوان التمييز لكل شريحة (gold/red/teal في day.js): الستايل المنسوخ يحوّلها إلى ألوانه (accents) أو يبقي أكسنته الواحد */
  if (typeof tplAccent === 'function') {
    var _acc = tplAccent;
    tplAccent = function (sp) {
      var s = US[TPL.user]; if (!s) return _acc(sp);
      var m = s.accents || {}, k = sp && (sp.accent || (sp.kind === 'equote' ? 'gold' : ''));
      return k && m[k] ? { acc: m[k], pillInk: (s.palette || {}).pillInk || '#FFFFFF' } : null;
    };
  }

  /* 4) بعد الرسم: الخطوط، شكل التمييز، الزوايا، لون التوهج، الحبيبات */
  function rgb(h) { var m = String(h || '').match(/^#([0-9a-f]{6})$/i); if (!m) return null; var n = parseInt(m[1], 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255].join(','); }
  if (typeof tplPost === 'function') {
    var _post = tplPost;
    tplPost = function (r, sp, toned) {
      r = _post(r, sp, toned); var s = US[TPL.user]; if (!s || !r) return r;
      var f = s.font || {}, it = r.items || [], hand = s.base === 'hand';
      it.forEach(function (o) {
        if (o.t === 't' && !hand) {
          if (f.display && o.size >= 56 && o.dir !== 'ltr') o.font = f.display;
          else if (f.body && (!o.font || o.font === 'Tajawal' || o.font === 'Cairo')) o.font = f.body;
          if (s.mark === 'text' && o.pill) { o.pill = 0; delete o.pillc; }
        }
        if (s.radius != null && (o.t === 'b' || o.t === 'c') && o.rad > 0 && o.rad < 80) o.rad = s.radius;
      });
      var P = s.post || {}, k = sp && sp.kind, disp = f.display || 'Cairo';
      /* رقم الإحصاء مصمت بلون الحبر + خط عريض بعرض الشريحة تحته (بدل الرقم المفرّغ والشَّرطة القصيرة) */
      /* numStyle في الشريحة يغلب ستايل الرقم في الستايل: outline (مفرّغ) · solid (مصمت) · depth (مصمت مجسّم بظل بالأكسنت، للغلاف) */
      var NS = (sp && sp.numStyle) || P.statNum;
      if ((NS === 'solid' || NS === 'depth') && k === 'estat') {
        it = it.filter(function (o) { return !(o.t === 'r' && o.height <= 2 && o.width >= 800); });
        it.forEach(function (o) {
          if (o.t === 'v' && o._fx === 'pop' && /<text/.test(o.svg || '')) {
            o.svg = o.svg.replace(/(<svg[^>]*?) fill="none" stroke="[^"]*" stroke-width="[^"]*"/, '$1 fill="' + ED.ink + '" stroke="none"').replace(/font-family="Cairo, sans-serif"/, 'font-family="' + disp + ', sans-serif"');
            if (NS === 'depth') o.svg = o.svg.replace(/<text([^>]*)>([\s\S]*?)<\/text>/, function (m, a, t) { var dx = Math.max(6, Math.round(o.height / 26)); return '<text' + a + ' fill="' + ED.acc + '" transform="translate(' + (-dx) + ',' + dx + ')">' + t + '</text>' + m; });
          }
          if (o.t === 'r' && o.height === 6 && o.width === 120) { o.left = 90; o.width = 900; o.bg = ED.ink; }
        });
      }
      /* علامة التنصيص كتلتان مائلتان بالأكسنت بدل علامة Georgia */
      if (P.quote === 'block' && k === 'equote') {
        it.forEach(function (o) {
          if (o.t === 'v' && /Georgia/.test(o.svg || '')) {
            var c = ED.acc, h = o.height;
            o.svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + o.width + '" height="' + h + '" viewBox="0 0 ' + o.width + ' ' + h + '"><polygon points="' + (o.width - 70) + ',10 ' + (o.width - 2) + ',10 ' + (o.width - 30) + ',' + (h - 8) + ' ' + (o.width - 98) + ',' + (h - 8) + '" fill="' + c + '"/><polygon points="' + (o.width - 170) + ',10 ' + (o.width - 102) + ',10 ' + (o.width - 130) + ',' + (h - 8) + ' ' + (o.width - 198) + ',' + (h - 8) + '" fill="' + c + '"/></svg>';
          }
        });
      }
      /* القائمة: أرقام ضخمة بلون الأكسنت (1 لا 01) وخطوط سوداء سميكة بين البنود */
      if (P.rows === 'big' && k === 'erows') {
        it.forEach(function (o) {
          if (o.t === 't' && o.dir === 'ltr' && o._fx === 'pop' && /^0\d$/.test(o.text)) {
            o.text = String(+o.text); o.size = Math.round(o.size * 1.45); o.font = disp; o.top -= Math.round(o.size * 0.18);
            var w = Math.round((typeof mw === 'function' ? mw(o.text, o.size) : o.size * 0.6)) + 10; o.left = 990 - w; o.width = w;
          }
          if (o.t === 'r' && o._fx === 'fade' && o.height < 3) { o.height = 5; o.bg = ED.ink; }
        });
      }
      /* رأس الشريحة شريط ملوّن بعرض الشريحة والعنوان أبيض داخله (للقوائم) */
      if (P.band && k === 'erows') {
        var tt = it.filter(function (o) { return o.t === 't' && o._sub === 0 && o.size >= 50; })[0];
        if (tt) {
          var hb = Math.round(tt.top + (typeof th === 'function' ? th(tt.text, tt.size, 900) : tt.size * 1.4) + 56);
          var hd = it.filter(function (o) { return o.t === 't' && o._sub === 0; }), wh = (s.palette || {}).pillInk || '#FFFFFF';
          hd.forEach(function (o) { var b = o.top + (typeof th === 'function' ? th(o.text, o.size, 900) : o.size * 1.4) + 56; if (b > hb) hb = Math.round(b); });
          it = it.filter(function (o) { return !(o.top < hb && hd.indexOf(o) < 0 && !(o._sub > 0)); });
          hd.forEach(function (o) { o.color = o === tt ? wh : (s.palette || {}).bg || wh; o.pill = 0; o.hlc = wh; });
          it.unshift({ t: 'r', top: 0, left: 0, width: 1080, height: hb, bg: ED.acc });
        }
      }
      /* شريحة الضربة داخل إطار مزدوج بلون الأكسنت، والجملة الكبيرة بلون الأكسنت (بلا علامة تنصيص ولا شَرطة) */
      if (P.frame === 'double' && (P.frameKinds || ['equote']).indexOf(k) >= 0) {
        it = it.filter(function (o) { return !(o.t === 'v' && /Georgia/.test(o.svg || '')) && !(o.t === 'r' && o.height === 6 && o.width === 120); });
        it.forEach(function (o) {
          if (o.t !== 't' || o.top < 200 || o.top > 1150) return;
          o.align = 'center'; o.left = 140; o.width = 800;
          if (o.size >= 56) { o.size = Math.round(o.size * 0.8); o.color = ED.acc; o.pill = 0; o.hlc = ED.acc; }
        });
        var bigs = it.filter(function (o) { return o.t === 't' && o.size >= 44 && o.top >= 200 && o.top <= 1150 && o.color === ED.acc; }), smalls = it.filter(function (o) { return o.t === 't' && o.top >= 200 && o.top <= 1150 && bigs.indexOf(o) < 0; });
        if (bigs.length && smalls.length && typeof th === 'function') {
          var bb = Math.max.apply(null, bigs.map(function (o) { return o.top + th(o.text, o.size, 900); })), st = Math.min.apply(null, smalls.map(function (o) { return o.top; })), sh = bb + 50 - st;
          if (sh < 0) { var all = bigs.concat(smalls), half = Math.round(-sh / 2); all.forEach(function (o) { o.top += half; }); smalls.forEach(function (o) { o.top += sh; }); }
        }
        it.unshift({ t: 'b', top: 150, left: 70, width: 940, height: 1060, bg: 'transparent', bd: ED.acc, bw: 7, rad: 0 },
                   { t: 'b', top: 172, left: 92, width: 896, height: 1016, bg: 'transparent', bd: ED.acc, bw: 2, rad: 0 });
      }
      var gc = rgb(s.glowCol || (s.palette || {}).acc);
      if (ED.glow && gc) it.forEach(function (o) { if (o.t === 'g' && /212,165,116/.test(o.bg)) o.bg = o.bg.replace(/212,165,116/g, gc); });
      var gr = +((s.post || {}).grain || 0);
      if (gr > 0) {
        var svg = "<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix type='saturate' values='0'/></filter><rect width='240' height='240' filter='url(#n)' opacity='" + Math.min(0.5, gr) + "'/></svg>";
        it.push({ t: 'g', top: 0, left: 0, width: 1080, height: 1350, bg: 'url("data:image/svg+xml;utf8,' + encodeURIComponent(svg) + '")' });
      }
      r.items = it; return r;
    };
  }

  /* 5) الحركة: وصفة خاصة بالستايل أو ستايل حركة موجود */
  function regSM() {
    if (!window.SM) return false;
    Object.keys(US).forEach(function (id) {
      var m = US[id].motion;
      if (m && typeof m === 'object') { SM.RECIPES[id] = Object.assign({ name: US[id].name || id }, m); SM.BY_SKIN[id] = [id]; }
      else if (typeof m === 'string' && SM.RECIPES[m]) SM.BY_SKIN[id] = [m];
      else SM.BY_SKIN[id] = SM.BY_SKIN[US[id].base] || ['motionFilm'];
    });
    return true;
  }
  if (!regSM()) window.addEventListener('load', regSM);
})();
