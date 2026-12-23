/* ===== style-copy.js — «انسخ هذا الستايل» للكاروسيل (9 ديسمبر 2026) =====
   الطريقة:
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
  /* 3ج) رسوم داخلية تشرح الفكرة تحت نص الشريحة: "fig": {"type": tiles|eq|check|fromto|ring|stages|week, ...}
     تعمل مع أي ستايل، وتوضع تحت آخر نص في الشريحة، وكل قطعة منها تظهر بالتتابع */
  function figT(t, top, left, w, size, wt, c, al) { return { t: 't', text: String(t), top: Math.round(top), left: Math.round(left), width: Math.round(w), size: size, weight: wt, color: c, dir: 'rtl', align: al || 'center' }; }
  function figV(top, left, w, h, inner) { return { t: 'v', top: Math.round(top), left: Math.round(left), width: Math.round(w), height: Math.round(h), svg: '<svg xmlns="http://www.w3.org/2000/svg" width="' + Math.round(w) + '" height="' + Math.round(h) + '" viewBox="0 0 ' + Math.round(w) + ' ' + Math.round(h) + '" fill="none" stroke-linecap="round" stroke-linejoin="round">' + inner + '</svg>' }; }
  var FIG_ICON = {
    lock: function (c, w, h) { return '<rect x="' + w * 0.22 + '" y="' + h * 0.45 + '" width="' + w * 0.56 + '" height="' + h * 0.42 + '" rx="' + w * 0.08 + '" stroke="' + c + '" stroke-width="' + w * 0.07 + '" fill="none"/><path d="M' + w * 0.34 + ',' + h * 0.45 + ' V' + h * 0.32 + ' a' + w * 0.16 + ',' + w * 0.16 + ' 0 0 1 ' + w * 0.32 + ',0 V' + h * 0.45 + '" stroke="' + c + '" stroke-width="' + w * 0.07 + '" fill="none"/>'; },
    bell: function (c, w, h) { return '<path d="M' + w * 0.25 + ',' + h * 0.7 + ' H' + w * 0.75 + ' L' + w * 0.68 + ',' + h * 0.6 + ' V' + h * 0.42 + ' a' + w * 0.18 + ',' + w * 0.18 + ' 0 0 0 -' + w * 0.36 + ',0 V' + h * 0.6 + ' Z M' + w * 0.43 + ',' + h * 0.8 + ' H' + w * 0.57 + '" stroke="' + c + '" stroke-width="' + w * 0.07 + '" fill="none" stroke-linejoin="round"/>'; },
    face: function (c, w, h) { var k = w * 0.2, q = '<g stroke="' + c + '" stroke-width="' + w * 0.07 + '" fill="none">'; q += '<path d="M' + w * 0.15 + ',' + (h * 0.15 + k) + ' V' + h * 0.15 + ' H' + (w * 0.15 + k) + ' M' + (w * 0.85 - k) + ',' + h * 0.15 + ' H' + w * 0.85 + ' V' + (h * 0.15 + k) + ' M' + w * 0.85 + ',' + (h * 0.85 - k) + ' V' + h * 0.85 + ' H' + (w * 0.85 - k) + ' M' + (w * 0.15 + k) + ',' + h * 0.85 + ' H' + w * 0.15 + ' V' + (h * 0.85 - k) + '"/><circle cx="' + w / 2 + '" cy="' + h * 0.45 + '" r="' + w * 0.1 + '"/></g>'; return q; },
    phone: function (c, w, h) { return '<rect x="' + w * 0.3 + '" y="' + h * 0.12 + '" width="' + w * 0.4 + '" height="' + h * 0.76 + '" rx="' + w * 0.07 + '" stroke="' + c + '" stroke-width="' + w * 0.07 + '" fill="none"/><path d="M' + w * 0.45 + ',' + h * 0.78 + ' H' + w * 0.55 + '" stroke="' + c + '" stroke-width="' + w * 0.06 + '"/>'; },
    laptop: function (c, w, h) { return '<rect x="' + w * 0.2 + '" y="' + h * 0.25 + '" width="' + w * 0.6 + '" height="' + h * 0.4 + '" rx="' + w * 0.04 + '" stroke="' + c + '" stroke-width="' + w * 0.07 + '" fill="none"/><path d="M' + w * 0.1 + ',' + h * 0.75 + ' H' + w * 0.9 + '" stroke="' + c + '" stroke-width="' + w * 0.07 + '"/>'; },
    mail: function (c, w, h) { return '<rect x="' + w * 0.15 + '" y="' + h * 0.27 + '" width="' + w * 0.7 + '" height="' + h * 0.46 + '" rx="' + w * 0.05 + '" stroke="' + c + '" stroke-width="' + w * 0.07 + '" fill="none"/><path d="M' + w * 0.17 + ',' + h * 0.3 + ' L' + w / 2 + ',' + h * 0.53 + ' L' + w * 0.83 + ',' + h * 0.3 + '" stroke="' + c + '" stroke-width="' + w * 0.07 + '" fill="none"/>'; },
    dotc: function (c, w, h) { return '<circle cx="' + w / 2 + '" cy="' + h / 2 + '" r="' + w * 0.3 + '" stroke="' + c + '" stroke-width="' + w * 0.07 + '" fill="none"/>'; },
    /* فقاعة محادثة (واتساب ورسائل) لملصق الغلاف: "sticker": "chat" */
    chat: function (c, w, h) { return '<path d="M' + w * 0.5 + ',' + h * 0.2 + ' a' + w * 0.3 + ',' + h * 0.28 + ' 0 1 1 -' + w * 0.17 + ',' + h * 0.53 + ' L' + w * 0.2 + ',' + h * 0.8 + ' L' + w * 0.25 + ',' + h * 0.63 + ' A' + w * 0.3 + ',' + h * 0.28 + ' 0 0 1 ' + w * 0.5 + ',' + h * 0.2 + ' Z" stroke="' + c + '" stroke-width="' + w * 0.06 + '" fill="none" stroke-linejoin="round"/>'; },
    camera: function (c, w, h) { return '<rect x="' + w * 0.22 + '" y="' + h * 0.22 + '" width="' + w * 0.56 + '" height="' + h * 0.56 + '" rx="' + w * 0.16 + '" stroke="' + c + '" stroke-width="' + w * 0.06 + '" fill="none"/><circle cx="' + w / 2 + '" cy="' + h / 2 + '" r="' + w * 0.13 + '" stroke="' + c + '" stroke-width="' + w * 0.06 + '" fill="none"/><circle cx="' + w * 0.66 + '" cy="' + h * 0.34 + '" r="' + w * 0.03 + '" fill="' + c + '"/>'; },
    /* أيقونات خطية (إطار فقط) للمقارنات: ريل، معرض صور، قلب، نمو، شبكة، تقويم، طبقات، نص، نصوص */
    reel: function (c, w, h) { var s = 'stroke="' + c + '" stroke-width="' + w * 0.05 + '" fill="none" stroke-linejoin="round" stroke-linecap="round"'; return '<rect x="' + w * 0.15 + '" y="' + h * 0.18 + '" width="' + w * 0.7 + '" height="' + h * 0.64 + '" rx="' + w * 0.12 + '" ' + s + '/><path d="M' + w * 0.15 + ' ' + h * 0.36 + 'H' + w * 0.85 + 'M' + w * 0.36 + ' ' + h * 0.18 + 'L' + w * 0.44 + ' ' + h * 0.36 + 'M' + w * 0.56 + ' ' + h * 0.18 + 'L' + w * 0.64 + ' ' + h * 0.36 + '" ' + s + '/><path d="M' + w * 0.44 + ' ' + h * 0.47 + 'L' + w * 0.6 + ' ' + h * 0.58 + 'L' + w * 0.44 + ' ' + h * 0.69 + 'Z" ' + s + '/>'; },
    gallery: function (c, w, h) { var s = 'stroke="' + c + '" stroke-width="' + w * 0.05 + '" fill="none" stroke-linejoin="round" stroke-linecap="round"'; return '<rect x="' + w * 0.12 + '" y="' + h * 0.2 + '" width="' + w * 0.52 + '" height="' + h * 0.6 + '" rx="' + w * 0.05 + '" ' + s + '/><path d="M' + w * 0.72 + ' ' + h * 0.26 + 'V' + h * 0.74 + 'M' + w * 0.82 + ' ' + h * 0.32 + 'V' + h * 0.68 + 'M' + w * 0.18 + ' ' + h * 0.7 + 'L' + w * 0.32 + ' ' + h * 0.5 + 'L' + w * 0.42 + ' ' + h * 0.62 + 'L' + w * 0.48 + ' ' + h * 0.55 + 'L' + w * 0.58 + ' ' + h * 0.7 + '" ' + s + '/><circle cx="' + w * 0.48 + '" cy="' + h * 0.36 + '" r="' + w * 0.05 + '" ' + s + '/>'; },
    heart: function (c, w, h) { var s = 'stroke="' + c + '" stroke-width="' + w * 0.05 + '" fill="none" stroke-linejoin="round"'; return '<rect x="' + w * 0.15 + '" y="' + h * 0.15 + '" width="' + w * 0.7 + '" height="' + h * 0.7 + '" rx="' + w * 0.12 + '" ' + s + '/><path d="M' + w * 0.5 + ' ' + h * 0.68 + 'C' + w * 0.2 + ' ' + h * 0.5 + ' ' + w * 0.3 + ' ' + h * 0.28 + ' ' + w * 0.5 + ' ' + h * 0.4 + 'C' + w * 0.7 + ' ' + h * 0.28 + ' ' + w * 0.8 + ' ' + h * 0.5 + ' ' + w * 0.5 + ' ' + h * 0.68 + 'Z" ' + s + '/>'; },
    growth: function (c, w, h) { var s = 'stroke="' + c + '" stroke-width="' + w * 0.05 + '" fill="none" stroke-linejoin="round" stroke-linecap="round"'; return '<rect x="' + w * 0.12 + '" y="' + h * 0.6 + '" width="' + w * 0.16 + '" height="' + h * 0.24 + '" rx="' + w * 0.03 + '" ' + s + '/><rect x="' + w * 0.4 + '" y="' + h * 0.48 + '" width="' + w * 0.16 + '" height="' + h * 0.36 + '" rx="' + w * 0.03 + '" ' + s + '/><rect x="' + w * 0.68 + '" y="' + h * 0.36 + '" width="' + w * 0.16 + '" height="' + h * 0.48 + '" rx="' + w * 0.03 + '" ' + s + '/><path d="M' + w * 0.12 + ' ' + h * 0.44 + 'L' + w * 0.4 + ' ' + h * 0.3 + 'L' + w * 0.84 + ' ' + h * 0.12 + 'M' + w * 0.7 + ' ' + h * 0.12 + 'H' + w * 0.84 + 'V' + h * 0.25 + '" ' + s + '/>'; },
    grid: function (c, w, h) { var s = 'stroke="' + c + '" stroke-width="' + w * 0.045 + '" fill="none" stroke-linejoin="round"', q = '<rect x="' + w * 0.14 + '" y="' + h * 0.14 + '" width="' + w * 0.72 + '" height="' + h * 0.72 + '" rx="' + w * 0.12 + '" ' + s + '/>'; for (var i = 0; i < 9; i++) q += '<rect x="' + w * (0.25 + (i % 3) * 0.18) + '" y="' + h * (0.25 + Math.floor(i / 3) * 0.18) + '" width="' + w * 0.13 + '" height="' + h * 0.13 + '" rx="' + w * 0.03 + '" ' + s + '/>'; return q; },
    cal: function (c, w, h) { var s = 'stroke="' + c + '" stroke-width="' + w * 0.05 + '" fill="none" stroke-linejoin="round" stroke-linecap="round"', q = '<rect x="' + w * 0.12 + '" y="' + h * 0.2 + '" width="' + w * 0.76 + '" height="' + h * 0.66 + '" rx="' + w * 0.08 + '" ' + s + '/><path d="M' + w * 0.12 + ' ' + h * 0.38 + 'H' + w * 0.88 + 'M' + w * 0.32 + ' ' + h * 0.12 + 'V' + h * 0.28 + 'M' + w * 0.68 + ' ' + h * 0.12 + 'V' + h * 0.28 + '" ' + s + '/>'; for (var i = 0; i < 6; i++) q += '<rect x="' + w * (0.24 + (i % 3) * 0.2) + '" y="' + h * (0.48 + Math.floor(i / 3) * 0.17) + '" width="' + w * 0.12 + '" height="' + h * 0.1 + '" rx="' + w * 0.02 + '" ' + s + '/>'; return q; },
    layers: function (c, w, h) { var s = 'stroke="' + c + '" stroke-width="' + w * 0.05 + '" fill="none" stroke-linejoin="round" stroke-linecap="round"'; return '<path d="M' + w * 0.5 + ' ' + h * 0.14 + 'L' + w * 0.86 + ' ' + h * 0.32 + 'L' + w * 0.5 + ' ' + h * 0.5 + 'L' + w * 0.14 + ' ' + h * 0.32 + 'Z" ' + s + '/><path d="M' + w * 0.14 + ' ' + h * 0.5 + 'L' + w * 0.5 + ' ' + h * 0.68 + 'L' + w * 0.86 + ' ' + h * 0.5 + 'M' + w * 0.14 + ' ' + h * 0.68 + 'L' + w * 0.5 + ' ' + h * 0.86 + 'L' + w * 0.86 + ' ' + h * 0.68 + '" ' + s + '/>'; },
    note: function (c, w, h) { var s = 'stroke="' + c + '" stroke-width="' + w * 0.05 + '" fill="none" stroke-linejoin="round" stroke-linecap="round"'; return '<rect x="' + w * 0.15 + '" y="' + h * 0.2 + '" width="' + w * 0.7 + '" height="' + h * 0.6 + '" rx="' + w * 0.08 + '" ' + s + '/><path d="M' + w * 0.3 + ' ' + h * 0.38 + 'H' + w * 0.7 + 'M' + w * 0.3 + ' ' + h * 0.5 + 'H' + w * 0.7 + 'M' + w * 0.3 + ' ' + h * 0.62 + 'H' + w * 0.52 + '" ' + s + '/>'; },
    notes: function (c, w, h) { var s = 'stroke="' + c + '" stroke-width="' + w * 0.045 + '" fill="none" stroke-linejoin="round" stroke-linecap="round"'; return '<rect x="' + w * 0.1 + '" y="' + h * 0.14 + '" width="' + w * 0.58 + '" height="' + h * 0.46 + '" rx="' + w * 0.07 + '" ' + s + '/><rect x="' + w * 0.18 + '" y="' + h * 0.26 + '" width="' + w * 0.58 + '" height="' + h * 0.46 + '" rx="' + w * 0.07 + '" fill="#FFFFFF" fill-opacity="0" ' + s + '/><rect x="' + w * 0.26 + '" y="' + h * 0.38 + '" width="' + w * 0.6 + '" height="' + h * 0.46 + '" rx="' + w * 0.07 + '" ' + s + '/><path d="M' + w * 0.38 + ' ' + h * 0.53 + 'H' + w * 0.74 + 'M' + w * 0.38 + ' ' + h * 0.63 + 'H' + w * 0.74 + 'M' + w * 0.38 + ' ' + h * 0.73 + 'H' + w * 0.58 + '" ' + s + '/>'; },
    arrowl: function (c, w, h) { return '<path d="M' + w * 0.8 + ' ' + h * 0.5 + 'H' + w * 0.2 + 'M' + w * 0.38 + ' ' + h * 0.32 + 'L' + w * 0.2 + ' ' + h * 0.5 + 'L' + w * 0.38 + ' ' + h * 0.68 + '" stroke="' + c + '" stroke-width="' + w * 0.06 + '" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'; },
    doc: function (c, w, h) { var s = ''; for (var i = 0; i < 6; i++) s += '<rect x="' + w * 0.18 + '" y="' + (h * 0.2 + i * h * 0.11) + '" width="' + (w * (i % 3 === 2 ? 0.5 : 0.64)) + '" height="' + h * 0.05 + '" fill="' + c + '"/>'; return s; },
    user: function (c, w, h) { return '<circle cx="' + w / 2 + '" cy="' + h * 0.36 + '" r="' + w * 0.13 + '" fill="' + c + '"/><path d="M' + w * 0.24 + ',' + h * 0.78 + ' Q' + w / 2 + ',' + h * 0.4 + ' ' + w * 0.76 + ',' + h * 0.78 + ' Z" fill="' + c + '"/>'; },
    post: function (c, w, h, m) { return '<circle cx="' + w / 2 + '" cy="' + h * 0.24 + '" r="' + w * 0.09 + '" fill="' + c + '"/><path d="M' + w * 0.33 + ',' + h * 0.46 + ' Q' + w / 2 + ',' + h * 0.2 + ' ' + w * 0.67 + ',' + h * 0.46 + ' Z" fill="' + c + '"/>' + [0, 1, 2].map(function (i) { return '<rect x="' + w * 0.15 + '" y="' + (h * 0.58 + i * h * 0.1) + '" width="' + w * (i === 2 ? 0.45 : 0.7) + '" height="' + h * 0.045 + '" fill="' + m + '"/>'; }).join(''); },
    x: function (c, w, h) { return '<path d="M' + w * 0.3 + ',' + h * 0.3 + ' L' + w * 0.7 + ',' + h * 0.7 + ' M' + w * 0.7 + ',' + h * 0.3 + ' L' + w * 0.3 + ',' + h * 0.7 + '" stroke="' + c + '" stroke-width="' + w * 0.07 + '"/>'; },
    check: function (c, w, h) { return '<path d="M' + w * 0.27 + ',' + h * 0.52 + ' L' + w * 0.44 + ',' + h * 0.68 + ' L' + w * 0.74 + ',' + h * 0.34 + '" stroke="' + c + '" stroke-width="' + w * 0.08 + '"/>'; },
    clock: function (c, w, h) { return '<circle cx="' + w / 2 + '" cy="' + h / 2 + '" r="' + w * 0.28 + '" stroke="' + c + '" stroke-width="' + w * 0.06 + '"/><path d="M' + w / 2 + ',' + h * 0.34 + ' V' + h / 2 + ' L' + w * 0.62 + ',' + h * 0.58 + '" stroke="' + c + '" stroke-width="' + w * 0.06 + '"/>'; },
    swap: function (c, w, h) { return '<path d="M' + w * 0.24 + ',' + h * 0.4 + ' H' + w * 0.76 + ' M' + w * 0.64 + ',' + h * 0.28 + ' L' + w * 0.76 + ',' + h * 0.4 + ' L' + w * 0.64 + ',' + h * 0.52 + ' M' + w * 0.76 + ',' + h * 0.62 + ' H' + w * 0.24 + ' M' + w * 0.36 + ',' + h * 0.5 + ' L' + w * 0.24 + ',' + h * 0.62 + ' L' + w * 0.36 + ',' + h * 0.74 + '" stroke="' + c + '" stroke-width="' + w * 0.06 + '"/>'; },
    copy: function (c, w, h) { return '<rect x="' + w * 0.3 + '" y="' + h * 0.1 + '" width="' + w * 0.6 + '" height="' + h * 0.6 + '" stroke="' + c + '" stroke-width="' + w * 0.1 + '"/><rect x="' + w * 0.1 + '" y="' + h * 0.3 + '" width="' + w * 0.6 + '" height="' + h * 0.6 + '" fill="' + c + '"/>'; }
  };
  function figBuild(f, y, P0) {
    var o = [], A = ED.acc, I = ED.ink, M = ED.mut, H = ED.hair || '#DDDDDD', B2 = (P0 && P0.bg2) || '#EEEEEE', W = (P0 && P0.pillInk) || '#FFFFFF', L = [].concat(f.items || []), ty = f.type;
    var lab = function (x) { return typeof x === 'string' ? x : (x && (x.t || x.label)) || ''; };
    if (ty === 'tiles') {
      var n = Math.min(6, L.length), cols = n > 4 ? 3 : Math.min(n, 2) || 1, rows = Math.ceil(n / cols), cw = 900 / cols, ch = Math.min(200, Math.round(cw * 0.72));
      L.slice(0, n).forEach(function (x, i) {
        var r = Math.floor(i / cols), j = i % cols, pal = r % 2 ? [B2, I, A] : [I, B2, A], bg = (x && x.c === 'acc') ? A : (x && x.c === 'ink') ? I : (x && x.c === 'light') ? B2 : pal[j % 3], fg = bg === I ? W : I, left = 990 - (j + 1) * cw, top = y + r * ch;
        o.push(figV(top, left, cw, ch, '<rect width="' + cw + '" height="' + ch + '" fill="' + bg + '"/>' + (f.noicon ? '' : '<g transform="translate(' + 16 + ',16)">' + FIG_ICON.copy(fg, 26, 26) + '</g>')));
        o.push(figT(lab(x), top + ch / 2 - 30, left + 20, cw - 40, 42, 800, fg));
      });
      return { items: o, h: rows * ch };
    }
    if (ty === 'eq') {
      var bw = 230, bh = 250, g = 105, ic = ['doc', 'user', 'post'];
      L.slice(0, 3).forEach(function (x, j) {
        var left = 990 - bw - j * (bw + g), last = j === 2, k2 = (x && x.i) || ic[j];
        o.push(figV(y, left, bw, bh, '<rect x="3" y="3" width="' + (bw - 6) + '" height="' + (bh - 6) + '" fill="#FFFFFF" stroke="' + (last ? A : H) + '" stroke-width="' + (last ? 6 : 3) + '"/>' + (FIG_ICON[k2] ? FIG_ICON[k2](k2 === 'doc' ? '#B9BCC0' : I, bw, bh, '#B9BCC0') : '')));
        o.push(figT(lab(x), y + bh + 18, left - 20, bw + 40, 36, 800, last ? A : I));
        if (j < 2) o.push(figT(j === 0 ? '+' : '=', y + bh / 2 - 44, left - g, g, 64, 800, I));
      });
      return { items: o, h: bh + 70 };
    }
    if (ty === 'check') {
      var rh = 78, lw = 540, n2 = Math.min(5, L.length);
      L.slice(0, n2).forEach(function (x, i) {
        var on = !(x && x.on === false), top = y + i * rh;
        o.push(figV(top + 17, 990 - 46, 46, 46, on ? '<circle cx="23" cy="23" r="22" fill="' + A + '"/>' + FIG_ICON.check(W, 46, 46) : '<circle cx="23" cy="23" r="20" stroke="' + M + '" stroke-width="2.5" stroke-dasharray="5 5"/>'));
        o.push(figT(lab(x), top + 18, 990 - lw, lw - 70, 38, 800, on ? I : M, 'right'));
        if (i < n2 - 1) o.push({ t: 'r', top: top + rh - 1, left: 990 - lw, width: lw, height: 2, bg: H });
      });
      var hh = n2 * rh;
      if (f.box) { var bs = Math.min(300, hh); o.push(figV(y + (hh - bs) / 2, 90, bs, bs, '<rect width="' + bs + '" height="' + bs + '" fill="' + I + '"/>')); o.push(figT(f.box, y + hh / 2 - 60, 110, bs - 40, 44, 800, W)); o.push(figT('←', y + hh / 2 - 40, 90 + bs, 990 - lw - 90 - bs, 54, 700, I)); }
      return { items: o, h: hh };
    }
    if (ty === 'fromto') {
      var s2 = 130, mid = 990 - s2 - 60;
      o.push(figV(y, 990 - s2, s2, s2, '<rect x="3" y="3" width="' + (s2 - 6) + '" height="' + (s2 - 6) + '" stroke="' + I + '" stroke-width="4"/>' + FIG_ICON.x(I, s2, s2)));
      /* 14 ديسمبر 2026: على النبرة البرتقالية يصير الأكسنت أبيض، فعلامة ✓ البيضاء تختفي: نلوّنها بالبرتقالي */
      var ckc = String(A).toUpperCase() === String(W).toUpperCase() ? ((typeof BC !== 'undefined' && BC.orange) || '#E07A2E') : W;
      o.push(figV(y, 90, s2, s2, '<rect width="' + s2 + '" height="' + s2 + '" fill="' + A + '"/>' + FIG_ICON.check(ckc, s2, s2)));
      var ww = mid - (90 + s2 + 60), wv = ''; for (var q = 0; q <= 8; q++) wv += (q ? ' Q' : 'M') + (q ? ((q - 0.5) * ww / 8) + ',' + (q % 2 ? 10 : 50) + ' ' : '') + (q * ww / 8) + ',30';
      o.push(figV(y + s2 / 2 - 30, 90 + s2 + 60, ww, 60, '<path d="' + wv + '" stroke="' + A + '" stroke-width="5"/>'));
      if (f.mid) o.push(figT(f.mid, y + s2 / 2 + 36, 90 + s2 + 60, ww, 32, 800, A));
      o.push(figT(f.a || lab(L[0]), y + s2 + 16, 990 - s2 - 60, s2 + 60, 34, 800, I));
      o.push(figT(f.b || lab(L[1]), y + s2 + 16, 60, s2 + 60, 34, 800, I));
      return { items: o, h: s2 + 70 };
    }
    if (ty === 'ring') {
      var R2 = 130, sw = 40, cx = 990 - R2, cyy = y + R2, n3 = Math.min(4, L.length) || 1, ops = [1, 0.75, 0.55, 0.35], C = 2 * Math.PI * (R2 - sw / 2), seg = '', off = 0;
      for (var z = 0; z < n3; z++) { var len = C / n3 - 6; seg += '<circle cx="' + R2 + '" cy="' + R2 + '" r="' + (R2 - sw / 2) + '" stroke="' + A + '" stroke-opacity="' + ops[z] + '" stroke-width="' + sw + '" stroke-dasharray="' + len + ' ' + (C - len) + '" stroke-dashoffset="' + (-off) + '" stroke-linecap="butt" transform="rotate(-90 ' + R2 + ' ' + R2 + ')"/>'; off += C / n3; }
      o.push(figV(y, cx - R2, R2 * 2, R2 * 2, seg));
      if (f.value) o.push(figT(f.value, cyy - 62, cx - R2 + 40, R2 * 2 - 80, 72, 900, I));
      if (f.unit) o.push(figT(f.unit, cyy + 22, cx - R2 + 40, R2 * 2 - 80, 28, 600, M));
      L.slice(0, 4).forEach(function (x, i) {
        var col = i % 2, row = Math.floor(i / 2), lx = cx - R2 - 60 - (col + 1) * 250, ly = y + R2 - 70 + row * 90;
        o.push(figV(ly + 10, lx + 250 - 34, 26, 26, '<rect width="26" height="26" fill="' + A + '" fill-opacity="' + ops[i] + '"/>'));
        o.push(figT(lab(x), ly, lx, 250 - 46, 34, 800, I, 'right'));
      });
      return { items: o, h: R2 * 2 };
    }
    if (ty === 'stages') {
      var n4 = Math.min(3, L.length), sw2 = 180, sh = 200, gap = 14, rx = 990, top2 = y + (f.label ? 70 : 0);
      if (f.label) { var spanW = n4 * sw2 + (n4 - 1) * gap; o.push(figT(f.label, y, rx - spanW, spanW, 32, 800, A)); o.push(figV(y + 46, rx - spanW, spanW, 20, '<path d="M2,18 V4 H' + (spanW - 2) + ' V18" stroke="' + A + '" stroke-width="3"/>')); }
      L.slice(0, n4).forEach(function (x, i) {
        var left = rx - (i + 1) * sw2 - i * gap, ln = '';
        for (var q2 = 0; q2 < 3; q2++) ln += '<rect x="24" y="' + (110 + q2 * 26) + '" width="' + (q2 === 2 ? 80 : sw2 - 48) + '" height="9" fill="#D5D7DA"/>';
        o.push(figV(top2, left, sw2, sh, '<rect x="2" y="2" width="' + (sw2 - 4) + '" height="' + (sh - 4) + '" stroke="' + M + '" stroke-width="2.5" stroke-dasharray="7 6"/>' + ln));
        o.push(figT(lab(x), top2 + 28, left + 10, sw2 - 20, 34, 800, I));
      });
      var rl = 90, rw = Math.min(240, rx - n4 * (sw2 + gap) - 90 - 90);
      o.push(figT('←', top2 + sh / 2 - 40, rl + rw, rx - n4 * (sw2 + gap) - rl - rw, 54, 700, I));
      o.push(figV(top2, rl, rw, sh, '<rect width="' + rw + '" height="' + sh + '" fill="' + I + '"/>' + [0, 1, 2].map(function (q3) { return '<rect x="28" y="' + (110 + q3 * 26) + '" width="' + (q3 === 2 ? 90 : rw - 56) + '" height="9" fill="#8A8D91"/>'; }).join('')));
      o.push(figT(f.result || 'النتيجة', top2 + 28, rl + 10, rw - 20, 36, 800, W));
      if (f.note) o.push(figT(f.note, top2 + sh + 14, rl - 20, rw + 40, 26, 600, M));
      return { items: o, h: (top2 - y) + sh + (f.note ? 56 : 0) };
    }
    if (ty === 'probsol') {
      var bw2 = 420, bh2 = 300, bw3 = 300, bh3 = 220, ln2 = function (x0, y0, w0, c0) { var q = ''; for (var k = 0; k < 4; k++) q += '<rect x="' + x0 + '" y="' + (y0 + k * 30) + '" width="' + (k === 3 ? w0 * 0.55 : w0) + '" height="10" fill="' + c0 + '"/>'; return q; };
      o.push(figV(y, 990 - bw2, bw2, bh2, '<rect width="' + bw2 + '" height="' + bh2 + '" fill="' + B2 + '"/><rect x="' + (bw2 - 70) + '" y="22" width="46" height="46" fill="' + I + '"/>' + ln2(30, 110, bw2 - 60, '#C9CCCF')));
      o.push(figT('1', y + 22, 990 - 70, 46, 32, 800, W));
      o.push(figT(lab(L[0]) || 'المشكلة', y + 22, 990 - bw2 + 30, bw2 - 120, 36, 800, I, 'right'));
      var lx2 = 90 + 40, ty2 = y + (bh2 - bh3) / 2;
      o.push(figV(ty2, lx2, bw3, bh3, '<rect x="2" y="2" width="' + (bw3 - 4) + '" height="' + (bh3 - 4) + '" fill="#FFFFFF" stroke="' + H + '" stroke-width="3"/><rect x="' + (bw3 - 66) + '" y="20" width="42" height="42" fill="' + A + '"/>' + ln2(26, 96, bw3 - 52, '#D5D7DA')));
      o.push(figT('2', ty2 + 20, lx2 + bw3 - 66, 42, 30, 800, W));
      o.push(figT(lab(L[1]) || 'الحل', ty2 + 20, lx2 + 20, bw3 - 100, 34, 800, I, 'right'));
      o.push(figT('←', y + bh2 / 2 - 40, lx2 + bw3, 990 - bw2 - lx2 - bw3, 54, 700, I));
      if (f.stamp) { var sw3 = Math.round((typeof mw === 'function' ? mw(f.stamp, 34) : 140) + 44); var st = figV(y + bh2 - 64, 990 - bw2 - 30, sw3, 66, '<rect x="2" y="2" width="' + (sw3 - 4) + '" height="62" fill="#FFFFFF" stroke="' + A + '" stroke-width="3"/>'); st.rot = -6; o.push(st); var stt = figT(f.stamp, y + bh2 - 56, 990 - bw2 - 30, sw3, 34, 800, A); stt.rot = -6; o.push(stt); }
      return { items: o, h: bh2 + 50 };
    }
    if (ty === 'phone') {
      var pw = 270, phh = 440, px = 360, rowsN = Math.min(4, Math.max(2, L.length || 4)), tints = [[A, 0.45], [I, 0.12], [A, 0.25], [ED.acc2 || I, 0.3]], ph2 = '';
      ph2 += '<rect x="4" y="4" width="' + (pw - 8) + '" height="' + (phh - 8) + '" rx="34" fill="#FFFFFF" stroke="' + I + '" stroke-width="8"/><rect x="' + (pw / 2 - 36) + '" y="18" width="72" height="12" rx="6" fill="' + I + '"/>';
      for (var r3 = 0; r3 < rowsN; r3++) { var ry = 52 + r3 * ((phh - 76) / rowsN), rh3 = (phh - 76) / rowsN - 12, tc = tints[r3 % 4];
        ph2 += '<rect x="22" y="' + ry + '" width="' + (pw - 44) + '" height="' + rh3 + '" rx="10" fill="#F4F2EE"/><rect x="32" y="' + (ry + 10) + '" width="' + (rh3 - 20) + '" height="' + (rh3 - 20) + '" rx="8" fill="' + tc[0] + '" fill-opacity="' + tc[1] + '"/><rect x="' + (rh3 + 24) + '" y="' + (ry + rh3 / 2 - 4) + '" width="' + (pw - rh3 - 110) + '" height="8" fill="#B9BCC0"/><circle cx="' + (pw - 46) + '" cy="' + (ry + rh3 / 2) + '" r="14" stroke="' + A + '" stroke-width="4"/>'; }
      o.push(figV(y, px, pw, phh, ph2));
      var tl = '<path d="M20,10 V' + (phh - 30) + ' M10,' + (phh - 42) + ' L20,' + (phh - 28) + ' L30,' + (phh - 42) + '" stroke="' + I + '" stroke-width="4"/>'; for (var q4 = 0; q4 < 4; q4++) tl += '<circle cx="20" cy="' + (40 + q4 * (phh - 90) / 3) + '" r="10" fill="#FFFFFF" stroke="' + A + '" stroke-width="4"/>';
      o.push(figV(y, 220, 40, phh, tl));
      o.push(figV(y + 30, 760, 140, 110, '<path d="M30,20 L110,90" stroke="' + I + '" stroke-width="6"/><path d="M70,15 L76,50 L110,56 L76,62 L70,97 L64,62 L30,56 L64,50 Z" stroke="' + I + '" stroke-width="4"/>'));
      o.push(figV(y + 170, 750, 170, 80, '<rect x="3" y="3" width="164" height="74" rx="37" fill="' + B2 + '" stroke="' + H + '" stroke-width="3"/><circle cx="40" cy="40" r="30" fill="#FFFFFF" stroke="' + H + '" stroke-width="2"/>'));
      o.push(figV(y + 300, 720, 230, 70, [0, 1, 2].map(function (q5) { return '<circle cx="' + (35 + q5 * 80) + '" cy="35" r="30" fill="' + A + '" fill-opacity=".25" stroke="' + A + '" stroke-width="4"/>'; }).join('')));
      return { items: o, h: phh };
    }
    if (ty === 'grid') {
      var gn = Math.min(8, f.n || 8), gc = 4, gw = 205, gh = 165, gg = 26, gx0 = 990 - gc * gw - (gc - 1) * gg, cells = '';
      for (var gi = 0; gi < gn; gi++) { var gcx = gx0 + (gi % gc) * (gw + gg), gcy = y + Math.floor(gi / gc) * (gh + gg), inner = '<rect x="3" y="3" width="' + (gw - 6) + '" height="' + (gh - 6) + '" rx="12" fill="#FFFFFF" stroke="' + A + '" stroke-width="5"/><rect x="16" y="14" width="' + (gw - 32) + '" height="8" fill="' + I + '"/>';
        for (var sq = 0; sq < 16; sq++) { var sx = 22 + (sq % 4) * 42, sy = 34 + Math.floor(sq / 4) * 30, hot = (sq * 7 + gi * 3) % 9 === 0; inner += '<rect x="' + sx + '" y="' + sy + '" width="32" height="22" rx="4" fill="' + (hot ? '#FFFFFF' : I) + '"' + (hot ? ' stroke="' + A + '" stroke-width="4"' : '') + '/>'; }
        o.push(figV(gcy, gcx, gw, gh, inner)); }
      var gy = y + Math.ceil(gn / gc) * (gh + gg) + 6;
      o.push(figV(gy, 450, 180, 110, FIG_ICON.user(I, 110, 110) + '<g transform="translate(96,4)"><path d="M30,4 L35,24 L56,30 L35,36 L30,56 L25,36 L4,30 L25,24 Z" fill="' + A + '"/></g>'));
      var dn2 = Math.min(14, f.days || 12), dw = 52, dg = 14, dx0 = 540 - (dn2 * dw + (dn2 - 1) * dg) / 2, dots = '';
      for (var di = 0; di < dn2; di++) dots += '<rect x="' + (di * (dw + dg)) + '" y="0" width="' + dw + '" height="20" rx="10" fill="' + A + '"/>';
      o.push(figV(gy + 130, dx0, dn2 * dw + (dn2 - 1) * dg, 20, dots));
      return { items: o, h: gy + 150 - y };
    }
    if (ty === 'cards3') {
      var cw3 = 270, chh = 420, cg = 45;
      L.slice(0, 3).forEach(function (x, i) {
        var left = 990 - (i + 1) * cw3 - i * cg;
        o.push(figV(y, left, cw3, chh, '<rect x="2" y="2" width="' + (cw3 - 4) + '" height="' + (chh - 4) + '" rx="20" fill="' + I + '" fill-opacity=".06" stroke="' + I + '" stroke-opacity=".12" stroke-width="3"/><g transform="translate(' + (cw3 / 2 - 45) + ',70)" stroke="' + A + '" stroke-width="9">' + [0, 30, 60, 90, 120, 150].map(function (d) { return '<path d="M45,5 L45,85" transform="rotate(' + d + ' 45 45)"/>'; }).join('') + '</g>'));
        o.push(figT(lab(x), y + 220, left + 10, cw3 - 20, 40, 800, A));
        if (x && x.d) o.push(figT(x.d, y + 290, left + 10, cw3 - 20, 30, 500, M));
      });
      return { items: o, h: chh };
    }
    if (ty === 'line') {
      var lh = 400, docs = '', belt = '<rect x="0" y="' + (lh - 66) + '" width="900" height="22" fill="' + I + '"/>';
      for (var w2 = 0; w2 < 6; w2++) belt += '<circle cx="' + (60 + w2 * 156) + '" cy="' + (lh - 22) + '" r="12" fill="' + I + '"/>';
      var rail = '<rect x="40" y="0" width="820" height="16" rx="8" fill="' + I + '"/>', hx = [180, 450, 720];
      rail += '<rect x="' + (hx[0] - 6) + '" y="16" width="12" height="80" fill="' + I + '"/><rect x="' + (hx[0] - 48) + '" y="96" width="96" height="30" rx="6" fill="' + A + '"/>';
      rail += '<rect x="' + (hx[1] - 6) + '" y="16" width="12" height="80" fill="' + I + '"/><rect x="' + (hx[1] - 20) + '" y="92" width="40" height="34" rx="6" fill="' + I + '"/><path d="M' + hx[1] + ',126 V150" stroke="' + I + '" stroke-width="6"/>';
      rail += '<rect x="' + (hx[2] - 6) + '" y="16" width="12" height="80" fill="' + I + '"/><circle cx="' + hx[2] + '" cy="128" r="34" fill="' + A + '" fill-opacity=".12" stroke="' + A + '" stroke-width="7"/>';
      for (var dd = 0; dd < 5; dd++) { var dx = 30 + dd * 180; docs += '<rect x="' + dx + '" y="' + (lh - 200) + '" width="150" height="130" rx="10" fill="#FFFFFF" stroke="' + (dd === 0 ? A : H) + '" stroke-width="' + (dd === 0 ? 5 : 3) + '"/>' + [0, 1, 2, 3].map(function (k3) { return '<rect x="' + (dx + 20) + '" y="' + (lh - 160 + k3 * 22) + '" width="' + (k3 === 1 ? 110 : 80) + '" height="9" fill="' + (k3 === 1 ? (dd === 2 ? I : A) : '#C9CCCF') + '"/>'; }).join('') + (dd === 0 ? '<circle cx="' + (dx + 140) + '" cy="' + (lh - 196) + '" r="20" fill="' + A + '"/><path d="M' + (dx + 131) + ',' + (lh - 196) + ' l7,7 l12,-13" stroke="#FFFFFF" stroke-width="5"/>' : ''); }
      o.push(figV(y, 90, 900, lh, rail + docs + belt));
      return { items: o, h: lh };
    }
    if (ty === 'sort') {
      var sh2 = 440, sv = '';
      sv += '<rect x="400" y="0" width="100" height="120" rx="8" fill="#FFFFFF" stroke="' + H + '" stroke-width="3"/>' + [0, 1, 2, 3].map(function (k4) { return '<rect x="418" y="' + (24 + k4 * 22) + '" width="' + (k4 === 3 ? 40 : 64) + '" height="8" fill="#C9CCCF"/>'; }).join('') + '<rect x="400" y="130" width="100" height="10" rx="5" fill="' + I + '"/>';
      sv += '<path d="M450,210 L230,350 M450,210 L670,350" stroke="#CFCFCF" stroke-width="18"/><path d="M450,210 L350,274" stroke="' + A + '" stroke-width="18"/><circle cx="450" cy="210" r="16" fill="' + I + '"/>';
      [80, 180].forEach(function (ux) { sv += '<circle cx="' + ux + '" cy="190" r="40" fill="#FFFFFF" stroke="' + A + '" stroke-width="4"/><g transform="translate(' + (ux - 40) + ',150)">' + FIG_ICON.user(I, 80, 80) + '</g><circle cx="' + (ux + 30) + '" cy="160" r="13" fill="' + A + '"/><path d="M' + (ux + 24) + ',160 l5,5 l9,-10" stroke="#FFFFFF" stroke-width="3.5"/>'; });
      sv += '<rect x="770" y="150" width="90" height="90" rx="16" fill="#FFFFFF" stroke="' + H + '" stroke-width="3"/><g transform="translate(785,165)" stroke="' + A + '" stroke-width="6">' + [0, 30, 60, 90, 120, 150].map(function (d) { return '<path d="M30,4 L30,56" transform="rotate(' + d + ' 30 30)"/>'; }).join('') + '</g>';
      sv += '<rect x="130" y="' + (sh2 - 70) + '" width="220" height="56" rx="10" fill="' + I + '"/><rect x="560" y="' + (sh2 - 70) + '" width="220" height="56" rx="10" fill="' + A + '"/>';
      sv += '<rect x="175" y="' + (sh2 - 140) + '" width="120" height="76" rx="6" fill="#FFFFFF" stroke="' + A + '" stroke-width="4"/><path d="M198,' + (sh2 - 118) + ' l10,0 l0,24 l-10,0 z" fill="' + A + '"/><rect x="215" y="' + (sh2 - 116) + '" width="60" height="8" fill="#C9CCCF"/><rect x="215" y="' + (sh2 - 96) + '" width="45" height="8" fill="#C9CCCF"/>';
      sv += '<rect x="610" y="' + (sh2 - 130) + '" width="120" height="66" rx="6" fill="#FFFFFF" stroke="' + H + '" stroke-width="3"/><rect x="630" y="' + (sh2 - 110) + '" width="70" height="8" fill="#C9CCCF"/><rect x="630" y="' + (sh2 - 92) + '" width="50" height="8" fill="#C9CCCF"/>';
      o.push(figV(y, 90, 900, sh2, sv));
      if (L[0]) o.push(figT(lab(L[0]), y + sh2 + 8, 130 + 90 - 20, 260, 28, 800, I));
      if (L[1]) o.push(figT(lab(L[1]), y + sh2 + 8, 560 + 90 - 20, 260, 28, 800, A));
      return { items: o, h: sh2 + (L.length ? 46 : 0) };
    }
    if (ty === 'ui' || ty === 'collage') {
      var col = ty === 'collage', cw4 = col ? 560 : 800, cl = col ? 430 : 140, rows4 = [].concat(f.rows || []).slice(0, 3), RH = col ? 86 : 104, HH = f.title ? 74 : 20, cH4 = HH + rows4.length * RH + 20, cy4 = y + (col ? 40 : 60), tl4 = /[A-Za-z]/.test((f.title || '') + JSON.stringify(rows4)), G = BC.gold || '#E8C766', TE = BC.teal || '#1B7F5A';
      var paper = f.paper || (col ? '' : 'grid'), pv = '';
      if (paper === 'grid') { pv = '<g transform="rotate(-2 450 ' + (cH4 / 2 + 60) + ')"><rect x="60" y="30" width="780" height="' + (cH4 + 80) + '" fill="#F4F3EF"/>'; for (var gx = 60; gx <= 840; gx += 26) pv += '<path d="M' + gx + ',30 V' + (cH4 + 110) + '" stroke="#DADAD5" stroke-width="1.5"/>'; for (var gy2 = 30; gy2 <= cH4 + 110; gy2 += 26) pv += '<path d="M60,' + gy2 + ' H840" stroke="#DADAD5" stroke-width="1.5"/>'; pv += '</g>'; }
      if (paper === 'lines') { pv = '<g transform="rotate(-1.5 450 ' + (cH4 / 2 + 60) + ')"><rect x="40" y="10" width="820" height="' + (cH4 + 150) + '" fill="#FFFFFF"/>'; for (var ly2 = 50; ly2 <= cH4 + 150; ly2 += 34) pv += '<path d="M40,' + ly2 + ' H860" stroke="#C9D6E8" stroke-width="2"/>'; pv += '<path d="M780,10 V' + (cH4 + 160) + '" stroke="#E6A3A3" stroke-width="2.5"/></g>'; }
      if (paper === 'blob') pv = '<ellipse cx="420" cy="' + (cH4 / 2 + 70) + '" rx="380" ry="' + (cH4 / 2 + 70) + '" fill="' + G + '" fill-opacity=".45"/>';
      if (pv) o.push(figV(y, 90, 900, cH4 + 170, pv));
      var card = '<rect x="6" y="8" width="' + (cw4 - 8) + '" height="' + (cH4 - 6) + '" rx="12" fill="#000" fill-opacity=".10"/><rect x="0" y="0" width="' + (cw4 - 8) + '" height="' + (cH4 - 8) + '" rx="12" fill="#FFFFFF" stroke="#D8D8D3" stroke-width="2"/>';
      rows4.forEach(function (r, i) { var ry2 = HH + i * RH; if (i) card += '<path d="M24,' + ry2 + ' H' + (cw4 - 32) + '" stroke="#ECECE8" stroke-width="2"/>';
        var ix = tl4 ? 26 : cw4 - 74, icn = FIG_ICON[r.ic] || FIG_ICON.dotc; card += '<g transform="translate(' + ix + ',' + (ry2 + RH / 2 - 20) + ')">' + icn(I, 40, 40) + '</g>';
        var ex = tl4 ? cw4 - 86 : 22, mid2 = ry2 + RH / 2;
        if (r.end === 'toggle') card += '<rect x="' + (ex - 8) + '" y="' + (mid2 - 20) + '" width="72" height="40" rx="20" fill="' + I + '"/><circle cx="' + (ex + 44) + '" cy="' + mid2 + '" r="15" fill="#FFFFFF"/>';
        if (r.end === 'check') card += '<circle cx="' + (ex + 28) + '" cy="' + mid2 + '" r="22" fill="' + TE + '"/><path d="M' + (ex + 17) + ',' + mid2 + ' l8,8 l14,-16" stroke="#FFFFFF" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>';
        if (r.end === 'chev') card += '<path d="M' + (ex + 24) + ',' + (mid2 - 14) + (tl4 ? ' l14,14 l-14,14' : ' l-14,14 l14,14') + '" stroke="#9A9A95" stroke-width="4" fill="none" stroke-linecap="round"/>';
      });
      o.push(figV(cy4, cl, cw4, cH4 + 4, card));
      if (f.title) o.push({ t: 't', text: f.title, top: cy4 + 22, left: cl + 26, width: cw4 - 60, size: col ? 24 : 28, weight: 800, color: I, dir: tl4 ? 'ltr' : 'rtl', align: tl4 ? 'left' : 'right' });
      rows4.forEach(function (r, i) { var ry3 = cy4 + HH + i * RH, tx0 = tl4 ? cl + 86 : cl + 110, tw = cw4 - 200;
        o.push({ t: 't', text: r.t, top: ry3 + (r.d ? RH / 2 - 34 : RH / 2 - 19), left: tx0, width: tw, size: col ? 26 : 30, weight: 700, color: I, dir: tl4 ? 'ltr' : 'rtl', align: tl4 ? 'left' : 'right' });
        if (r.d) o.push({ t: 't', text: r.d, top: ry3 + RH / 2 + 4, left: tx0, width: tw, size: col ? 19 : 22, weight: 500, color: M, dir: tl4 ? 'ltr' : 'rtl', align: tl4 ? 'left' : 'right' });
        if (r.end === 'mark') { var mt = r.mark || 'Log out', mx = tl4 ? cl + cw4 - 190 : cl + 30; o.push(figV(ry3 + RH / 2 - 44, mx - 20, 200, 88, '<ellipse cx="100" cy="44" rx="94" ry="38" stroke="#D93A2B" stroke-width="4" fill="none" transform="rotate(-6 100 44)"/>')); o.push({ t: 't', text: mt, top: ry3 + RH / 2 - 20, left: mx, width: 160, size: 26, weight: 700, color: '#D93A2B', dir: 'ltr', align: 'center' }); }
      });
      [].concat(f.deco || []).forEach(function (d) {
        if (d === 'tape') o.push(figV(cy4 - 26, cl + cw4 / 2 - 90, 180, 52, '<rect x="6" y="6" width="168" height="40" fill="' + G + '" fill-opacity=".75" transform="rotate(-3 90 26)"/>'));
        if (d === 'pin') o.push(figV(cy4 - 60, cl + cw4 / 2 - 30, 60, 90, '<path d="M30,40 V86" stroke="#8A8A85" stroke-width="4"/><circle cx="30" cy="28" r="24" fill="' + A + '"/><circle cx="22" cy="20" r="7" fill="#FFFFFF" fill-opacity=".5"/>'));
        if (d === 'clip') o.push(figV(cy4 - 50, cl + cw4 - 70, 50, 130, '<path d="M14,120 V22 a12,12 0 0 1 24,0 V104 a7,7 0 0 1 -14,0 V34" stroke="#9A9A95" stroke-width="5" fill="none" stroke-linecap="round"/>'));
        if (d === 'star') o.push(figV(cy4 + cH4 + 10, 110, 110, 110, '<path d="M55,8 L68,42 L104,44 L76,66 L86,102 L55,82 L24,102 L34,66 L6,44 L42,42 Z" stroke="' + A + '" stroke-width="4" fill="none" stroke-linejoin="round"/>'));
        if (d === 'check') o.push(figV(cy4 + cH4 + 10, 700, 200, 120, '<path d="M10,60 L70,110 L190,10" stroke="' + TE + '" stroke-width="10" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'));
      });
      if (col) {
        var src2 = (typeof PHOTOS === 'object' && (PHOTOS[f.photo] || PHOTOS['point-you'] || PHOTOS[Object.keys(PHOTOS)[0]])) || (typeof COVER_IMG !== 'undefined' ? COVER_IMG : '');
        o.push(figV(y, 90, 400, 460, '<rect x="6" y="8" width="388" height="448" fill="#000" fill-opacity=".12"/><rect width="388" height="448" fill="#FFFFFF"/>'));
        o.push({ t: 'm', top: y + 18, left: 108, width: 352, height: 360, src: src2, rad: 0, pos: 'center 20%' });
        o.push(figV(cy4 + cH4 + 30, 700, 240, 230, '<rect x="10" y="10" width="220" height="210" fill="' + G + '" transform="rotate(4 120 115)"/>'));
        o.push(figV(cy4 + cH4 + 60, 740, 160, 160, '<rect x="4" y="4" width="152" height="152" rx="36" fill="' + A + '"/>' + FIG_ICON.camera('#FFFFFF', 160, 160)));
        return { items: o, h: Math.max(460, cy4 + cH4 + 290 - y) };
      }
      return { items: o, h: cy4 - y + cH4 + ((f.deco || []).some(function (d) { return d === 'star' || d === 'check'; }) ? 130 : 40) };
    }
    /* زر بالأكسنت (حبّة متدرجة) في وسط الشريحة: «ولم يشترِها أحد» · «ماذا يحتاج جمهوري؟» · «اكتب «كلمة» في التعليقات» */
    if (ty === 'pillbtn') {
      var pt0 = String(f.t || L[0] || ''), pw = Math.min(900, Math.max(360, pt0.length * 26 + 120)), pg = 'pb' + Math.round(Math.random() * 1e6);
      o.push(figV(y, 540 - pw / 2, pw, 96, '<defs><linearGradient id="' + pg + '" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="' + A + '" stop-opacity=".82"/><stop offset="1" stop-color="' + A + '"/></linearGradient></defs><rect x="2" y="6" width="' + (pw - 4) + '" height="86" rx="43" fill="#000" fill-opacity=".25"/><rect x="0" y="0" width="' + pw + '" height="88" rx="44" fill="url(#' + pg + ')"/>'));
      var t0 = figT(pt0, y + 20, 540 - pw / 2 + 30, pw - 60, 40, 800, '#FFFFFF'); t0._fc = 1; o.push(t0);
      return { items: o, h: 100 };
    }
    /* حبّتان: المختارة ممتلئة بالأكسنت والأخرى بإطار («أنت تقود» / «وهو يساعد») */
    if (ty === 'choice') {
      var ca = String(f.a || L[0] || ''), cb = String(f.b || L[1] || ''), cw2 = 380;
      o.push(figV(y, 540, cw2, 90, '<rect x="0" y="0" width="' + cw2 + '" height="90" rx="45" fill="' + A + '"/>'));
      o.push(figV(y, 540 - cw2 - 24, cw2, 90, '<rect x="2" y="2" width="' + (cw2 - 4) + '" height="86" rx="43" fill="#FFFFFF" fill-opacity=".1" stroke="#FFFFFF" stroke-opacity=".75" stroke-width="3"/>'));
      var ta = figT(ca, y + 20, 560, cw2 - 40, 38, 800, '#FFFFFF'), tb = figT(cb, y + 20, 540 - cw2 - 4, cw2 - 40, 38, 700, '#FFFFFF'); ta._fc = tb._fc = 1; o.push(ta, tb);
      return { items: o, h: 100 };
    }
    /* أربع حبّات بيضاء في عمودين، لكل واحدة نقطة بالأكسنت (أنواع المنتج) */
    if (ty === 'chips') {
      var nC = Math.min(6, L.length), cwc = 430, chc = 90;
      L.slice(0, nC).forEach(function (x, i) { var rr = Math.floor(i / 2), jj = i % 2, lx = jj ? 540 - 20 - cwc : 560, ty2 = y + rr * (chc + 22);
        o.push(figV(ty2, lx, cwc, chc, '<rect x="0" y="0" width="' + cwc + '" height="' + chc + '" rx="22" fill="#FFFFFF"/><rect x="0.5" y="0.5" width="' + (cwc - 1) + '" height="' + (chc - 1) + '" rx="21.5" fill="none" stroke="#000" stroke-opacity=".06"/><circle cx="' + (cwc - 34) + '" cy="' + chc / 2 + '" r="8" fill="' + A + '"/>'));
        var tc = figT(lab(x), ty2 + 22, lx + 30, cwc - 70, 34, 800, '#1C1C1C'); tc._fc = 1; tc.align = 'center'; o.push(tc); });
      var rowsC = Math.ceil(nC / 2);
      return { items: o, h: rowsC * (chc + 22) };
    }
    /* سطر خطوات بأسهم بالأكسنت: يستخرج ← يرتّب ← يجمع */
    if (ty === 'flowline') {
      var fl = L.map(lab).join('  [←]  ');
      var tf = figT(fl, y, 90, 900, 34, 700, '#FFFFFF'); tf._fc = 1; o.push(tf);
      return { items: o, h: 60 };
    }
    /* مقارنة «القديم / الجديد»: حبّتان فوق عمودين، خط فاصل في المنتصف، أيقونة خطية لكل عمود ونص تحتها (القديم يمين) */
    if (ty === 'oldnew') {
      var cwn = 440, xr = 1010 - cwn, xl = 70, ph = 78, la = f.la || 'الطريقة القديمة', lb = f.lb || 'الطريقة الجديدة', isz = 170, tsz = f.size || 44;
      var ta0 = String(f.a || lab(L[0]) || ''), tb0 = String(f.b || lab(L[1]) || '');
      var hA = typeof th === 'function' ? th(ta0, tsz, cwn - 20) : 200, hB = typeof th === 'function' ? th(tb0, tsz, cwn - 20) : 200, hT = ph + 40 + isz + 40 + Math.max(hA, hB);
      [xr, xl].forEach(function (x0, j) {
        o.push(figV(y, x0 + 10, cwn - 20, ph, '<rect x="0" y="0" width="' + (cwn - 20) + '" height="' + ph + '" rx="' + ph / 2 + '" fill="' + A + '" fill-opacity=".28"/>'));
        var tp = figT(j ? lb : la, y + 8, x0 + 20, cwn - 40, 42, 400, I); tp.font = ED.disp || tp.font; tp._fc = 1; o.push(tp);
        var ic = FIG_ICON[(j ? f.ib : f.ia) || (j ? 'growth' : 'note')] || FIG_ICON.note;
        o.push(figV(y + ph + 40, x0 + (cwn - isz) / 2, isz, isz, ic(A, isz, isz)));
        var tt = figT(j ? tb0 : ta0, y + ph + 40 + isz + 40, x0 + 10, cwn - 20, tsz, 400, I); tt._fc = 1; o.push(tt);
      });
      o.push(figV(y - 10, 539, 2, hT + 20, '<rect width="2" height="' + (hT + 20) + '" fill="' + I + '" fill-opacity=".55"/>'));
      return { items: o, h: hT };
    }
    /* شريط «مقابل»: خطان وحبّة في الوسط، ثم سطر العنوان الثاني كبيراً، ثم أيقونتان بينهما سهم (الغلاف) */
    if (ty === 'vsbar') {
      var vt = String(f.t || 'مقابل'), vw = Math.max(150, vt.length * 30 + 70), out = [];
      o.push(figV(y + 30, 110, 860, 6, '<rect width="860" height="6" rx="3" fill="' + A + '"/>'));
      o.push(figV(y, 540 - vw / 2 - 20, vw + 40, 66, '<rect x="0" y="0" width="' + (vw + 40) + '" height="66" fill="' + (P0 && P0.bg || '#F8F7F4') + '"/><rect x="20" y="0" width="' + vw + '" height="66" rx="33" fill="' + A + '"/>'));
      var tv = figT(vt, y + 8, 540 - vw / 2, vw, 36, 800, '#FFFFFF'); tv._fc = 1; o.push(tv);
      var yb = y + 100;
      if (f.b) { var t2 = figT(f.b, yb, 40, 1000, f.size || 150, 400, I); t2.font = ED.disp || t2.font; t2._fc = 1; o.push(t2); yb += Math.round((f.size || 150) * 1.25) + 50; }
      if (f.ia && f.ib) { var s9 = 170;
        o.push(figV(yb, 990 - 250 - s9 / 2 - 60, s9, s9, (FIG_ICON[f.ia] || FIG_ICON.note)(A, s9, s9)));
        o.push(figV(yb + s9 / 2 - 40, 500, 80, 80, FIG_ICON.arrowl(A, 80, 80)));
        o.push(figV(yb, 250 + 60 - s9 / 2 + 30, s9, s9, (FIG_ICON[f.ib] || FIG_ICON.note)(A, s9, s9)));
        yb += s9; }
      return { items: o, h: yb - y };
    }
    /* كلمة التعليق داخل مستطيل مظلَّل بالأكسنت وسط سطر الدعوة */
    if (ty === 'kwbox') {
      var kw = String(f.kw || 'احفظه'), pre = String(f.pre || 'اكتب'), post = String(f.post || 'في التعليقات'), ks = f.size || 54;
      var wk = typeof mw === 'function' ? mw(kw, ks) : kw.length * ks * 0.55, wp = typeof mw === 'function' ? mw(pre, ks) : pre.length * ks * 0.5, wq = typeof mw === 'function' ? mw(post, ks) : post.length * ks * 0.5, gap = 14, tot = wp + wk + 40 + wq + gap * 2, x1 = 540 + tot / 2;
      var tP = figT(pre, y + 8, x1 - wp - 4, wp + 8, ks, 800, I, 'left'); tP.dir = 'ltr'; /* محاذاة يسار: تلاصق الكلمة المظلّلة مهما كان عرض الخط */ tP.font = ED.disp || tP.font; tP._fc = 1;
      var bx = x1 - wp - gap - wk - 40; o.push(figV(y, bx, wk + 40, ks * 1.5, '<rect width="' + (wk + 40) + '" height="' + ks * 1.5 + '" rx="8" fill="' + A + '" fill-opacity=".3"/>'));
      var tK = figT(kw, y + 8, bx, wk + 40, ks, 900, I); tK.font = ED.disp || tK.font; tK._fc = 1;
      var tQ = figT(post, y + 8, bx - gap - wq - 4, wq + 8, ks, 800, I, 'right'); tQ.font = ED.disp || tQ.font; tQ._fc = 1;
      o.push(tP, tK, tQ);
      return { items: o, h: ks * 1.6 };
    }
    /* عمودان «للمبتدئين / للمحترفين»: عمود قصير وآخر طويل بقمة مستديرة، فوق كل عمود تسمية بخط يد وتحتها خط متموّج، وأيقونة داخل العمود، وخط أرضي، واسم الأداة تحته */
    if (ty === 'bars2') {
      var bw = 260, hS = f.hs || 250, hT2 = f.ht || 440, cB = 740, cP = 340, lblH = 84, base = y + lblH + 30 + hT2, nB = String(f.a || lab(L[0]) || ''), nP = String(f.b || lab(L[1]) || '');
      var sq = function (w0, c0) { var d = 'M4 10'; for (var q = 1; q <= 6; q++) d += ' Q' + ((q - 0.5) * w0 / 6) + ' ' + (q % 2 ? 2 : 18) + ' ' + (q * w0 / 6) + ' 10'; return '<path d="' + d + '" stroke="' + c0 + '" stroke-width="5" fill="none" stroke-linecap="round"/>'; };
      var bar = function (cx, h0, fill, icn, icc, lab0, lc, nm) {
        var x0 = cx - bw / 2, top = base - h0;
        o.push(figV(top, x0, bw, h0, '<path d="M0 ' + h0 + 'V' + bw / 2 + 'A' + bw / 2 + ' ' + bw / 2 + ' 0 0 1 ' + bw + ' ' + bw / 2 + 'V' + h0 + 'Z" fill="' + fill + '"/>'));
        var is = 120; o.push(figV(top + Math.min(h0 * 0.42, 190) - is / 2 + 20, cx - is / 2, is, is, (FIG_ICON[icn] || FIG_ICON.note)(icc, is, is)));
        var tl = figT(lab0, top - lblH - 14, cx - 220, 440, 60, 700, I); tl.font = 'Aref Ruqaa'; tl._fc = 1; o.push(tl);
        o.push(figV(top - 34, cx - 130, 260, 22, sq(252, lc)));
        var tn = figT(nm, base + 18, cx - 240, 480, 46, 700, I); tn.font = ED.disp || tn.font; tn._fc = 1; o.push(tn);
        o.push(figV(base + 88, cx - 120, 240, 22, sq(232, lc)));
      };
      bar(cB, hS, (P0 && P0.barA) || I, f.ia || 'note', '#FFFFFF', f.la || 'للمبتدئين', BC.orange || A, nB);
      bar(cP, hT2, A, f.ib || 'growth', I, f.lb || 'للمحترفين', BC.teal || I, nP);
      o.push(figV(base - 2, 110, 860, 5, '<rect width="860" height="5" rx="2" fill="' + I + '"/>'));
      return { items: o, h: base + 115 - y };
    }
    /* 9 ديسمبر 2026: المشاهد الشارحة المتحركة (motion/carousel-scenes.js): الصورة الثابتة = آخر إطار، والفيديو يحرّكها */
    if (ty === 'scene') {
      if (!window.SC || !SC.scenes[f.name]) return null;
      var so = {}; Object.keys(f).forEach(function (k) { if (k !== 'type') so[k] = f[k]; });
      so.c = { ink: I, acc: A, bg: (P0 && P0.bg) || '#F8F7F4', mut: M, paper: B2 };
      var sz = SC.size(f.name, so), sw = Math.min(1080, f.w || (f.place === 'top' ? 1000 : 900)), sh = Math.round(sw * sz[1] / sz[0]);
      var img = SC.still(f.name, so, so.c); if (!img) return null;
      var sv = figV(y, 540 - sw / 2, sw, sh, '<image href="' + img + '" width="' + sw + '" height="' + sh + '"/>'); sv.scene = so; o.push(sv);
      return { items: o, h: sh, anim: 1 };
    }
    if (ty === 'compass') return null;
    if (ty === 'sticker') {
      var G2 = BC.gold || '#E8C766', sv2 = '<ellipse cx="450" cy="200" rx="260" ry="190" fill="' + G2 + '" fill-opacity=".55"/><g transform="rotate(-6 450 190)"><rect x="330" y="70" width="240" height="240" rx="18" fill="#FFFFFF"/><rect x="348" y="88" width="204" height="204" rx="44" fill="' + A + '"/><g transform="translate(350,90)">' + FIG_ICON.camera('#FFFFFF', 200, 200) + '</g><rect x="390" y="50" width="120" height="40" fill="' + G2 + '" fill-opacity=".8"/></g>';
      if (f.stamp) sv2 += '<g transform="rotate(-8 600 330)"><rect x="520" y="290" width="200" height="84" fill="#FFFFFF" fill-opacity=".6" stroke="#D93A2B" stroke-width="5"/></g>';
      o.push(figV(y, 90, 900, 400, sv2));
      if (f.stamp) { var stp = figT(f.stamp, y + 302, 610 + 0, 200, 44, 800, '#D93A2B'); stp.rot = -8; o.push(stp); }
      return { items: o, h: 400 };
    }
    /* فروع من نقطة: خط يدخل من حافة الشريحة اليسرى (يكمل خيط الغلاف) إلى نقطة، ومنها أغصان رفيعة إلى بنود بنقاط صغيرة */
    if (ty === 'branches') {
      var nB = Math.min(7, L.length) || 1, bh2 = Math.max(440, nB * 96), hx2 = 230, hy2 = Math.round(bh2 / 2), svgB = '', gp = bh2 / nB;
      svgB += '<path d="M0,' + hy2 + ' H' + hx2 + '" stroke="' + A + '" stroke-width="3"/><circle cx="' + hx2 + '" cy="' + hy2 + '" r="17" fill="' + A + '"/>';
      L.slice(0, nB).forEach(function (x, i) {
        var ey = Math.round(gp * i + gp / 2), ex = hx2 + 60 + Math.round(150 * Math.sin(Math.PI * (i + 0.5) / nB));
        svgB += '<path d="M' + hx2 + ',' + hy2 + ' L' + ex + ',' + ey + '" stroke="' + A + '" stroke-width="2.6"/><circle cx="' + ex + '" cy="' + ey + '" r="8" fill="' + A + '"/>';
        var lw2 = Math.min(1040 - ex - 22, Math.round((typeof mw === 'function' ? mw(lab(x), 48) : lab(x).length * 26)) + 24), tb = figT(lab(x), y + ey - 34, ex + 22, lw2, 48, 500, I, 'right'); tb.font = ED.disp || tb.font; o.push(tb);
      });
      o.unshift(figV(y, 0, 1080, bh2, svgB));
      return { items: o, h: bh2 };
    }
    if (ty === 'week') {
      var D = f.days || ['السبت', 'الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة'], cw2 = (900 - 6 * 10) / 7, on2 = f.on == null ? 3 : f.on;
      D.slice(0, 7).forEach(function (d, i) {
        var left = 990 - (i + 1) * cw2 - i * 10, hi = i === on2;
        o.push(figT(d, y, left - 6, cw2 + 12, 24, hi ? 800 : 500, hi ? A : M));
        o.push(figV(y + 44, left, cw2, 96, '<rect width="' + cw2 + '" height="96" fill="' + (hi ? A : B2) + '"/>'));
        if (hi && f.label) o.push(figT(f.label, y + 70, left, cw2, 30, 800, I));
      });
      var opts = [].concat(f.opts || []).slice(0, 3), ow = (900 - 2 * 20) / 3, oy = y + 170, ics = ['x', 'clock', 'swap'];
      opts.forEach(function (x, i) {
        var left = 990 - (i + 1) * ow - i * 20, ik = (x && x.i) || ics[i];
        o.push(figV(oy, left, ow, 190, '<rect x="2" y="2" width="' + (ow - 4) + '" height="186" stroke="' + H + '" stroke-width="3"/><g transform="translate(' + (ow / 2 - 36) + ',18)">' + (FIG_ICON[ik] ? FIG_ICON[ik](i === 0 ? A : I, 72, 72) : '') + '</g>'));
        o.push(figT(lab(x), oy + 108, left + 12, ow - 24, 30, 800, I));
      });
      return { items: o, h: opts.length ? 170 + 190 : 140 };
    }
    return null;
  }
  function figAdd(r, sp, P0) {
    var f = sp && sp.fig; if (!f || !f.type || !r || !r.items) return;
    var it = r.items, bot = 0;
    it.forEach(function (o) { if (o.top >= 1200 || o.top < 180) return; var b = o.t === 't' ? o.top + (typeof th === 'function' ? th(o.text, o.size, o.width) : o.size * 1.4) : o.top + (o.height || 0); if (b > bot) bot = b; });
    /* 20 ديسمبر 2026: "place": "top" — الرسم أو المشهد أولاً في أعلى الشريحة والنص تحته، فتتغير هيئة الشريحة حسب الفكرة لا حسب الستايل */
    if (f.place === 'top') {
      var tT = 1e9, tB = 0;
      it.forEach(function (o) { if (o.top >= 1200 || o.top < 180) return; var b = o.t === 't' ? o.top + (typeof th === 'function' ? th(o.text, o.size, o.width) : o.size * 1.4) : o.top + (o.height || 0); if (o.top < tT) tT = o.top; if (b > tB) tB = b; });
      if (tT === 1e9) { tT = 200; tB = 200; }
      var fy = Math.max(170, tT - 10), rt = figBuild(f, fy, P0); if (!rt) return;
      var fbot = function () { var m = fy + rt.h; rt.items.forEach(function (o) { var e = o.t === 't' ? o.top + (typeof th === 'function' ? th(o.text, o.size, o.width) : o.size * 1.4) : o.top + (o.height || 0); if (e > m) m = e; }); return m; };
      rt.h = Math.round(fbot() - fy); /* التسميات تحت الرسم تُحسب في ارتفاعه */
      if (rt.anim && !r.anim) r.anim = 'build';
      var tb = tB - tT, gap = 44, avail = 1190 - fy;
      if (rt.h + gap + tb > avail) { /* الرسم يُصغَّر أولاً حتى 60%، ثم النص حتى 75% */
        var kf = Math.max(0.6, (avail - gap - tb * 0.75) / rt.h);
        if (kf < 1) rt.items.forEach(function (o) {
          o.top = Math.round(fy + (o.top - fy) * kf); o.left = Math.round(540 + (o.left - 540) * kf); o.width = Math.round(o.width * kf);
          if (o.t === 't') o.size = Math.round(o.size * kf);
          else if (o.height) { o.height = Math.round(o.height * kf); if (o.svg) o.svg = o.svg.replace(/^<svg([^>]*?) width="[\d.]+" height="[\d.]+"/, '<svg$1 width="' + o.width + '" height="' + o.height + '"'); }
        });
        rt.h = Math.round(fbot() - fy);
      }
      var ty0 = fy + rt.h + gap, kt = tb > 0 ? Math.max(0.75, Math.min(1, (1190 - ty0) / tb)) : 1;
      it.forEach(function (o) { if (o.top >= 1200 || o.top < 180) return; o.top = Math.round(ty0 + (o.top - tT) * kt);
        if (kt < 1) { if (o.t === 't') o.size = Math.round(o.size * kt); else if (o.height && o.t !== 'r') o.height = Math.round(o.height * kt); } });
      rt.items.forEach(function (o, i) { o._sub = 20 + i; o._fx = o._fx || 'pop'; });
      r.items = rt.items.concat(it);
      return;
    }
    var y = Math.round(Math.max(bot + 56, 420)), res = figBuild(f, y, P0); if (!res) return;
    if (res.anim && !r.anim) r.anim = 'build'; /* المشهد المتحرك يُصدَّر فيديو */
    var SPl = (typeof US === 'object' && typeof TPL === 'object' && US[TPL.user]) || {};
    if (SPl.post && SPl.post.plain) { res.items.forEach(function (o, i) { o._sub = 20 + i; o._fx = o._fx || 'pop'; }); r.items = it.concat(res.items); return; } /* plain يرتّب ويصغّر بنفسه */
    if (res.h > 1190 - y) { /* النص أولاً يُضغط قليلاً ليأخذ الرسم مساحته */
      var c = Math.max(0.78, (1190 - res.h - 56 - 190) / Math.max(1, bot - 190));
      if (c < 1) {
        it.forEach(function (o) { if (o.top >= 1200 || o.top < 180) return; o.top = Math.round(190 + (o.top - 190) * c);
          if (o.t === 't') o.size = Math.round(o.size * c); else if (o.height && o.t !== 'r') o.height = Math.round(o.height * c);
          if (o.t !== 'r' && o.width < 880) { o.left = Math.round(990 - (990 - o.left) * c); o.width = Math.round(o.width * c); } });
        bot = 0; it.forEach(function (o) { if (o.top >= 1200 || o.top < 180) return; var b = o.t === 't' ? o.top + (typeof th === 'function' ? th(o.text, o.size, o.width) : o.size * 1.4) : o.top + (o.height || 0); if (b > bot) bot = b; });
        y = Math.round(Math.max(bot + 48, 400)); res = figBuild(f, y, P0);
      }
    }
    var free = 1190 - y; if (res.h < free) { var dy = Math.round((free - res.h) * 0.35); res.items.forEach(function (o) { o.top += dy; }); }
    else if (res.h > free) { /* الرسم أطول من المساحة: يُصغَّر كله حول منتصف الشريحة */
      var kk = Math.max(0.55, free / res.h);
      res.items.forEach(function (o) {
        o.top = Math.round(y + (o.top - y) * kk); o.left = Math.round(540 + (o.left - 540) * kk); o.width = Math.round(o.width * kk);
        if (o.t === 't') o.size = Math.round(o.size * kk);
        else if (o.height) { o.height = Math.round(o.height * kk); if (o.svg) o.svg = o.svg.replace(/^<svg([^>]*?) width="[\d.]+" height="[\d.]+"/, '<svg$1 width="' + o.width + '" height="' + o.height + '"'); }
      });
    }
    res.items.forEach(function (o, i) { o._sub = 20 + i; o._fx = o._fx || 'pop'; });
    r.items = it.concat(res.items);
  }
  /* إبراز «قلم التحديد»: الكلمة بين [ ] بخلفية مظلَّلة مائلة قليلاً ولون النص نفسه (o.mk = لون الخلفية) */
  (function () {
    if (typeof el !== 'function' || typeof setBoxText !== 'function') return;
    var paint = function (n) { var c = n.dataset.mk; if (!c) return; [].forEach.call(n.querySelectorAll('.hl'), function (sp) { sp.style.background = c; sp.style.color = n.style.color || 'inherit'; sp.style.borderRadius = '.06em'; sp.style.padding = '0 .12em .04em'; sp.style.display = 'inline-block'; sp.style.lineHeight = '1.05'; sp.style.transform = 'rotate(-1.2deg)'; sp.className = 'hl mk'; }); };
    var _sbt = setBoxText; setBoxText = function (n, t) { _sbt(n, t); paint(n); };
    var _el = el; el = function (o) { var d = _el(o); if (o && o.mk && d && d.dataset) { d.dataset.mk = o.mk; paint(d); } return d; };
  })();
  if (typeof tplPost === 'function') {
    var _post = tplPost;
    tplPost = function (r, sp, toned) {
      r = _post(r, sp, toned); var s = US[TPL.user]; ED.disp = (s && s.font && s.font.display) || null; figAdd(r, sp, s && s.palette); if (!s || !r) return r;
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
      /* الرقم داخل بطاقة بالأكسنت ملصقة بشريط لاصق مائل، والرقم أبيض */
      if (NS === 'note' && k === 'estat') {
        it = it.filter(function (o) { return !(o.t === 'r' && ((o.height <= 2 && o.width >= 800) || (o.height === 6 && o.width === 120))); });
        it.forEach(function (o) {
          if (o.t === 'v' && o._fx === 'pop' && /<text/.test(o.svg || '')) {
            var P2 = 40, W = o.width, H = o.height + P2 * 2, inner = (o.svg.match(/<text[\s\S]*?<\/text>/) || [''])[0], wh = (s.palette || {}).pillInk || '#FFFFFF';
            inner = inner.replace(/ x="\d+"/, ' x="' + W / 2 + '"').replace(/text-anchor="end"/, 'text-anchor="middle"').replace(/ y="(\d+)"/, function (m, y) { return ' y="' + (+y + P2) + '"'; }).replace(/font-family="Cairo, sans-serif"/, 'font-family="' + disp + ', sans-serif"');
            o.svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '"><g transform="rotate(-1.6 ' + W / 2 + ' ' + H / 2 + ')"><rect x="8" y="22" width="' + (W - 16) + '" height="' + (H - 30) + '" rx="10" fill="' + ED.acc + '"/><g fill="' + wh + '" stroke="none">' + inner + '</g><rect x="' + (W / 2 - 80) + '" y="4" width="160" height="40" fill="' + (BC.gold || '#F2C14E') + '" fill-opacity=".9" transform="rotate(-3 ' + W / 2 + ' 24)"/></g></svg>';
            o.top -= P2; o.height = H;
          }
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
      /* القائمة بطاقات مكدّسة: كل بند في بطاقة بظل، البطاقات تتناوب إزاحةً ولوناً، والرقم داخل دائرة بالأكسنت */
      if (P.rows === 'cards' && k === 'erows') {
        it = it.filter(function (o) { return !(o.t === 'r' && (o._fx === 'fade' || (o._sub === 0 && o.height === 3 && o.width === 900))); });
        var subs = {}, cards = [], C1 = (s.palette || {}).paper || '#FFF7EC', C2 = '#FFFFFF';
        it.forEach(function (o) { if (o._sub > 0 && o.t === 't') (subs[o._sub] = subs[o._sub] || []).push(o); });
        Object.keys(subs).forEach(function (kk) {
          var g = subs[kk], i = +kk - 1, num = g.filter(function (o) { return o.dir === 'ltr'; })[0], tx2 = g.filter(function (o) { return o.dir !== 'ltr'; });
          if (!tx2.length) return;
          var top = Math.min.apply(null, tx2.map(function (o) { return o.top; })) - 30;
          var bot = Math.max.apply(null, tx2.map(function (o) { return o.top + (typeof th === 'function' ? th(o.text, o.size, o.width) : o.size * 1.4); })) + 26;
          var L = i % 2 ? 130 : 70, W = 880, H = Math.round(bot - top), D = 74, bg = i % 2 ? C2 : C1;
          cards.push({ t: 'v', top: top, left: L, width: W + 10, height: H + 10, _sub: +kk, _fx: 'left', svg: '<svg xmlns="http://www.w3.org/2000/svg" width="' + (W + 10) + '" height="' + (H + 10) + '"><rect x="8" y="9" width="' + (W - 2) + '" height="' + (H - 2) + '" rx="10" fill="#000" fill-opacity=".10"/><rect x="0" y="0" width="' + W + '" height="' + H + '" rx="10" fill="' + bg + '"/></svg>' });
          var cy = Math.round(top + H / 2 - D / 2), cx = L + W - 40 - D;
          cards.push({ t: 'v', top: cy, left: cx, width: D, height: D, _sub: +kk, _fx: 'pop', svg: '<svg xmlns="http://www.w3.org/2000/svg" width="' + D + '" height="' + D + '"><circle cx="' + D / 2 + '" cy="' + D / 2 + '" r="' + (D / 2) + '" fill="' + ED.acc + '"/></svg>' });
          if (num) { num.text = String(+num.text); num.size = 40; num.color = (s.palette || {}).pillInk || '#FFFFFF'; num.font = disp; num.left = cx; num.width = D; num.align = 'center'; num.top = cy + Math.round((D - 40 * 1.32) / 2); }
          tx2.forEach(function (o) { o.left = L + 40; o.width = W - D - 120; });
        });
        it = cards.concat(it);
      }
      /* خط تمييز بالأكسنت خفيف تحت آخر سطر من العنوان */
      if (P.titleMark === 'under' && k === 'erows') {
        var tt2 = it.filter(function (o) { return o.t === 't' && o._sub === 0 && o.size >= 50 && o.dir !== 'ltr'; })[0];
        if (tt2) { tt2.pill = 0; tt2.hlc = ED.ink; var hh = typeof th === 'function' ? th(tt2.text, tt2.size, tt2.width) : tt2.size * 1.4, mh = Math.round(tt2.size * 0.28), mw2 = Math.min(tt2.width, Math.round((typeof mw === 'function' ? mw(String(tt2.text).replace(/[\[\]]/g, '').split('\n').pop(), tt2.size) : 600) * 1.02) + 30);
          var nl = typeof est === 'function' ? Math.max(1, Math.round(est(String(tt2.text).replace(/[\[\]]/g, ''), tt2.size, tt2.width))) : 1;
          it.unshift({ t: 'v', top: Math.round(tt2.top + (nl - 1) * tt2.size * 1.32 + tt2.size * 0.95), left: tt2.left + tt2.width - mw2 + 10, width: mw2, height: mh, svg: '<svg xmlns="http://www.w3.org/2000/svg" width="' + mw2 + '" height="' + mh + '"><path d="M4,' + mh * 0.55 + ' Q' + mw2 / 2 + ',' + mh * 0.2 + ' ' + (mw2 - 4) + ',' + mh * 0.45 + ' L' + (mw2 - 8) + ',' + mh * 0.95 + ' Q' + mw2 / 2 + ',' + mh * 0.7 + ' 8,' + mh + ' Z" fill="' + ED.acc + '" fill-opacity=".35"/></svg>' }); }
      }
      /* شكل تطبيق الملاحظات: شريط «‹ رجوع … تم» بأزرار صغيرة بالأكسنت، وسطر تاريخ رمادي، بدل رأس الشريحة (إلا الأغلفة) */
      if (P.chrome === 'notes' && ['ehero', 'ephoto', 'ecover', 'ncover', 'estairs'].indexOf(k) < 0) {
        it = it.filter(function (o) { return !((o.t === 'r' && o.width === 900 && o.top >= 120 && o.top <= 156 && o.height <= 5) || (o.t === 't' && o.top <= 80 && o.size <= 32 && !(o._sub > 0))); });
        var AC = ED.acc, MU = ED.mut, ic = function (x, g) { return { t: 'v', top: 58, left: x, width: 50, height: 50, svg: '<svg xmlns="http://www.w3.org/2000/svg" width="50" height="50" fill="none" stroke="' + AC + '" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="2" width="46" height="46" rx="6"/>' + g + '</svg>' }; };
        var MO = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'], dt = new Date(), hh2 = dt.getHours(), ds = dt.getDate() + ' ' + MO[dt.getMonth()] + ' ' + dt.getFullYear() + '، ' + ((hh2 % 12) || 12) + ':' + ('0' + dt.getMinutes()).slice(-2) + (hh2 < 12 ? ' ص' : ' م');
        var bk = { t: 't', text: 'رجوع ‹', top: 62, left: 690, width: 300, size: 32, weight: 600, color: AC, dir: 'rtl', align: 'right' };
        var dn = { t: 't', text: 'تم', top: 62, left: 90, width: 80, size: 32, weight: 600, color: AC, dir: 'rtl', align: 'left' };
        var dl = { t: 't', text: ds, top: 150, left: 90, width: 900, size: 24, weight: 500, color: MU, dir: 'rtl', align: 'center' };
        it = it.concat([bk, dn, dl,
          ic(190, '<circle cx="17" cy="25" r="1.6" fill="' + AC + '"/><circle cx="25" cy="25" r="1.6" fill="' + AC + '"/><circle cx="33" cy="25" r="1.6" fill="' + AC + '"/>'),
          ic(260, '<path d="M25 31 V17 M19 22 L25 16 L31 22 M17 27 V34 H33 V27"/>'),
          ic(330, '<path d="M32 30 C32 22 26 19 18 21 M22 16 L17 21 L22 26"/>'),
          ic(400, '<path d="M18 30 C18 22 24 19 32 21 M28 16 L33 21 L28 26"/>')]);
      }
      /* صندوق المثال رمادي مصمت بلا حدود */
      if (P.example === 'fill') it.forEach(function (o) { if (o.t === 'b' && o.bg === 'transparent' && o.bw === 2 && k === 'edef') { o.bg = (s.palette || {}).bg2 || '#EEF0EE'; o.bd = o.bg; o.bw = 0; o.rad = 0; } });
      /* غلاف الصورة: الصورة بكامل الشريحة وصندوق أبيض في الأسفل فيه العنوان */
      if (P.cover === 'caption' && k === 'ephoto') {
        var ph = it.filter(function (o) { return o.t === 'm' && o.top === 0; })[0];
        if (ph) {
          var PH0 = ph.height; ph.height = 1350;
          it = it.filter(function (o) { return !(o.t === 'r' && o.top === PH0 && o.height === 8); });
          var tt3 = it.filter(function (o) { return o.t === 't' && o.top >= PH0 && o.top < 1200; });
          if (tt3.length) {
            var t0 = Math.min.apply(null, tt3.map(function (o) { return o.top; })), t1 = Math.max.apply(null, tt3.map(function (o) { return o.top + (typeof th === 'function' ? th(o.text, o.size, o.width) : o.size * 1.4); })), pad = 44, bh = Math.round(t1 - t0 + pad * 2), by = 1180 - bh, dy = by + pad - t0;
            tt3.forEach(function (o) { o.top += dy; o.left = 120; o.width = 840; });
            var bx = { t: 'b', top: by, left: 70, width: 940, height: bh, bg: '#FFFFFF', bd: '#FFFFFF', rad: 0 };
            it.splice(it.indexOf(ph) + 1, 0, bx);
            it.forEach(function (o) { if (o.t === 't' && o.top >= 1220) o.color = '#FFFFFF'; });
          }
        }
      }
      /* غلاف اللافتة: العنوان الكبير داخل لوحة داكنة معلّقة بحبلين، والكلمات الملوّنة بالأكسنت مع وهج */
      if (P.cover === 'sign' && k === 'ehero') {
        var hs = it.filter(function (o) { return o.t === 't' && o.size >= 70 && o.top > 150 && o.top < 1100; });
        if (hs.length) {
          var bump = 0; hs.forEach(function (o) { var h0 = typeof th === 'function' ? th(o.text, o.size, o.width) : o.size * 1.4; o.size = Math.max(o.size, 92); o.left = 130; o.width = 820; var h1 = typeof th === 'function' ? th(o.text, o.size, o.width) : o.size * 1.4; o.top += bump; bump += Math.round(h1 - h0); });
          it.forEach(function (o) { if (hs.indexOf(o) < 0 && o.t === 't' && o.top > hs[0].top && o.top < 1200) o.top += bump + 70; });
          var st0 = Math.min.apply(null, hs.map(function (o) { return o.top; })), sb0 = Math.max.apply(null, hs.map(function (o) { return o.top + (typeof th === 'function' ? th(o.text, o.size, o.width) : o.size * 1.4); }));
          var bt = st0 - 60, bh4 = Math.round(sb0 - st0 + 120), gl = (s.glowCol || ED.acc);
          var board = { t: 'v', top: bt - 120, left: 60, width: 960, height: bh4 + 160, svg: '<svg xmlns="http://www.w3.org/2000/svg" width="960" height="' + (bh4 + 160) + '"><defs><filter id="sgw" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="22"/></filter></defs><path d="M150,128 L480,20 L810,128" fill="none" stroke="' + ED.ink + '" stroke-width="3"/><circle cx="480" cy="20" r="9" fill="' + ED.ink + '"/><rect x="40" y="130" width="880" height="' + (bh4 - 20) + '" rx="26" fill="' + gl + '" fill-opacity=".35" filter="url(#sgw)"/><rect x="30" y="120" width="900" height="' + bh4 + '" rx="26" fill="#121212" stroke="#2A2A2A" stroke-width="6"/>' + [[56, 146], [904, 146], [56, 94 + bh4], [904, 94 + bh4]].map(function (c) { return '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="6" fill="#3A3A3A"/>'; }).join('') + '</svg>' };
          it.splice(0, 0, board);
          hs.forEach(function (o) { o.color = '#F5F0E8'; o.hlc = gl; o.pill = 0; o.left = 130; o.width = 820; });
        }
      }
      /* الدعوة: عمود صورة على اليسار بخلفية أفتح، والنص والكلمة على اليمين */
      if (P.cta === 'side' && k === 'cta' && !(typeof sp === 'object' && sp && sp.fig)) {
        it = it.filter(function (o) { return !((o.t === 'b' && o.top === 680 && o.left === 90 && o.width === 360) || (o.t === 'm' && o.top === 680 && o.left === 90)); });
        var phs = s._ph || null;
        it.forEach(function (o) {
          if (o.t === 't' && o.top < 680 && o.left === 90 && o.width === 900) { o.left = 520; o.width = 470; if (o.size > 64) o.size = 64; }
          if ((o.t === 'b' && o.left === 480 && o.width === 510) || (o.t === 't' && o.left === 500 && o.width === 470)) { o.left += 40; o.width -= 40; }
        });
        var src0 = (typeof PHOTOS === 'object' && ((typeof sp === 'object' && sp && sp.photo && PHOTOS[sp.photo]) || PHOTOS['point-you'] || PHOTOS[Object.keys(PHOTOS)[0]])) || (typeof COVER_IMG !== 'undefined' ? COVER_IMG : '');
        it.splice(0, 0, { t: 'r', top: 170, left: 0, width: 470, height: 1040, bg: (s.palette || {}).bg2 || '#ECE7DD' }, { t: 'm', top: 520, left: 0, width: 470, height: 690, src: src0, rad: 0, pos: 'center 15%' });
      }
      /* الدعوة: العنوان والكلمة فوق، وصورة الشخص داخل بطاقة بالأكسنت ملصقة بشريط */
      if (P.cta === 'taped' && k === 'cta' && !(typeof sp === 'object' && sp && sp.fig)) {
        var kwt = it.filter(function (o) { return o.t === 't' && o.left === 500 && o.width === 470 && o._sub === 1; })[0];
        it = it.filter(function (o) { return !((o.t === 'b' && (o.left === 480 || (o.top === 680 && o.left === 90))) || (o.t === 'm' && o.top === 680) || (o.t === 't' && o.left === 500 && o.width === 470)); });
        var tb = 0; it.forEach(function (o) { if (o.t === 't' && o.top < 680 && o.top > 150 && o.width === 900) { var b = o.top + (typeof th === 'function' ? th(o.text, o.size, o.width) : o.size * 1.4); if (b > tb) tb = b; } });
        var yy = Math.round(tb + 20);
        /* 9 ديسمبر 2026 مساءً: بلا كلمة تعليق لا يُكتب «اكتب … في التعليقات» (العنوان يحمل الدعوة) */
        if (kwt && sp && sp.keyword) { it.push({ t: 't', text: 'اكتب ' + kwt.text + ' في التعليقات', top: yy, left: 90, width: 900, size: 44, weight: 800, color: ED.acc, dir: 'rtl', align: 'right', _sub: 1, _fx: 'pop' }); yy += 80; }
        it.forEach(function (o) { if ((o.t === 'b' || o.t === 't') && Math.abs(o.top - 1100) < 60 && o.left > 400 && o.left + o.width === 990) o.top += (yy + 40) - 1100; });
        var cy0 = yy + 140, cH = 1200 - cy0, src1 = (typeof PHOTOS === 'object' && ((sp && sp.photo && PHOTOS[sp.photo]) || PHOTOS['point-you'] || PHOTOS[Object.keys(PHOTOS)[0]])) || (typeof COVER_IMG !== 'undefined' ? COVER_IMG : '');
        if (cH > 260) it.push({ t: 'v', top: cy0, left: 150, width: 780, height: cH, svg: '<svg xmlns="http://www.w3.org/2000/svg" width="780" height="' + cH + '"><rect x="10" y="20" width="760" height="' + (cH - 20) + '" rx="10" fill="' + ED.acc + '" transform="rotate(-1.2 390 ' + cH / 2 + ')"/></svg>' },
          { t: 'm', top: cy0 + 40, left: 230, width: 620, height: cH - 40, src: src1, rad: 0, pos: (sp && sp.pos) || 'center 15%' },
          { t: 'v', top: cy0, left: 450, width: 180, height: 44, svg: '<svg xmlns="http://www.w3.org/2000/svg" width="180" height="44"><rect x="10" y="6" width="160" height="34" fill="' + (BC.gold || '#F2C14E') + '" fill-opacity=".9" transform="rotate(-3 90 22)"/></svg>' });
      }
      /* رأس بلا خطوط: رقم الخطوة صغير بخط أحادي في الزاوية («no» في الشريحة) */
      /* فصل من دليل (post.chapter): خط رفيع بعرض الشريحة بنقطة فوق أول السطر، رقم مائل كبير بالأكسنت، عنوان ثقيل، سطر تمهيد،
         تسمية صغيرة بالأكسنت، بنود بفواصل رفيعة (أو أزواج «فعل/سؤال» بلا فواصل)، وخلاصة عريضة في الأسفل تحت شَرطة قصيرة (+ شريط حفظ مع save) */
      if (P.chapter && k === 'erows' && sp) {
        var CA = ED.acc, CI = ED.ink, CHr = (s.palette || {}).hair || ED.hair || '#D8D2C6', BF = f.body || disp, cl = function (t) { t = String(t == null ? '' : t); if (typeof fixD === 'function') t = fixD(t); if (typeof applyDict === 'function') t = applyDict(t); if (typeof rtlArrows === 'function') t = rtlArrows(t); return t; };
        var TH2 = function (t, z, w) { return typeof th === 'function' ? th(String(t).replace(/[\[\]]/g, ''), z, w) : z * 1.4; };
        var foot = it.filter(function (o) { return o.top >= 1205; }), rws = (sp.items || []).slice(0, 5).map(function (x) { return typeof x === 'string' ? { t: x } : x; }), pairs = rws.some(function (x) { return x.d; });
        var take = sp.take || sp.note || '', sv = !!sp.save, tw = sv ? 760 : 900, TK = 50, tkH = take ? TH2(take, TK, tw) : 0, tkTop = 1180 - tkH;
        var build = function (Mz) {
          var o3 = [], yy = 150, TT = Math.round(84 * Mz), SB = Math.round(44 * Mz), RW = Math.round((pairs ? 46 : 44) * Mz), NB = Math.round(118 * Mz);
          o3.push({ t: 'r', top: yy, left: 0, width: 1080, height: 3, bg: CA, _fx: 'fade' });
          o3.push({ t: 'v', top: yy - 10, left: 990 - 23, width: 23, height: 23, _fx: 'pop', svg: '<svg xmlns="http://www.w3.org/2000/svg" width="23" height="23"><circle cx="11.5" cy="11.5" r="11" fill="' + CA + '"/></svg>' });
          yy += 46;
          if (sp.no) { var nh = Math.round(NB * 1.05); o3.push({ t: 'v', top: yy, left: 590, width: 400, height: nh, _sub: 0, _fx: 'pop', svg: '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="' + nh + '"><text x="396" y="' + Math.round(NB * 0.86) + '" text-anchor="end" direction="ltr" font-family="' + disp + ', serif" font-style="italic" font-weight="400" font-size="' + NB + '" fill="' + CA + '">' + (typeof esc === 'function' ? esc(sp.no) : sp.no) + '</text></svg>' }); yy += nh + 8; }
          if (sp.title) { var tt = cl(sp.title); o3.push({ t: 't', text: tt, top: yy, left: 90, width: 900, size: TT, weight: 700, color: CI, dir: 'rtl', align: 'right', font: disp, hlc: CA, _sub: 0, _fx: 'left' }); yy += TH2(tt, TT, 900) + (pairs ? 56 : 12); }
          if (sp.sub) { var sb = cl(sp.sub); o3.push({ t: 't', text: sb, top: yy, left: 90, width: 900, size: SB, weight: 400, color: CI, dir: 'rtl', align: 'right', font: BF, _sub: 0, _fx: 'left' }); yy += TH2(sb, SB, 900) + 22; }
          if (sp.label) { o3.push({ t: 't', text: cl(sp.label), top: yy, left: 90, width: 900, size: Math.round(30 * Mz), weight: 700, color: CA, dir: 'rtl', align: 'right', font: 'IBM Plex Sans Arabic', _sub: 0, _fx: 'left' }); yy += Math.round(30 * Mz * 1.5) + 14; }
          rws.forEach(function (r2, i) {
            var t1 = cl(r2.t), d1 = r2.d ? cl(r2.d) : '';
            if (pairs) {
              o3.push({ t: 't', text: t1, top: yy, left: 90, width: 900, size: RW + 4, weight: 700, color: CI, dir: 'rtl', align: 'right', font: disp, _sub: i + 1, _fx: 'left' }); yy += TH2(t1, RW + 4, 900) + 6;
              if (d1) { o3.push({ t: 't', text: d1, top: yy, left: 90, width: 900, size: RW - 4, weight: 400, color: CI, dir: 'rtl', align: 'right', font: BF, _sub: i + 1, _fx: 'left' }); yy += TH2(d1, RW - 4, 900); }
              yy += Math.round(48 * Mz);
            } else {
              o3.push({ t: 'r', top: yy, left: 90, width: 900, height: 2, bg: CHr, _sub: i + 1, _fx: 'fade' }); yy += Math.round(18 * Mz);
              o3.push({ t: 't', text: t1, top: yy, left: 90, width: 900, size: RW, weight: 400, color: CI, dir: 'rtl', align: 'right', font: BF, _sub: i + 1, _fx: 'left' }); yy += TH2(t1, RW, 900) + Math.round(16 * Mz);
            }
          });
          return { o: o3, end: yy };
        };
        var Mz = 1, bb = build(1); while (bb.end > (take ? tkTop - 70 : 1180) && Mz > 0.66) { Mz -= 0.04; bb = build(Mz); }
        var o4 = bb.o;
        if (take) {
          var tk = cl(take);
          o4.push({ t: 'r', top: tkTop - 34, left: 870, width: 120, height: 3, bg: CA, _sub: 9, _fx: 'fade' });
          o4.push({ t: 't', text: tk, top: tkTop, left: 990 - tw, width: tw, size: TK, weight: 700, color: CI, dir: 'rtl', align: 'right', font: disp, hlc: CA, _sub: 9, _fx: 'left' });
          if (sv) o4.push({ t: 'v', top: tkTop - 26, left: 96, width: 80, height: 112, _sub: 9, _fx: 'pop', svg: '<svg xmlns="http://www.w3.org/2000/svg" width="80" height="112"><path d="M0,0 H80 V112 L40,84 L0,112 Z" fill="' + CA + '"/></svg>' });
        }
        it = o4.concat(foot);
      }
      /* خيط الغلاف (post.coverLine): العنوان يُزاح قليلاً عن الحافة اليمنى، ويخرج من بدايته خط رفيع بالأكسنت إلى حافة الشريحة اليمنى، فيكمل في الشريحة التالية */
      if (P.coverLine && ['ephoto', 'ehero', 'ecover'].indexOf(k) >= 0) {
        /* غلاف الصورة مقلوب: العنوان في الأعلى والصورة تملأ الأسفل وتذوب حافتها في الخلفية */
        var phm = k === 'ephoto' && it.filter(function (o) { return o.t === 'm' && o.top === 0 && o.width === 1080; })[0];
        if (phm) {
          var PH0 = phm.height, PHN = 720, txs = it.filter(function (o) { return o.t === 't' && o.top >= PH0 && o.top < 1200; }), mt = Math.min.apply(null, txs.map(function (o) { return o.top; }).concat([PH0 + 56])), dy0 = mt - 250;
          it = it.filter(function (o) { return !(o.t === 'r' && o.top === PH0 && o.height === 8) && !(o.top >= 1200 && o !== phm); });
          txs.forEach(function (o) { o.top -= dy0; });
          phm.top = 1350 - PHN; phm.height = PHN;
          it.splice(it.indexOf(phm) + 1, 0, { t: 'g', top: phm.top, left: 0, width: 1080, height: 170, bg: 'linear-gradient(to bottom,' + ED.bg + ',rgba(255,255,255,0))' });
        }
        var big = it.filter(function (o) { return o.t === 't' && o.dir !== 'ltr' && o.size >= 70; }).sort(function (a, b) { return b.size - a.size; })[0];
        if (big) {
          if (phm) { var sh0 = big.top; big.size = Math.max(big.size, 112); big.top = 210; it.forEach(function (o) { if (o !== big && o.t === 't' && o.top > sh0 && o.top < 1200) o.top += Math.round(big.size * 0.9); }); }
          var cut = (big.left + big.width) - 800;
          if (cut > 0) { big.left -= cut; if (big.left < 50) { big.width -= (50 - big.left); big.left = 50; } }
          var lnX = big.left + big.width + 24, lnY = Math.round(big.top + big.size * 0.72);
          it.push({ t: 'r', top: lnY, left: lnX, width: 1080 - lnX, height: 3, bg: ED.acc, _fx: 'fade' });
        }
      }
      if (P.head === 'step' && ['ehero', 'ephoto', 'ecover', 'ncover', 'estairs'].indexOf(k) < 0) {
        it = it.filter(function (o) { return !((o.t === 'r' && o.width === 900 && o.top >= 120 && o.top <= 156 && o.height <= 5) || (o.t === 't' && o.top <= 80 && o.size <= 32 && !(o._sub > 0))); });
        if (sp && sp.no) it.push({ t: 't', text: String(sp.no) + '.', top: 120, left: 90, width: 200, size: 30, weight: 500, color: ED.mut, dir: 'ltr', align: 'left', font: ED.mono || 'IBM Plex Mono' });
      }
      /* غلاف الصورة: الصورة بكامل الشريحة والعنوان أبيض فوقها في الأسفل، وملصق بالأكسنت في الزاوية */
      if (P.cover === 'overlay' && k === 'ephoto') {
        var ph5 = it.filter(function (o) { return o.t === 'm' && o.top === 0; })[0];
        if (ph5) {
          var P5 = ph5.height; ph5.height = 1350;
          it = it.filter(function (o) { return !(o.t === 'r' && o.top === P5 && o.height === 8); });
          var t5 = it.filter(function (o) { return o.t === 't' && o.top >= P5 && o.top < 1200; });
          if (t5.length) {
            var a5 = Math.min.apply(null, t5.map(function (o) { return o.top; })), b5 = Math.max.apply(null, t5.map(function (o) { return o.top + (typeof th === 'function' ? th(o.text, o.size, o.width) : o.size * 1.4); })), d5 = 1180 - b5;
            t5.forEach(function (o) { o.top += d5; o.color = '#FFFFFF'; o.pill = 0; o.hlc = BC.gold || ED.acc; });
            it.splice(it.indexOf(ph5) + 1, 0, { t: 'v', top: 560, left: 0, width: 1080, height: 790, svg: '<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="790"><defs><linearGradient id="ovg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".78"/></linearGradient></defs><rect width="1080" height="790" fill="url(#ovg)"/></svg>' });
            it.push({ t: 'v', top: 70, left: 790, width: 220, height: 220, svg: '<svg xmlns="http://www.w3.org/2000/svg" width="220" height="220"><g transform="rotate(8 110 110)"><rect x="20" y="20" width="180" height="180" rx="44" fill="' + ED.acc + '"/><g transform="translate(20,20)">' + ((sp && sp.sticker && FIG_ICON[sp.sticker]) || FIG_ICON.camera)('#FFFFFF', 180, 180) + '</g></g></svg>' });
            it.forEach(function (o) { if (o.t === 't' && o.top >= 1220) o.color = '#FFFFFF'; });
          }
        }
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
      /* كل شريحة صورة كاملة بنص رفيع أبيض في أعلاها أو أسفلها («pos»: top | bottom)، داخل لوح داكن شفاف (photoPanel)، والكلمات الملوّنة بالأكسنت. شريحة البوصلة خلفية داكنة برسم بوصلة.
         قاعدة (9 ديسمبر 2026): النص واللوح لا يغطيان الوجه أبداً. الترتيب: الصورة المقترحة ثم غيرها في الجهة المطلوبة، ثم الجهة الأخرى، ثم تُحصر الصورة في المساحة الفارغة فوق النص أو تحته وتُوسَّط على الوجه.
         أماكن الوجوه من BRAND_FACES (python3 tools/build_faces.py)، والتحقق النهائي من الصور المصدَّرة: python3 tools/face_check.py */
      if (P.photoAll) {
        var fg = sp && sp.fig, isS = !!(fg && fg.type === 'scene'), isC = fg && (fg === 'compass' || fg.type === 'compass' || isS), FW = P.photoWeight || 400;
        /* عنوان القسم الصغير في الرأس يصير سطراً صغيراً فوق العنوان (kicker) بدل أن يُحذف */
        var kh = it.filter(function (o) { return o.t === 't' && o.top <= 80 && o.size <= 32 && o.dir !== 'ltr' && !(o._sub > 0) && String(o.text || '').trim(); })[0];
        var scV = isS ? it.filter(function (o) { return o.scene; })[0] : null;
        it = it.filter(function (o) { return o === scV || !(o.t === 'r' || o.t === 'm' || o.t === 'c' || o.t === 'b' || (o.t === 't' && o.top <= 80 && o.size <= 32 && !(o._sub > 0)) || (o.t === 'v' && o.top < 1215 && !(o._sub >= 20) && !/<text/.test(o.svg || ''))); });
        var tx = it.filter(function (o) { return o.t === 't' && o.top > 90 && o.top < 1215; });
        if (kh && !isC && tx.length && !tx.some(function (o) { return o.size < 40 && o.top <= Math.min.apply(null, tx.map(function (q) { return q.top; })); })) {
          var k0 = { t: 't', text: kh.text, top: Math.min.apply(null, tx.map(function (q) { return q.top; })) - 62, left: 90, width: 900, size: 34, weight: 700, color: ED.acc, dir: 'rtl', align: 'right' };
          it.push(k0); tx.push(k0);
        }
        var mv = it.filter(function (o) { return o.t === 'v' && o.top > 90 && o.top < 1215; });
        var hgt = function (o) { return typeof th === 'function' ? th(o.text, o.size, o.width) : o.size * 1.4; };
        var pos = (sp && sp.pos) || 'bottom', blockH = 0, LT = !!(sp && sp.light) && !isC, pan = (isC || LT) ? null : P.photoPanel, BGD = LT ? (P.lightBg || '#F5F2EF') : '#141011';
        /* السطر الصغير فوق العنوان (kicker) بالأكسنت، وبشرطتين إن kickerDash */
        var tx0 = tx.slice().sort(function (a, b) { return a.top - b.top; });
        if (tx0.length > 1 && tx0[0].size < 40 && tx0.some(function (o) { return o.size >= 56; }) && !tx0[0]._fc) { tx0[0]._kick = 1; tx0[0].color = ED.acc; tx0[0].weight = 700; }
        if (tx.length) {
          var a6 = Math.min.apply(null, tx.map(function (o) { return o.top; }));
          var sc = isC ? 0.72 : (P.photoScale || 0.8);
          tx.forEach(function (o) { o.top = Math.round(a6 + (o.top - a6) * (sc + 0.03)); o.size = Math.round(o.size * (o.size >= 40 ? sc : Math.min(1, sc + 0.1))); o._rel = o.top - a6; });
          mv.forEach(function (o) { o.top = Math.round(a6 + (o.top - a6) * (sc + 0.03)); o._rel = o.top - a6; });
          /* الفراغات الكبيرة بين أسطر النص تُضغط (أقصى فراغ 44) حتى يبقى للصورة والوجه مكان */
          var grp = tx.concat(mv).sort(function (a, b) { return a._rel - b._rel; }), shift = 0, lastTop = null, lastBot = 0;
          grp.forEach(function (o) { var h0 = o.t === 't' ? hgt(o) : (o.height || 0);
            if (lastTop === null || Math.abs(o._rel - lastTop) > 8) { var gap = o._rel - lastBot; if (lastTop !== null && gap > 44) shift += gap - 44; lastTop = o._rel; }
            o._rel -= shift; lastBot = Math.max(lastBot, o._rel + shift + h0); });
          blockH = Math.max.apply(null, tx.map(function (o) { return o._rel + hgt(o); }));
          tx.forEach(function (o) { if (o._fc) return; if (o.color !== ED.acc) o.color = LT ? (P.lightInk || BC.ink || '#1C1C1C') : '#FFFFFF'; if (P.photoAlign === 'center' && o.width >= 700) { o.align = 'center'; o.left = 90; o.width = 900; } if (o._kick && P.kickerDash) o.text = '—  ' + o.text + '  —'; o.pill = 0; delete o.pillc; o.hlc = ED.acc; o.weight = o._kick ? 700 : (o.size >= 40 ? FW : Math.min(FW, 400)); });
        }
        /* مكان النص لجهة p: [أعلى اللوح، أسفله] */
        var band = function (p) { var base = p === 'top' ? 150 : 1175 - blockH; return [base - (pan ? 44 : 20), base + blockH + (pan ? 40 : 10)]; };
        var place = function (p) { var base = p === 'top' ? 150 : 1175 - blockH; tx.forEach(function (o) { o.top = base + o._rel; }); mv.forEach(function (o) { if (o._rel != null) o.top = base + o._rel; }); };
        it.forEach(function (o) { if (o.t === 't' && o.top >= 1215) o.color = LT ? (P.lightInk || BC.ink || '#1C1C1C') : '#FFFFFF'; });
        var gid = 'pa' + Math.round(Math.random() * 1e6), bgs, photoBox = null;
        if (isC) {
          place(pos);
          var acc = ED.acc;
          bgs = [{ t: 'v', top: 0, left: 0, width: 1080, height: 1350, svg: '<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350"><defs><radialGradient id="' + gid + '" cx="0.5" cy="0.3" r="0.75"><stop offset="0" stop-color="' + acc + '" stop-opacity=".55"/><stop offset=".6" stop-color="#1A1012"/><stop offset="1" stop-color="#0E0A0B"/></radialGradient></defs><rect width="1080" height="1350" fill="#0E0A0B"/><rect width="1080" height="1350" fill="url(#' + gid + ')"/></svg>' }];
          var cv = '<circle cx="300" cy="300" r="290" stroke="#FFFFFF" stroke-opacity=".18" stroke-width="2" fill="none"/><circle cx="300" cy="300" r="230" stroke="#FFFFFF" stroke-opacity=".12" stroke-width="2" fill="' + acc + '" fill-opacity=".12"/>';
          for (var q = 0; q < 72; q++) { var an = q * 5 * Math.PI / 180, r1 = q % 6 ? 272 : 258; cv += '<path d="M' + (300 + Math.cos(an) * r1).toFixed(1) + ',' + (300 + Math.sin(an) * r1).toFixed(1) + ' L' + (300 + Math.cos(an) * 288).toFixed(1) + ',' + (300 + Math.sin(an) * 288).toFixed(1) + '" stroke="#FFFFFF" stroke-opacity=".3" stroke-width="2"/>'; }
          cv += '<g transform="rotate(35 300 300)"><path d="M300,90 L326,300 L274,300 Z" fill="' + acc + '"/><path d="M300,510 L326,300 L274,300 Z" fill="#F3E6E8"/></g><circle cx="300" cy="300" r="20" fill="#FFFFFF"/><circle cx="300" cy="300" r="8" fill="' + acc + '"/>';
          /* 9 ديسمبر 2026 مساءً: مشهد متحرك بدل البوصلة على الخلفية الداكنة نفسها (fig: {type:'scene'}) */
          if (scV) { var scH = Math.min(scV.height, 620), scW = Math.round(scV.width * scH / scV.height); scV.top = 130; scV.left = Math.round(540 - scW / 2); scV.width = scW; scV.height = scH; scV._sub = 20; }
          else bgs.push({ t: 'v', top: 90, left: 300, width: 480, height: 480, svg: '<svg xmlns="http://www.w3.org/2000/svg" width="480" height="480" viewBox="0 0 600 600">' + cv + '</svg>', _sub: 20, _fx: 'pop' });
        } else {
          var keys = typeof PHOTOS === 'object' ? Object.keys(PHOTOS) : [], hs = 0, FACES = (typeof BRAND_FACES === 'object' && BRAND_FACES) || {};
          var seed = String((tx[0] && tx[0].text) || k) + it.filter(function (o) { return o.t === 't' && o.top >= 1215; }).map(function (o) { return o.text; }).join('|') + pos;
          for (var q2 = 0; q2 < seed.length; q2++) hs = (hs * 31 + seed.charCodeAt(q2)) >>> 0;
          /* الرأس في الشريحة لصورة بحجم (x,y,w,h) وموضع قص عمودي py% */
          var headAt = function (fc, py, bx) { if (!fc) return null; bx = bx || [0, 0, 1080, 1350]; var s2 = Math.max(bx[2] / fc[0], bx[3] / fc[1]), sw = fc[0] * s2, sh = fc[1] * s2, ox = bx[0] + (bx[2] - sw) / 2, oy = bx[1] + (bx[3] - sh) * py / 100; return { x: ox + fc[2] * sw, y: oy + fc[3] * sh, w: fc[4] * sw, h: fc[5] * sh }; };
          var clear = function (fc, py, bd) { var hd = headAt(fc, py); if (!hd) return !fc; return hd.y + hd.h < bd[0] || hd.y > bd[1] || hd.x + hd.w < 60 || hd.x > 1020; };
          var cand = [];
          if (sp && sp.photo && PHOTOS[sp.photo]) cand.push(sp.photo);
          if (k === 'cta' && !(sp && sp.photo) && typeof COVER_IMG !== 'undefined' && COVER_IMG) cand.push('__cover');
          for (var q3 = 0; q3 < keys.length; q3++) if (cand.indexOf(keys[(hs + q3) % keys.length]) < 0) cand.push(keys[(hs + q3) % keys.length]);
          var PY = [25, 10, 40, 0, 60, 80, 100], pick = null, tries = [pos, pos === 'top' ? 'bottom' : 'top'];
          for (var t3 = 0; t3 < tries.length && !pick; t3++) { var bd3 = band(tries[t3]);
            for (var c3 = 0; c3 < cand.length && !pick; c3++) { var fc3 = FACES[cand[c3]]; if (!fc3 && cand[c3] !== '__cover') continue; for (var p3 = 0; p3 < PY.length; p3++) if (clear(fc3, PY[p3], bd3)) { pick = { key: cand[c3], py: PY[p3], pos: tries[t3] }; break; } } }
          /* صور بلا بيانات وجه (لم يُشغَّل build_faces.py، أو بلا صور شخصية): تؤخذ كما هي في الجهة المطلوبة */
          if (!pick) { var nf = cand.filter(function (c) { return !FACES[c]; })[0]; if (!Object.keys(FACES).length) pick = { key: nf || null, py: 25, pos: pos }; }
          if (LT) pick = null;
          if (!pick) {
            /* لا صورة كاملة تنفع: الصورة تُحصر في المساحة الفارغة (الأكبر بين فوق النص وتحته) ويُوسَّط الرأس فيها */
            var bt = band('top'), bb = band('bottom'), freeB = 1215 - bt[1], freeT = bb[0];
            var p4 = LT ? pos : (freeT >= freeB ? 'bottom' : 'top'), k4 = cand.filter(function (c) { return FACES[c]; })[0] || cand[0], fc4 = FACES[k4];
            photoBox = p4 === 'bottom' ? [0, 0, 1080, Math.max(260, bb[0] + 30)] : [0, bt[1] - 30, 1080, 1350 - (bt[1] - 30)];
            var py4 = 25; if (fc4) { var s4 = Math.max(photoBox[2] / fc4[0], photoBox[3] / fc4[1]), sh4 = fc4[1] * s4, over = sh4 - photoBox[3]; if (over > 0) { var want = (fc4[3] + fc4[5] / 2) * sh4 - photoBox[3] * 0.5; py4 = Math.max(0, Math.min(100, want / over * 100)); } }
            pick = { key: k4, py: Math.round(py4), pos: p4 };
          }
          pos = pick.pos;
          var key = pick.key, srcP = key === '__cover' ? COVER_IMG : ((key && PHOTOS[key]) || (typeof COVER_IMG !== 'undefined' ? COVER_IMG : ''));
          r._photo = { key: key, py: pick.py, pos: pos, box: photoBox };
          var g0 = pos === 'top' ? 0 : 300, gh = 1050, PB = photoBox || [0, 0, 1080, 1350];
          bgs = [{ t: 'r', top: 0, left: 0, width: 1080, height: 1350, bg: BGD }, { t: 'm', top: PB[1], left: PB[0], width: PB[2], height: PB[3], src: srcP, rad: 0, pos: 'center ' + pick.py + '%' },
            { t: 'r', top: PB[1], left: PB[0], width: PB[2], height: PB[3], bg: 'rgba(0,0,0,' + (LT ? 0 : (P.photoDim != null ? P.photoDim : 0.3)) + ')' }];
          if (photoBox) { var fe = 180, fy = pos === 'bottom' ? PB[1] + PB[3] - fe : PB[1], up = pos === 'bottom';
            bgs.push({ t: 'v', top: fy, left: 0, width: 1080, height: fe, svg: '<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="' + fe + '"><defs><linearGradient id="' + gid + '" x1="0" y1="' + (up ? 0 : 1) + '" x2="0" y2="' + (up ? 1 : 0) + '"><stop offset="0" stop-color="' + BGD + '" stop-opacity="0"/><stop offset="1" stop-color="' + BGD + '"/></linearGradient></defs><rect width="1080" height="' + fe + '" fill="url(#' + gid + ')"/></svg>' }); }
          else bgs.push({ t: 'v', top: g0, left: 0, width: 1080, height: gh, svg: '<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="' + gh + '"><defs><linearGradient id="' + gid + '" x1="0" y1="' + (pos === 'top' ? 1 : 0) + '" x2="0" y2="' + (pos === 'top' ? 0 : 1) + '"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset=".45" stop-color="#000" stop-opacity=".45"/><stop offset="1" stop-color="#000" stop-opacity=".9"/></linearGradient></defs><rect width="1080" height="' + gh + '" fill="url(#' + gid + ')"/></svg>' });
          place(pos);
        }
        if (pan && tx.length) { var bd5 = band(pos), ph = bd5[1] - bd5[0];
          bgs.push({ t: 'v', top: bd5[0], left: 60, width: 960, height: ph, svg: '<svg xmlns="http://www.w3.org/2000/svg" width="960" height="' + ph + '"><rect width="960" height="' + ph + '" rx="28" fill="#0B0909" fill-opacity="' + (pan === 'solid' ? '.82' : '.58') + '"/><rect x="1" y="1" width="958" height="' + (ph - 2) + '" rx="27" fill="none" stroke="#FFFFFF" stroke-opacity=".14" stroke-width="2"/><rect x="946" y="40" width="6" height="' + Math.max(20, Math.min(120, ph - 80)) + '" rx="3" fill="' + ED.acc + '"/></svg>' }); }
        it = bgs.concat(it);
      }
      /* plain: صفحة نظيفة بلا رأس ولا ترقيم؛ العنوان أسود عريض في الوسط، والمحتوى كتلة واحدة متمركزة، والمعرّف وحده أسفل الوسط */
      if (P.plain) {
        var hgP = function (o) { return o._h1 ? Math.round(o.size * 1.25) : typeof th === 'function' ? th(o.text, o.size, o._ttl ? o.width * (P.plainFit || 1) : o.width) : o.size * 1.4; }; /* plainFit: خط العنوان أضيق من خط القياس (Cairo) */
        var isFig = function (o) { return o._sub >= 20; };
        var handle = it.filter(function (o) { return o.t === 't' && o.top >= 1215 && /@/.test(o.text || ''); })[0];
        it = it.filter(function (o) { if (isFig(o)) return true; return o.t === 't' && o.top >= 100 && o.top < 1215 && String(o.text || '').trim(); });
        var txP = it.filter(function (o) { return !isFig(o); }).sort(function (a, b) { return a.top - b.top; });
        var fgP = it.filter(isFig);
        txP.forEach(function (o) {
          o.align = 'center'; o.left = 90; o.width = 900; o.pill = 0; delete o.pillc; o.color = ED.ink; o.hlc = ED.ink; o.lh = o.size >= 56 ? 1.15 : o.lh;
          if (o.size >= 56) { o.size = k === 'ecover' ? 150 : Math.min(P.plainTitle || 132, Math.round(o.size * 1.5)); if (k === 'ecover') { o.left = 40; o.width = 1000; o._h1 = 1; } o.font = disp; o.weight = P.plainWeight || 400; o._ttl = 1; if (P.titleMark === 'marker') { o.mk = P.markCol || 'rgba(212,165,116,.55)'; } }
          else { o.size = Math.max(o.size, 38); o.weight = 500; }
        });
        var yP = 0, top0 = 0;
        if (sp && sp.ticon && FIG_ICON[sp.ticon]) { it.push(figV(0, 540 - 75, 150, 150, FIG_ICON[sp.ticon](ED.ink, 150, 150))); yP = 175; }
        txP.forEach(function (o, i) { o.top = yP; yP += hgP(o) + (o._ttl ? 34 : 18); });
        if (fgP.length) { var f0 = Math.min.apply(null, fgP.map(function (o) { return o.top; })), dF = (yP + (k === 'ecover' ? 10 : 50)) - f0; fgP.forEach(function (o) { o.top += dF; });
          yP = Math.max(yP, Math.max.apply(null, fgP.map(function (o) { return o.top + (o.t === 't' ? hgP(o) : (o.height || 0)); }))); }
        if (fgP.length && yP > 1085) { /* الرسم لا يتسع: يُصغَّر كله حول منتصف الشريحة من أعلاه */
          var fT = Math.min.apply(null, fgP.map(function (o) { return o.top; })), kq = Math.max(0.6, (1085 - fT) / (yP - fT));
          fgP.forEach(function (o) { o.top = Math.round(fT + (o.top - fT) * kq); o.left = Math.round(540 + (o.left - 540) * kq); o.width = Math.round(o.width * kq);
            if (o.t === 't') o.size = Math.round(o.size * kq);
            else if (o.height) { o.height = Math.round(o.height * kq); if (o.svg) o.svg = o.svg.replace(/^<svg([^>]*?) width="[\d.]+" height="[\d.]+"/, '<svg$1 width="' + o.width + '" height="' + o.height + '"'); } });
          yP = fT + (yP - fT) * kq; }
        var sh = Math.round(Math.max(110, (1190 - yP) / 2 + 20) - top0);
        it.forEach(function (o) { o.top += sh; });
        if (handle) { handle.top = 1236; handle.left = 90; handle.width = 900; handle.align = 'center'; handle.color = ED.ink; handle.size = 26; handle.weight = 700; handle.font = disp; it.push(handle); }
        r.bg = (s.palette && s.palette.bg) || r.bg;
      }
      r.items = it; return r;
    };
    /* 23 ديسمبر 2026: "place": "hero" — المشهد بطل الشريحة: العنوان وسطره في الأعلى، والمشهد يملأ كل ما بقي بعرض الشريحة.
       "flip": true يقلبها: المشهد أولاً والنص تحته. للمشاهد (type: scene) في شرائح العنوان والسطر، لا في الدعوة ولا مع بطاقات */
    var _post3 = tplPost;
    tplPost = function (r, sp, toned) {
      var f = sp && sp.fig; if (!f || f.type !== 'scene' || f.place !== 'hero' || !window.SC || !SC.scenes[f.name]) return _post3(r, sp, toned);
      if (sp.kind === 'cta') { /* أسطر الدعوة أكثر: المشهد أصغر، والكتلة كلها ترتفع قليلاً حتى لا يلامس آخر سطر خط الهامش */
        r = _post3(r, Object.assign({}, sp, { fig: Object.assign({}, f, { place: 'top', w: f.w || 780 }) }), toned);
        var bnd = (r.items || []).filter(function (o) { return o.top >= 160 && o.top < 1200 && (o.height || 0) < 900; }), end = Math.max.apply(null, [0].concat(bnd.map(function (o) { return o.t === 't' ? o.top + th(o.text, o.size, o.width) : 0; }))), lift = Math.max(0, Math.min(46, end - 1140));
        bnd.forEach(function (o) { o.top -= lift; }); return r;
      }
      r = _post3(r, Object.assign({}, sp, { fig: null }), toned); if (!r || !r.items) return r;
      var s = US[TPL.user], fit = s && s.post && s.post.plain ? (s.post.plainFit || 1.28) : 1; /* خط عناوين plain أضيق من خط القياس */
      /* ستايل بصورة خلفية كاملة: المشهد يأخذ مكانها على لون الستايل، فلا يغطي أحدهما الآخر ولا يقع نص على وجه */
      var full = function (o) { return o.t !== 't' && (o.width || 0) >= 1000 && (o.height || 0) >= 900; };
      if (r.items.some(function (o) { return o.t === 'm' && full(o); })) { r.items = r.items.filter(function (o) { return !full(o); }); if (s && s.palette && s.palette.bg) r.bg = s.palette.bg; }
      var inn = function (o) { return o.top >= 170 && o.top < 1200; }, tx = r.items.filter(function (o) { return inn(o) && o.t === 't' && String(o.text || '').trim(); }).sort(function (a, b) { return a.top - b.top; });
      var hgt = function (o) { return typeof th === 'function' ? th(String(o.text).replace(/[\[\]]/g, ''), o.size, o.width * (o === ttl ? fit : 1)) * ((o.lh || 1.32) / 1.32) : o.size * 1.4; };
      var ttl = tx.reduce(function (m, o) { return !m || o.size > m.size ? o : m; }, null);
      tx.forEach(function (o) { o.left = 90; o.width = 900;
        if (o === ttl) { o.size = Math.min(88, Math.max(64, o.size)); while (o.size > 56 && typeof est === 'function' && est(String(o.text).replace(/[\[\]]/g, ''), o.size * 1.04, 900 * fit) > 2) o.size -= 2; }
        else { o.size = Math.max(36, Math.min(42, o.size)); while (o.size > 34 && typeof est === 'function' && est(String(o.text), o.size * 1.04, 900) > 1) o.size -= 1; } });
      var H0 = 0; tx.forEach(function (o, i) { o._y = H0; H0 += hgt(o) + (i < tx.length - 1 ? (o === ttl ? 20 : 10) : 0); });
      var topY = 196, botY = 1206, sz = SC.size(f.name, f), k = Math.min(1080 / sz[0], (botY - topY - H0 - 16) / sz[1]), fh = Math.round(sz[1] * k), slack = Math.max(0, botY - topY - H0 - 16 - fh), y0 = topY + Math.round(slack * 0.3);
      var ty = f.flip ? y0 + fh + 16 : y0, fy = f.flip ? y0 : Math.round(y0 + H0 + 16 + slack * 0.2);
      var res = figBuild(Object.assign({}, f, { w: Math.round(sz[0] * k) }), fy, s && s.palette); if (!res) return r;
      tx.forEach(function (o) { o.top = Math.round(ty + o._y); delete o._y; });
      res.items.forEach(function (o, i) { o._sub = 20 + i; o._fx = o._fx || 'pop'; });
      r.items = r.items.filter(function (o) { return full(o) || !inn(o) || tx.indexOf(o) >= 0; }); r.items = r.items.filter(full).concat(res.items, r.items.filter(function (o) { return !full(o); })); /* الخلفية الكاملة تحت المشهد */ if (!r.anim) r.anim = 'build';
      return r;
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
