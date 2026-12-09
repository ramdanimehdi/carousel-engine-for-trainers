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
  /* 3ج) رسوم داخلية تشرح الفكرة تحت نص الشريحة: "fig": {"type": tiles|eq|check|fromto|ring|stages|week, ...}
     تعمل مع أي ستايل، وتوضع تحت آخر نص في الشريحة، وكل قطعة منها تظهر بالتتابع */
  function figT(t, top, left, w, size, wt, c, al) { return { t: 't', text: String(t), top: Math.round(top), left: Math.round(left), width: Math.round(w), size: size, weight: wt, color: c, dir: 'rtl', align: al || 'center' }; }
  function figV(top, left, w, h, inner) { return { t: 'v', top: Math.round(top), left: Math.round(left), width: Math.round(w), height: Math.round(h), svg: '<svg xmlns="http://www.w3.org/2000/svg" width="' + Math.round(w) + '" height="' + Math.round(h) + '" viewBox="0 0 ' + Math.round(w) + ' ' + Math.round(h) + '" fill="none" stroke-linecap="round" stroke-linejoin="round">' + inner + '</svg>' }; }
  var FIG_ICON = {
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
        o.push(figV(top, left, cw, ch, '<rect width="' + cw + '" height="' + ch + '" fill="' + bg + '"/><g transform="translate(' + 16 + ',16)">' + FIG_ICON.copy(fg, 26, 26) + '</g>'));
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
      o.push(figV(y, 90, s2, s2, '<rect width="' + s2 + '" height="' + s2 + '" fill="' + A + '"/>' + FIG_ICON.check(W, s2, s2)));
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
    var y = Math.round(Math.max(bot + 56, 420)), res = figBuild(f, y, P0); if (!res) return;
    var free = 1190 - y; if (res.h < free) { var dy = Math.round((free - res.h) * 0.35); res.items.forEach(function (o) { o.top += dy; }); }
    res.items.forEach(function (o, i) { o._sub = 20 + i; o._fx = o._fx || 'pop'; });
    r.items = it.concat(res.items);
  }
  if (typeof tplPost === 'function') {
    var _post = tplPost;
    tplPost = function (r, sp, toned) {
      r = _post(r, sp, toned); var s = US[TPL.user]; figAdd(r, sp, s && s.palette); if (!s || !r) return r;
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
