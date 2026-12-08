/* ══════ fxbridge.js — جسر «معرض الحركات» من majedphotos/video-ad-editor إلى محرّكنا ══════
   المصدر: motion/engine.js و motion/moves.js — MIT © 2026 Majed Alzaabi (حصاد 25 نوفمبر كوميت 919fe79، وتحديث 1 ديسمبر إلى 6.11.0 كوميت 6f77395: FX.D · FX.depth · FX.physics · HL).
   هذا الملف = دوال المحرّك ثنائية الأبعاد كما هي (الحركة، النص العربي والكشيدة، المسارات، الجسيمات) بلا three.js،
   + FXK.ctx(): سياق يطابق ما تنتظره FX.<اسم>(ctx, t, o) لكن بهوية المدرب (خط theme.json — Cairo افتراضياً — وألوانه) وبكلماتنا من caps.json.
   التحميل: يُلصق fxbridge.js ثم moves.js داخل سكربت compose.html (inline) قبل المشاهد — ⛔ لا تكتب وسم السكربت داخل أي تعليق هنا.
   الاستعمال: const fx = FXK.ctx({theme:'dark', caps: CAPS_JSON}); وفي draw(t): fx.X = X; FX.counter(fx, t, {...});
   الفيديو داخل الحركة: o.video / o.draw = fx.video  (يرسم إطار المصدر الحالي VIMG ملء الشاشة). */
(function () {
const G = window;
(function () {
  const P = (typeof CanvasRenderingContext2D !== 'undefined') && CanvasRenderingContext2D.prototype;
  if (!P || P.__ruqaaFix) return; P.__ruqaaFix = true;
  const fix = (s) => String(s).replace(/(?<=^|[\s\u0640اأإآٱدذرزوؤءة]|[اأإآٱدذرزوؤءة][\u064B-\u065F]+)ة/gu, '\u200Dة');
  const wrap = (name) => { const f = P[name]; P[name] = function (s, ...a) { return f.call(this, /Aref Ruqaa/.test(this.font) ? fix(s) : s, ...a); }; };
  ['fillText', 'strokeText', 'measureText'].forEach(wrap);
})();

/* ─── حالة مصغّرة بدل حالة محرّك ماجد ─── */
const S = { W: 1080, H: 1920, fps: 30, P: null };
function makeCanvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
/* ─────────────────────────── math · easing ─────────────────────────── */
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, k) => a + (b - a) * k;
const prog = (t, a, b) => (b === a ? (t >= b ? 1 : 0) : clamp((t - a) / (b - a)));
const map = (v, a, b, c, d, clampIt = true) => { const k = (v - a) / (b - a); return c + (d - c) * (clampIt ? clamp(k) : k); };
const smoothstep = (a, b, v) => { const k = clamp((v - a) / (b - a)); return k * k * (3 - 2 * k); };
const fract = v => v - Math.floor(v);

function cubicBezier(x1, y1, x2, y2) {            // CSS cubic-bezier solver (Newton + bisection)
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx, cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  const sx = u => ((ax * u + bx) * u + cx) * u, sy = u => ((ay * u + by) * u + cy) * u, dx = u => (3 * ax * u + 2 * bx) * u + cx;
  return k => {
    if (k <= 0) return 0; if (k >= 1) return 1;
    let u = k; for (let i = 0; i < 8; i++) { const e = sx(u) - k, d = dx(u); if (Math.abs(e) < 1e-6) return sy(u); if (Math.abs(d) < 1e-6) break; u -= e / d; }
    let lo = 0, hi = 1; u = k; for (let i = 0; i < 30; i++) { const v = sx(u); if (Math.abs(v - k) < 1e-6) break; if (v < k) lo = u; else hi = u; u = (lo + hi) / 2; }
    return sy(u);
  };
}
function springFn({ stiffness = 170, damping = 16, mass = 1, velocity = 0 } = {}) {   // analytic damped spring, k in [0..1] mapped to 1s
  const w0 = Math.sqrt(stiffness / mass), z = damping / (2 * Math.sqrt(stiffness * mass));
  return k => {
    const t = k; if (t <= 0) return 0;
    if (z < 1) { const wd = w0 * Math.sqrt(1 - z * z); return 1 - Math.exp(-z * w0 * t) * (Math.cos(wd * t) + ((z * w0 - velocity) / wd) * Math.sin(wd * t)); }
    return 1 - Math.exp(-w0 * t) * (1 + (w0 - velocity) * t);
  };
}
const E = (() => {
  const P = p => ({ in: k => Math.pow(k, p), out: k => 1 - Math.pow(1 - k, p), inOut: k => k < .5 ? Math.pow(2, p - 1) * Math.pow(k, p) : 1 - Math.pow(-2 * k + 2, p) / 2 });
  const q = P(2), c = P(3), qt = P(4), qn = P(5);
  const bounceOut = k => { const n = 7.5625, d = 2.75; if (k < 1 / d) return n * k * k; if (k < 2 / d) return n * (k -= 1.5 / d) * k + .75; if (k < 2.5 / d) return n * (k -= 2.25 / d) * k + .9375; return n * (k -= 2.625 / d) * k + .984375; };
  const backIn = (s = 1.70158) => k => (s + 1) * k * k * k - s * k * k;
  const backOut = (s = 1.70158) => k => 1 + (s + 1) * Math.pow(k - 1, 3) + s * Math.pow(k - 1, 2);
  const backInOut = (s = 1.70158) => { const s2 = s * 1.525; return k => k < .5 ? (Math.pow(2 * k, 2) * ((s2 + 1) * 2 * k - s2)) / 2 : (Math.pow(2 * k - 2, 2) * ((s2 + 1) * (k * 2 - 2) + s2) + 2) / 2; };
  const elasticOut = (amp = 1, per = 0.3) => k => k <= 0 ? 0 : k >= 1 ? 1 : amp * Math.pow(2, -10 * k) * Math.sin((k - per / 4) * (2 * Math.PI) / per) + 1;
  const elasticIn = (amp = 1, per = 0.3) => k => 1 - elasticOut(amp, per)(1 - k);
  return {
    linear: k => k,
    quadIn: q.in, quadOut: q.out, quadInOut: q.inOut, cubicIn: c.in, cubicOut: c.out, cubicInOut: c.inOut,
    quartIn: qt.in, quartOut: qt.out, quartInOut: qt.inOut, quintIn: qn.in, quintOut: qn.out, quintInOut: qn.inOut,
    sineIn: k => 1 - Math.cos(k * Math.PI / 2), sineOut: k => Math.sin(k * Math.PI / 2), sineInOut: k => -(Math.cos(Math.PI * k) - 1) / 2,
    expoIn: k => k <= 0 ? 0 : Math.pow(2, 10 * k - 10), expoOut: k => k >= 1 ? 1 : 1 - Math.pow(2, -10 * k),
    expoInOut: k => k <= 0 ? 0 : k >= 1 ? 1 : k < .5 ? Math.pow(2, 20 * k - 10) / 2 : (2 - Math.pow(2, -20 * k + 10)) / 2,
    circIn: k => 1 - Math.sqrt(1 - k * k), circOut: k => Math.sqrt(1 - Math.pow(k - 1, 2)),
    circInOut: k => k < .5 ? (1 - Math.sqrt(1 - Math.pow(2 * k, 2))) / 2 : (Math.sqrt(1 - Math.pow(-2 * k + 2, 2)) + 1) / 2,
    backIn: backIn(), backOut: backOut(), backInOut: backInOut(), back: (s) => backOut(s), backInS: backIn,
    elasticOut: elasticOut(), elasticIn: elasticIn(), elastic: elasticOut,
    bounceOut, bounceIn: k => 1 - bounceOut(1 - k),
    spring: springFn,                                  // E.spring({stiffness,damping})(seconds)
    springK: k => springFn({ stiffness: 180, damping: 12 })(k * 1.2),   // ready-made spring over k∈[0,1]
    bezier: cubicBezier,                               // E.bezier(.2,.8,.2,1)(k)
    snappy: cubicBezier(.2, .9, .1, 1), smooth: cubicBezier(.45, 0, .2, 1), anticipate: cubicBezier(.6, -0.35, .3, 1.2),
  };
})();
/* keyframes: kf(t, [[t0,v0],[t1,v1,ease?],...]) — numbers or arrays */
function kf(t, keys) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [t1, v1, ez] = keys[i], [t0, v0] = keys[i - 1];
    if (t <= t1) { const k = (typeof ez === 'function' ? ez : (E[ez] || E.cubicInOut))(prog(t, t0, t1)); return Array.isArray(v0) ? v0.map((a, j) => lerp(a, v1[j], k)) : lerp(v0, v1, k); }
  }
  return keys[keys.length - 1][1];
}

/* ─────────────────────────── seeded random · noise ─────────────────────────── */
function hashStr(s) { let h = 2166136261 >>> 0; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function rng(seed = 1) {                               // mulberry32 → r() in [0,1), plus helpers
  let a = (typeof seed === 'string' ? hashStr(seed) : seed) >>> 0;
  const r = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  r.range = (lo, hi) => lo + (hi - lo) * r();
  r.int = (lo, hi) => Math.floor(lo + (hi - lo + 1) * r());
  r.pick = arr => arr[Math.floor(r() * arr.length)];
  r.sign = () => (r() < .5 ? -1 : 1);
  r.gauss = () => { let u = 0, v = 0; while (u === 0) u = r(); while (v === 0) v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
  return r;
}
const hash01 = (...n) => { let h = 0x9E3779B9; for (const v of n) { h ^= Math.imul((v * 1000003) | 0, 0x85EBCA6B); h = Math.imul(h ^ (h >>> 13), 0xC2B2AE35); } return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
function noise1(x, seed = 0) { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(hash01(i, seed), hash01(i + 1, seed), u) * 2 - 1; }
function noise2(x, y, seed = 0) {
  const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j, ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
  const a = hash01(i, j, seed), b = hash01(i + 1, j, seed), c = hash01(i, j + 1, seed), d = hash01(i + 1, j + 1, seed);
  return lerp(lerp(a, b, ux), lerp(c, d, ux), uy) * 2 - 1;
}
const fbm = (x, y = 0, oct = 4, seed = 0) => { let s = 0, a = .5, f = 1; for (let o = 0; o < oct; o++) { s += a * noise2(x * f, y * f, seed + o * 17); f *= 2; a *= .5; } return s; };
/* ─────────────────────────── Arabic text ─────────────────────────── */
const AR_INDIC = '٠١٢٣٤٥٦٧٨٩', FA_INDIC = '۰۱۲۳۴۵۶۷۸۹';
const westernDigits = s => String(s).replace(/[٠-٩]/g, d => AR_INDIC.indexOf(d)).replace(/[۰-۹]/g, d => FA_INDIC.indexOf(d));
// joining classes (Unicode ArabicShaping): D = dual, R = right-only (does not connect to the following letter)
const DUAL = new Set('بتثجحخسشصضطظعغفقكلمنهيئىـپچگکیڤ'.split(''));
const RIGHT = new Set('اأإآدذرزوؤةٱژ'.split(''));
const HARAKAT = /[ً-ٰٟۖ-ۭ]/;
const isJoinable = ch => DUAL.has(ch) || RIGHT.has(ch);
let FAMS = { display: 'Lalezar', body: 'IBM Plex Sans Arabic', num: 'Inter', kufi: 'Noto Kufi Arabic', cairo: 'Cairo' };
function fontStr(family = 'body', weight = 700, size = 80) { const fam = FAMS[family] || family; if (FXW[family]) weight = Math.max(+weight || 400, FXW[family]); return `${weight} ${size}px "${fam}"`; }
function applyFont(X, o) { X.font = o.font || fontStr(o.family || 'body', o.weight ?? 700, o.size || 80); }
/* kashida positions: after a dual-joining letter, when the next base letter joins; priority ranked (seen/sad/lam-final zones first) */
function kashidaSlots(word) {
  const ch = [...word], slots = [];
  for (let i = 0; i < ch.length - 1; i++) {
    if (!DUAL.has(ch[i])) continue;
    let j = i + 1; while (j < ch.length && HARAKAT.test(ch[j])) j++;       // insert after diacritics
    if (j >= ch.length || !isJoinable(ch[j])) continue;
    if (ch[i] === 'ل' && 'اأإآ'.includes(ch[j])) continue;                 // keep lam-alef ligature
    const pr = ('سشصض'.includes(ch[i]) ? 3 : 0) + ('بتثنيئ'.includes(ch[i]) && j === ch.length - 1 ? -1 : 0) + (j === ch.length - 1 ? 2 : 0) + ('ـ' === ch[i] ? -5 : 0);
    slots.push({ at: j, pr });
  }
  return slots.sort((a, b) => b.pr - a.pr);
}
/* kashida(str, targetWidth, X/font) → {text, scaleX, width, count} — inserts tatweel (U+0640) round-robin until width reached */
function kashida(X, str, target, o = {}) {
  if (o.font || o.size) applyFont(X, o);
  str = westernDigits(str);
  const base = X.measureText(str).width;
  if (target <= base) return { text: str, scaleX: target / base, width: target, count: 0, base };
  const words = str.split(' ');
  const slots = []; words.forEach((w, wi) => kashidaSlots(w).forEach(s => slots.push({ wi, at: s.at, pr: s.pr })));
  if (!slots.length) return { text: str, scaleX: target / base, width: target, count: 0, base };
  slots.sort((a, b) => b.pr - a.pr);
  const counts = new Array(slots.length).fill(0);
  const build = () => words.map((w, wi) => { const ch = [...w]; const ins = slots.map((s, k) => ({ ...s, n: counts[k] })).filter(s => s.wi === wi && s.n > 0).sort((a, b) => b.at - a.at); ins.forEach(s => ch.splice(s.at, 0, 'ـ'.repeat(s.n))); return ch.join(''); }).join(' ');
  let text = str, width = base, n = 0, guard = 0, maxPer = o.maxPerSlot || 40;
  while (guard++ < 2000) {
    const k = n % slots.length; if (counts[k] >= maxPer) break; counts[k]++;
    const tt = build(), ww = X.measureText(tt).width;
    if (ww > target) { counts[k]--; break; }
    text = tt; width = ww; n++;
  }
  return { text, scaleX: target / width, width: target, count: n, base };
}
/* simple bidi: word list in visual order (RTL line), keeping runs of Latin words LTR */
const isLatin = w => /[A-Za-z]/.test(w) && !/[؀-ۿ]/.test(w);
const isNum = w => /^[\d.,%+\-$:/]+$/.test(w);
function visualOrder(words) {                          // returns indices in right→left placement order
  const idx = words.map((_, i) => i), out = [];
  let i = 0;
  while (i < idx.length) {
    if (isLatin(words[i])) {
      let j = i; while (j + 1 < words.length && (isLatin(words[j + 1]) || (isNum(words[j + 1]) && j + 2 < words.length && isLatin(words[j + 2])))) j++;
      for (let k = j; k >= i; k--) out.push(k); i = j + 1;
    } else { out.push(i); i++; }
  }
  return out;
}
/* layout(X, str, {family,weight,size,maxWidth,lineHeight,letterSpacing}) → {lines:[{words:[{text,i,x,w}],width,y}],width,height,size,ascent}
   x of each word = its LEFT edge relative to line's right edge going left (negative numbers); use drawLayout to place */
function layout(X, str, o = {}) {
  X.save(); applyFont(X, o);
  str = westernDigits(str);
  const size = o.size || 80, lh = (o.lineHeight || 1.35) * size, maxW = o.maxWidth || 1e9, sp = X.measureText(' ').width * (o.wordSpacing || 1);
  const words = str.split(/\s+/).filter(Boolean), W = words.map(w => X.measureText(w).width);
  const lines = []; let cur = [], cw = 0;
  words.forEach((w, i) => { const add = (cur.length ? sp : 0) + W[i]; if (cur.length && cw + add > maxW) { lines.push(cur); cur = []; cw = 0; } cur.push(i); cw += (cur.length > 1 ? sp : 0) + W[i]; });
  if (cur.length) lines.push(cur);
  const m = X.measureText('أبجد Hg'); X.restore();
  const out = lines.map((li, L) => {
    const ws = li.map(i => words[i]), order = visualOrder(ws);
    let x = 0; const placed = [];
    order.forEach(k => { const i = li[k]; placed.push({ text: words[i], i, x: x - W[i], w: W[i], line: L }); x -= W[i] + sp; });
    const width = -x - sp;
    placed.sort((a, b) => a.i - b.i);
    return { words: placed, width, y: L * lh };
  });
  return { lines: out, width: Math.max(0, ...out.map(l => l.width)), height: (out.length - 1) * lh + size, size, lh, words, ascent: m.actualBoundingBoxAscent, descent: m.actualBoundingBoxDescent, o };
}
/* drawLayout(X, L, x, y, {align:'center'|'right'|'left', color, perWord:(i,word,box)=>({alpha,dx,dy,scale,rot,color,reveal,clipUp,skip})})
   (x,y) = anchor: align point horizontally, first baseline vertically. Returns word boxes in canvas coords. */
function drawLayout(X, L, x, y, o = {}) {
  const align = o.align || 'center', boxes = [];
  X.save(); applyFont(X, L.o); X.direction = 'rtl'; X.textAlign = 'left'; X.textBaseline = 'alphabetic';
  for (const line of L.lines) {
    const right = align === 'right' ? x : align === 'left' ? x + line.width : x + line.width / 2;
    for (const w of line.words) {
      const bx = right + w.x, by = y + line.y, box = { x: bx, y: by - L.size * 0.95, w: w.w, h: L.size * 1.3, cx: bx + w.w / 2, cy: by - L.size * 0.32, base: by, text: w.text, i: w.i };
      boxes.push(box);
      const st = o.perWord ? (o.perWord(w.i, w.text, box) || {}) : {};
      if (st.skip || st.alpha === 0) continue;
      X.save();
      if (st.alpha != null) X.globalAlpha *= clamp(st.alpha);
      if (st.clip || st.reveal != null || st.clipUp != null) {         // masks
        X.beginPath();
        if (st.reveal != null) { const rw = (box.w + 20) * clamp(st.reveal); X.rect(box.x + box.w + 10 - rw, box.y - L.size * .3, rw, box.h + L.size * .6); }   // RTL wipe
        else if (st.clipUp != null) {   /* 🛠️ 6.5 (بلاغ ماجد): القناع من قياس الكلمة الحقيقي (فوق وتحت الحروف + هامش) — داخلة = تطلع من خط مخفي تحتها،
             طالعة = تختفي بخط مخفي فوقها، واقفة = بلا قناع (النقاط والذيول ج ي ع كاملة). clipUp:'in'|'out' — أو رقم (قديم): الاتجاه من dy */
          const ph = (st.clipUp === 'in' || st.clipUp === 'out') ? st.clipUp : ((st.dy || 0) > 0.5 ? 'in' : (st.dy || 0) < -0.5 ? 'out' : null);
          if (ph) { const mm = X.measureText(w.text), pad = L.size * 0.14, asc = (mm.actualBoundingBoxAscent || L.size * 0.95) + pad, des = (mm.actualBoundingBoxDescent || L.size * 0.4) + pad, hx = L.size * 0.5;
            if (ph === 'in') X.rect(box.x - hx, box.base - asc - L.size * 3, box.w + hx * 2, asc + des + L.size * 3);
            else X.rect(box.x - hx, box.base - asc, box.w + hx * 2, asc + des + L.size * 3); }
          else X.rect(-1e4, -1e4, 2e4, 2e4); }
        else X.rect(st.clip.x, st.clip.y, st.clip.w, st.clip.h);
        X.clip();
      }
      if (st.blur > 0.3) X.filter = 'blur(' + (+st.blur).toFixed(1) + 'px)';
      X.translate(box.cx + (st.dx || 0), box.cy + (st.dy || 0)); if (st.rot) X.rotate(st.rot); if (st.scale != null) X.scale(st.scale, st.scaleY ?? st.scale);
      X.translate(-box.cx, -box.cy);
      if (st.shadow) { X.shadowColor = st.shadow.color || 'rgba(0,0,0,.3)'; X.shadowBlur = st.shadow.blur || 20; X.shadowOffsetY = st.shadow.y || 8; }
      if (st.stroke) { X.lineJoin = 'round'; X.lineWidth = st.stroke.width || 8; X.strokeStyle = st.stroke.color || '#000'; X.strokeText(w.text, box.x, box.base); }
      X.fillStyle = st.color || o.color || S.P.ink || '#111';
      X.fillText(w.text, box.x, box.base);
      X.restore();
    }
  }
  X.restore();
  return boxes;
}
/* one-call text: text(X, str, x, y, {family,weight,size,color,align,maxWidth(→shrink),stroke,shadow,alpha}) */
function text(X, str, x, y, o = {}) {
  X.save(); applyFont(X, o); str = westernDigits(str);
  X.direction = o.dir || (/[؀-ۿ]/.test(str) ? 'rtl' : 'ltr'); X.textAlign = o.align || 'center'; X.textBaseline = o.baseline || 'alphabetic';
  if (o.letterSpacing) try { X.letterSpacing = o.letterSpacing + 'px'; } catch (e) { }
  let sx = 1; if (o.maxWidth) { const w = X.measureText(str).width; if (w > o.maxWidth) sx = o.maxWidth / w; }
  if (o.alpha != null) X.globalAlpha *= o.alpha;
  X.translate(x, y); if (sx !== 1 || o.scaleX) X.scale(sx * (o.scaleX || 1), 1);
  if (o.shadow) { X.shadowColor = o.shadow.color || 'rgba(0,0,0,.35)'; X.shadowBlur = o.shadow.blur || 24; X.shadowOffsetY = o.shadow.y || 10; }
  if (o.stroke) { X.lineJoin = 'round'; X.lineWidth = o.stroke.width || 8; X.strokeStyle = o.stroke.color || '#000'; X.strokeText(str, 0, 0); }
  if (o.color !== null) { X.fillStyle = o.color || S.P.ink || '#111'; X.fillText(str, 0, 0); }
  X.restore();
}
/* drawKashida: stretch a line to width `w` (amount 0..1 animates from natural width to w) — anchored at (x,y) by align */
function drawKashida(X, str, x, y, w, o = {}, amount = 1) {
  X.save(); applyFont(X, o);
  const base = X.measureText(westernDigits(str)).width, target = lerp(base, w, clamp(amount));
  const K = kashida(X, str, target);
  X.direction = 'rtl'; X.textAlign = o.align || 'center'; X.textBaseline = 'alphabetic';
  X.translate(x, y); X.scale(K.scaleX, 1);
  if (o.stroke) { X.lineJoin = 'round'; X.lineWidth = o.stroke.width || 8; X.strokeStyle = o.stroke.color; X.strokeText(K.text, 0, 0); }
  X.fillStyle = o.color || S.P.ink || '#111'; X.fillText(K.text, 0, 0);
  X.restore(); return K;
}
/* fit(X, str, {family,weight,box:{w,h},lineHeight,min,max}) → {size, layout} biggest size that fits */
function fit(X, str, o = {}) {
  let lo = o.min || 20, hi = o.max || 400, best = lo;
  for (let i = 0; i < 18; i++) { const mid = (lo + hi) / 2, L = layout(X, str, { ...o, size: mid, maxWidth: o.box.w }); if (L.width <= o.box.w && L.height + mid * .35 <= o.box.h && (o.maxLines ? L.lines.length <= o.maxLines : true)) { best = mid; lo = mid; } else hi = mid; }
  best = Math.floor(best); return { size: best, layout: layout(X, str, { ...o, size: best, maxWidth: o.box.w }) };
}
/* typewriter substring that keeps the joining form of the last letter (ZWJ) */
function typeSub(str, k) { const ch = [...westernDigits(str)], n = Math.round(clamp(k) * ch.length); const s = ch.slice(0, n).join(''); return n < ch.length && n > 0 && DUAL.has(ch[n - 1]) ? s + '‍' : s; }
/* slot(X, t, [[t0,'نص'],[t1,'نص ثاني'],…], {x,y,size,family,weight,color,align,dur,stagger,maxWidth,instant})
   خانة نص ثابتة المكان: عند كل مفتاح النص القديم يطلع لفوق ويختفي والجديد يطلع من تحت، كلمة كلمة، داخل شريط مقصوص.
   instant: true = أول نص يبين بلا دخول. يرجّع {i, text, k} (k = تقدّم دخول النص الحالي). */
function slot(X, t, keys, o = {}) {
  let i = -1; for (let n = 0; n < keys.length; n++) if (t >= keys[n][0]) i = n;
  const dur = o.dur ?? .5, st = o.stagger ?? .06, size = o.size || 80;
  const one = (str, t0, t1, first) => {
    const L = layout(X, str, o), n = L.words.length;
    let kin = 1;
    drawLayout(X, L, o.x ?? 540, o.y ?? 300, { align: o.align || 'center', color: o.color, perWord: (wi, w, box) => {
      const a = (first && o.instant) ? 1 : E.expoOut(prog(t, t0 + wi * st, t0 + wi * st + dur));
      const b = t1 == null ? 0 : E.expoIn(prog(t, t1 - dur * .7 + wi * st * .5, t1 + wi * st * .5));
      if (wi === 0) kin = a;
      if (a <= 0 || b >= 1) return { skip: true };
      return { dy: (1 - a) * size * 1.7 - b * size * 1.7, clip: { x: box.x - 30, y: box.base - size * 1.15, w: box.w + 60, h: size * 1.7 }, color: o.colorOf ? o.colorOf(wi, w) : undefined };
    } });
    return kin;
  };
  let k = 0;
  if (i >= 0) k = one(keys[i][1], keys[i][0], keys[i + 1] ? keys[i + 1][0] : null, i === 0);
  return { i, text: i >= 0 ? keys[i][1] : '', k };
}
/* text → offscreen canvas (for 3D textures / caching). returns {canvas, w, h} */
function textCanvas(str, o = {}) {
  const size = o.size || 200, pad = o.pad ?? Math.round(size * 0.35);
  const tmp = makeCanvas(8, 8).getContext('2d'); applyFont(tmp, { ...o, size }); str = westernDigits(str);
  tmp.direction = 'rtl'; const m = tmp.measureText(str);
  const w = Math.ceil(m.width + pad * 2), h = Math.ceil(size * 1.6 + pad * 2);
  const c = makeCanvas(w, h), X = c.getContext('2d'); applyFont(X, { ...o, size });
  X.direction = /[؀-ۿ]/.test(str) ? 'rtl' : 'ltr'; X.textAlign = 'center'; X.textBaseline = 'middle';
  if (o.glowBlur) { X.shadowColor = o.color || '#fff'; X.shadowBlur = o.glowBlur; }
  if (o.stroke) { X.lineJoin = 'round'; X.lineWidth = o.stroke.width; X.strokeStyle = o.stroke.color; X.strokeText(str, w / 2, h / 2 + size * 0.08); }
  X.fillStyle = o.color || '#ffffff'; X.fillText(str, w / 2, h / 2 + size * 0.08);
  return { canvas: c, w, h };
}
/* 2D particles: {count, seed, spawn:(i,r)=>({x,y,vx,vy,r,color,delay,life,shape:'circle'|'rect'|'tri'}), gravity, drag} → draw(X, lt) */
function particles2D(o = {}) {
  const n = o.count || 60, r = rng(o.seed ?? 3), P = [];
  for (let i = 0; i < n; i++) { const s = o.spawn ? o.spawn(i, r) : { x: r.range(0, S.W), y: r.range(0, S.H), vx: r.gauss() * 20, vy: -r.range(20, 80), r: r.range(2, 6) }; P.push({ life: 1e9, delay: 0, color: S.P.acc, shape: 'circle', rot: r() * 6.28, spin: r.range(-3, 3), ...s }); }
  const g = o.gravity || [0, 0], d = o.drag || 0;
  return {
    data: P,
    draw(X, lt, alpha = 1) {
      X.save();
      for (const p of P) {
        const a = lt - p.delay; if (a < 0 || a > p.life) continue;
        const disp = d > 0 ? (1 - Math.exp(-d * a)) / d : a, x = p.x + p.vx * disp + .5 * g[0] * a * a, y = p.y + p.vy * disp + .5 * g[1] * a * a;
        const k = p.life < 1e8 ? Math.sin(Math.PI * clamp(a / p.life)) : 1;
        X.globalAlpha = alpha * k; X.fillStyle = p.color;
        X.save(); X.translate(x, y); X.rotate(p.rot + p.spin * a);
        if (p.shape === 'rect') X.fillRect(-p.r, -p.r * .45, p.r * 2, p.r * .9);
        else if (p.shape === 'tri') { X.beginPath(); X.moveTo(0, -p.r); X.lineTo(p.r * .87, p.r * .5); X.lineTo(-p.r * .87, p.r * .5); X.closePath(); X.fill(); }
        else { X.beginPath(); X.arc(0, 0, p.r, 0, 6.2832); X.fill(); }
        X.restore();
      }
      X.restore();
    }
  };
}

/* ─────────────────────────── hand-drawn strokes ─────────────────────────── */
const _pathCache = new Map();
function pathInfo(src, smooth = true) {
  const key = typeof src === 'string' ? src : JSON.stringify(src) + smooth;
  if (_pathCache.has(key)) return _pathCache.get(key);
  let d = src;
  if (Array.isArray(src)) {                              // points → (catmull-rom) path string
    const p = src; d = `M${p[0][0]} ${p[0][1]}`;
    if (!smooth || p.length < 3) for (let i = 1; i < p.length; i++) d += ` L${p[i][0]} ${p[i][1]}`;
    else for (let i = 0; i < p.length - 1; i++) { const p0 = p[i - 1] || p[i], p1 = p[i], p2 = p[i + 1], p3 = p[i + 2] || p2; d += ` C${p1[0] + (p2[0] - p0[0]) / 6} ${p1[1] + (p2[1] - p0[1]) / 6} ${p2[0] - (p3[0] - p1[0]) / 6} ${p2[1] - (p3[1] - p1[1]) / 6} ${p2[0]} ${p2[1]}`; }
  }
  const el = document.createElementNS('http://www.w3.org/2000/svg', 'path'); el.setAttribute('d', d);
  const info = { d, path: new Path2D(d), len: el.getTotalLength(), el, at: l => { const q = el.getPointAtLength(l); return [q.x, q.y]; } };
  _pathCache.set(key, info); return info;
}
/* drawPath(X, svgD|points, k(0..1), {width,color,cap,smooth,tip:{r,color,glow},glow,from(0..1)}) → pen tip [x,y] */
function drawPath(X, src, k, o = {}) {
  const P = pathInfo(src, o.smooth !== false), L = P.len, a = clamp(o.from || 0) * L, b = clamp(k) * L;
  if (b <= a) return null;
  X.save(); X.lineCap = o.cap || 'round'; X.lineJoin = 'round'; X.lineWidth = o.width || 8; X.strokeStyle = o.color || S.P.acc;
  X.setLineDash([b - a, L + 10]); X.lineDashOffset = -a;
  if (o.glow) { X.shadowColor = o.glowColor || o.color || S.P.acc; X.shadowBlur = o.glow; }
  X.stroke(P.path); X.restore();
  const tip = P.at(b);
  if (o.tip && k < 1) { X.save(); X.fillStyle = o.tip.color || '#fff'; if (o.tip.glow) { X.shadowColor = o.tip.color || '#fff'; X.shadowBlur = o.tip.glow; } X.beginPath(); X.arc(tip[0], tip[1], o.tip.r || 7, 0, 6.2832); X.fill(); X.restore(); }
  return tip;
}


/* ─── الهوية: الخط من window.FXFONT (يضعه a05_build.py من theme.json) — Cairo افتراضياً ─── */
var F0 = G.FXFONT || 'Cairo';
FAMS = { display: F0, body: F0, num: F0, kufi: F0, cairo: F0 };
var FXW = { display: 900, kufi: 800 };          // «display» عند ماجد = لاليزار الثقيل ← خطّنا بوزن 900
const PAL = {
  dark:  { bg: '#0D162A', ink: '#F8F7F4', acc: '#E07A2E', clay: '#C15F3C', hi: '#F2A65A', mut: '#9AA6BD', ok: '#3DDC84' },
  light: { bg: '#F8F7F4', ink: '#0D162A', acc: '#E07A2E', clay: '#C15F3C', hi: '#F2A65A', mut: '#6B7690', ok: '#1FA463' },
};
/* الكلمات: من caps.json ({cards:[{w:[{t,s,e}]}]}) — كل بطاقة سطر برقمها (0،1،…) أو بـ'c'+رقمها */
function linesFrom(caps) {
  const cards = (caps && (caps.cards || caps)) || [];
  return cards.map((k, i) => { const words = (k.w || []).map(w => ({ w: w.t, s: w.s, e: w.e }));
    return { id: i, words, start: words.length ? words[0].s : k.s, end: words.length ? words[words.length - 1].e : k.e, text: words.map(w => w.w).join(' ') }; });
}
const norm = s => String(s || '').replace(/[ً-ٟـ«»،؟.!:]/g, '').trim();
function ctx(opt = {}) {
  const P = Object.assign({}, PAL[opt.theme || 'dark'], opt.P || {}); S.P = P;
  const LINES = opt.lines || linesFrom(opt.caps);
  const line = id => { const k = typeof id === 'string' && id[0] === 'c' ? +id.slice(1) : +id; const L = LINES[k]; if (!L) throw new Error('fx: سطر غير موجود ' + id); return L; };
  const wordTime = (id, i) => { const L = line(id), w = L.words[Math.max(0, Math.min(L.words.length - 1, i < 0 ? L.words.length + i : i))]; return w ? { s: w.s, e: w.e, w: w.w } : { s: L.start, e: L.end, w: '' }; };
  const all = () => LINES.flatMap(L => L.words);
  const C = {
    X: null, W: 1080, H: 1920, fps: 30, get P() { S.P = P; return P; }, get palette() { S.P = P; return P; },   // كل نداء يقرأ P يجعل ألوانه هي الافتراضية للنص
    E, ease: E, clamp, lerp, prog, map, smoothstep, fract, kf,
    at: (lt, a, b, ez = 'cubicOut') => (typeof ez === 'function' ? ez : E[ez])(prog(lt, a, b)),
    rng: (salt = '') => rng(hashStr('fx|' + salt)), seeded: rng, noise1, noise2, fbm, hash01,
    resetTransform: Y => (Y || C.X).setTransform(1, 0, 0, 1, 0, 0),
    // إيقاع: لا موسيقى ببيت ثابت عندنا — النبض صفر
    bpm: 0, spb: 0.5, beats: [], bars: [], beatIndex: () => -1, beatTime: () => 0, beatPhase: () => 0, beatPulse: () => 0, barIndex: () => -1, onBar: () => false, barPulse: () => 0, nearestBeat: t => t, section: () => null,
    // الكلام
    wordTime, lineSpan: id => { const L = line(id); return { s: L.start, e: L.end, text: L.text }; }, wordsOf: id => line(id).words,
    activeWord: t => { for (const L of LINES) for (let i = 0; i < L.words.length; i++) { const w = L.words[i]; if (t >= w.s && t < (L.words[i + 1] ? L.words[i + 1].s : w.e + 0.15)) return { line: L.id, i, ...w }; } return null; },
    findWord: (key, after = 0) => { const k = norm(key); const w = all().find(w => w.s >= after && norm(w.w).includes(k)); return w ? w.s : null; },
    // نص
    font: fontStr, F: fontStr, text: Object.assign((Y, s, x, y, o) => text(Y, s, x, y, o), { draw: text, layout, drawLayout, kashida, drawKashida, fit, typeSub, canvas: textCanvas, westernDigits, visualOrder, slot }), slot,
    num: (v, d = 0) => westernDigits(Number(v).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d })),
    needFont: fam => { try { return document.fonts.check('40px "' + fam + '"'); } catch (e) { return false; } }, rtl: true,
    particles2D, drawPath, pathInfo,
    win: () => ({ x: 0, y: 0, w: 1080, h: 1920, r: 0 }),
    images: opt.images || {}, img: n => (opt.images || {})[n],
    // الأصوات: الحركة تطلب مؤثراً ← يُجمع في window.FXCUES (بلا تكرار) ويُضاف إلى sfx.json عند الإخراج
    cue: (name, t, o = {}) => { const id = o.id || name + '@' + t.toFixed(2); if (!G.FXCUES) G.FXCUES = {}; if (!G.FXCUES[id]) G.FXCUES[id] = { name, t: +t.toFixed(3), d: o.d || 0, g: o.g || 0.03 }; },
    // الفيديو الحالي ملء الإطار (VIMG = صورة الإطار في محرّكنا) — مرّره كـ o.video أو o.draw
    video: Y => { const I = opt.frame ? opt.frame() : G.VIMG; if (I) (Y || C.X).drawImage(I, 0, 0, 1080, 1920); },
    get FX() { return G.FX; },
    // 6.11: مبادئ ديزني (FX.D) — fx.D.move / squash / lag / arc / stagger / dur / spring ، ومنحنياتها بالاسم في fx.at / kf: 'enter' 'exit' 'move' 'settle' 'ambient'
    get D() { return G.FX && G.FX.D; },
  };
  if (G.FX && G.FX.D) for (const [k, f] of Object.entries(G.FX.D.curves)) if (!E[k]) E[k] = f;
  /* فيزياء Rapier (حتمية، تُحسب مرة واحدة في init): const ph = await fx.physics({bodies:[…], floor:1560, walls:[70,1010], dur})
     ثم في draw: ph.draw(X, lt) · ph.pose(i, lt) · ph.hits — والأصوات: FXK.physicsCues(fx, ph, t0, {name:'thud'}) */
  C.physics = o => { if (!G.FX || !G.FX.physics) throw new Error('fx.physics: moves.js 6.11 غير محمّل'); G.FX.physics.url = G.RAPIER_URL || G.FX.physics.url || './vendor/rapier/rapier2d.mjs';
    /* حمّل الخط العربي قبل قياس الكلمات — وإلا تُقاس بخط بديل أضيق فتفيض الكلمة عن كبسولتها */
    const fl = (typeof document !== 'undefined' && document.fonts) ? Promise.all([900, 800, 700, 400].map(w => document.fonts.load(fontStr('display', w, 80), 'أبجد هوز حطي'))).catch(() => 0) : Promise.resolve();
    return fl.then(() => G.FX.physics(C, o)); };
  /* ── فصل الجسم (scripts/bodytrack.py ← pfr/%05d.png = الإطار بقناعه RGBA) — عقد ماجد نفسه: person(Y) يرسم المتحدث مقصوصاً ملء الإطار ── */
  const fitI = (Y, I, R) => { R = R || { x: 0, y: 0, w: 1080, h: 1920 }; const sw = I.naturalWidth || I.width, sh = I.naturalHeight || I.height, sc = Math.max(R.w / sw, R.h / sh), cw = R.w / sc, ch = R.h / sc;
    Y.drawImage(I, (sw - cw) / 2, (sh - ch) * 0.3, cw, ch, R.x, R.y, R.w, R.h); };
  C.person = (Y, R) => { const I = opt.person ? opt.person() : G.PIMG; if (!I) return false; fitI(Y || C.X, I, R); return true; };
  C.person.ok = () => !!(opt.person ? opt.person() : G.PIMG);
  /* إطار أو قصّ بوقت آخر (تجميد/صدى/نسخ): يُحمَّل عند أول طلب، والراسم ينتظر fx.settle() ثم يعيد رسم الإطار — نتيجة حتمية */
  const HELD = new Map(), idx = t => Math.max(1, Math.round(t * 30) + 1);
  const held = (src) => { let h = HELD.get(src); if (h) return h; const im = new Image(); h = { im, ok: false, bad: false };
    h.p = new Promise(res => { im.onload = () => { h.ok = true; res(); }; im.onerror = () => { h.bad = true; res(); }; }); im.src = src; HELD.set(src, h); return h; };
  const fSrc = opt.frameSrc || (i => 'vfr/' + String(i).padStart(5, '0') + '.jpg'), pSrc = opt.personSrc || (i => 'pfr/' + String(i).padStart(5, '0') + '.png');
  C.frameAt = (Y, t, R) => { const h = held(fSrc(idx(t))); if (!h.ok) return false; fitI(Y || C.X, h.im, R); return true; };
  C.personAt = (Y, t, R) => { const h = held(pSrc(idx(t))); if (!h.ok) return false; fitI(Y || C.X, h.im, R); return true; };
  C.personAt.ok = t => { const h = held(pSrc(idx(t))); return h.ok || !h.bad; };
  C.settle = () => Promise.all([...HELD.values()].map(h => h.p));
  C.pending = () => [...HELD.values()].filter(h => !h.ok && !h.bad).length;
  /* الوجه والكف (face.js / palm.js من bodytrack.py) — بإحداثيات الكانفس 1080×1920 */
  C.faceAt = t => { const F = G.FACE; if (!F || !F.pts || !F.pts.length || t < F.from - 0.05 || t > F.to + 0.05) return null;
    const p = F.pts[Math.min(F.pts.length - 1, Math.max(0, Math.round((t - F.from) * F.fps)))], sc = Math.max(1080 / F.sw, 1920 / F.sh), cw = 1080 / sc, ch = 1920 / sc, ox = (F.sw - cw) / 2, oy = (F.sh - ch) * 0.3;
    const x = (p[1] * F.sw - ox) * sc, y = (p[2] * F.sh - oy) * sc, w = p[3] * F.sw * sc, h = p[4] * F.sh * sc; return { x, y, w, h, mx: x + w / 2, my: y + h * 0.78 }; };
  C.palmAt = t => (typeof G.palmAt === 'function' ? G.palmAt(t) : null);
  C.env = t => { const E = G.ENV; if (!E || !E.length) return 0; return E[Math.max(0, Math.min(E.length - 1, Math.round(t * 30)))] || 0; };
  return C;
}
/* ── ضربات الفيزياء ← أصوات mksfx (FXCUES): t0 = بداية المشهد بثواني الريل · o: {name='thud', min=350 (قوة الضربة), gap=.09, max=.05 (أعلى gain)} ── */
function physicsCues(fx, ph, t0 = 0, o = {}) { let last = -9; const mn = o.min ?? 350, gap = o.gap ?? 0.09, mx = o.max ?? 0.05;
  (ph.hits || []).filter(h => h.v >= mn).forEach(h => { if (h.t - last < gap) return; last = h.t; fx.cue(o.name || 'thud', t0 + h.t, { id: 'ph' + h.i + '@' + (t0 + h.t).toFixed(3), g: +(mx * clamp(h.v / 1600, 0.35, 1)).toFixed(3) }); }); }

/* ══ HL — عدة «خط الشعرة» (6.11، من styles.js لماجد MIT؛ الفكرة من lucasmarkes/hairline MIT): خط رفيع واحد، ولون الهوية على الخط المهم فقط ══
   القواعد: لا تعبئة ملونة ولا توهج ولا ظل · المجسّم = حدّه الخارجي + خط طيّة باهت · الألواح معتمة بلون الخلفية وتُرسم من البعيد للقريب
   · الخطوط المساعدة متقطعة · لا كلام داخل الرسمة (الكلمة تحتها) · التتابع من نقطة اللمس 0.045 ث · التغيير بإيزنق settle طويل (0.7 ث)
   P = HL.iso({x,y,scale,rot}) أو HL.flat({x,y,scale}) · HL.solid(X,P,box,o,fx) · HL.plate · HL.ui · HL.guide · HL.dot · HL.line(X,pts,{k,closed,w,color,dash})
   الألوان من fx.P (ink · mut · acc · bg) — مرّر fx آخر وسيط */
const HL = (() => {
  const C30 = Math.cos(Math.PI / 6), TAU = Math.PI * 2, cl = clamp;
  const settle = cubicBezier(0.32, 0.72, 0, 1);
  const iso = (o = {}) => { const ox = o.x ?? 540, oy = o.y ?? 960, s = o.scale ?? 1, c = Math.cos(o.rot || 0), sn = Math.sin(o.rot || 0);
    const P = (x, y, z = 0) => { const a = x * c - y * sn, b = x * sn + y * c; return [ox + (a - b) * C30 * s, oy + (a + b) * 0.5 * s - z * s]; }; P.s = s; return P; };
  const flat = (o = {}) => { const ox = o.x || 0, oy = o.y || 0, s = o.scale ?? 1; const P = (x, y) => [ox + x * s, oy + y * s]; P.s = s; return P; };
  const rrect = (x0, y0, x1, y1, r, n = 6) => { r = Math.max(0, Math.min(r, (x1 - x0) / 2, (y1 - y0) / 2)); const out = [], cs = [[x1 - r, y0 + r, -Math.PI / 2], [x1 - r, y1 - r, 0], [x0 + r, y1 - r, Math.PI / 2], [x0 + r, y0 + r, Math.PI]];
    cs.forEach(([cx, cy, a0]) => { for (let i = 0; i <= n; i++) { const a = a0 + (i / n) * Math.PI / 2; out.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } }); return out; };
  const hull = pts => { const p = pts.map(q => [q[0], q[1]]).sort((a, b) => a[0] - b[0] || a[1] - b[1]); if (p.length < 3) return p;
    const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lo = [], up = [];
    for (const q of p) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
    for (let i = p.length - 1; i >= 0; i--) { const q = p[i]; while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
    return lo.slice(0, -1).concat(up.slice(0, -1)); };
  const at = (P, ring, z) => ring.map(q => P(q[0], q[1], z));
  const line = (X, pts, o = {}) => { const k = o.k ?? 1; if (k <= 0 || pts.length < 2) return; const P = o.closed ? pts.concat([pts[0]]) : pts;
    let L = 0; const seg = []; for (let i = 1; i < P.length; i++) { const d = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); seg.push(d); L += d; }
    let left = L * cl(k); X.save(); X.beginPath(); X.moveTo(P[0][0], P[0][1]);
    for (let i = 1; i < P.length && left > 0; i++) { const d = seg[i - 1]; if (d <= left) { X.lineTo(P[i][0], P[i][1]); left -= d; } else { const f = left / d; X.lineTo(lerp(P[i - 1][0], P[i][0], f), lerp(P[i - 1][1], P[i][1], f)); left = 0; } }
    if (o.closed && k >= 1) X.closePath(); X.lineWidth = o.w || 2.2; X.strokeStyle = o.color || '#000'; X.lineJoin = 'round'; X.lineCap = o.cap || 'round'; if (o.dash) X.setLineDash(o.dash); X.stroke(); X.restore(); };
  const fillPoly = (X, pts, col) => { X.save(); X.beginPath(); pts.forEach((q, i) => (i ? X.lineTo(q[0], q[1]) : X.moveTo(q[0], q[1]))); X.closePath(); X.fillStyle = col; X.fill(); X.restore(); };
  const ink = (F, o) => { const P = (F && F.P) || S.P || {}; return { ink: o.ink || P.ink || '#F8F7F4', mut: o.mut || P.mut || 'rgba(248,247,244,.38)', acc: o.acc || P.acc || '#E07A2E', bg: o.bg || P.bg || '#0D162A', w: o.lw || 2.6 }; };
  const solid = (X, P, box, o = {}, F) => { const c = ink(F, o), z0 = box.z0 || 0, z1 = box.z1 ?? 40, r = box.r ?? 14, b = box.b ?? 6;
    const foot = rrect(box.x0, box.y0, box.x1, box.y1, r), top = box.top ? rrect(box.top[0], box.top[1], box.top[2], box.top[3], r) : foot;
    const sil = hull(at(P, foot, z0).concat(at(P, top, z1))), inner = rrect((box.top || [box.x0])[0] + b, (box.top ? box.top[1] : box.y0) + b, (box.top ? box.top[2] : box.x1) - b, (box.top ? box.top[3] : box.y1) - b, Math.max(0, r - b));
    const k = o.k ?? 1; if (o.fill !== false && k > 0) fillPoly(X, sil, c.bg);
    line(X, sil, { k, closed: true, w: c.w, color: o.hi ? c.acc : c.ink });
    const kc = o.crease ?? cl((k - 0.35) / 0.65); if (kc > 0) line(X, at(P, inner, z1), { k: kc, closed: true, w: c.w * 0.72, color: o.hi === 'top' ? c.acc : c.mut });
    return { sil, top: at(P, top, z1) }; };
  const plate = (X, P, box, o = {}, F) => solid(X, P, Object.assign({ z1: (box.z0 || 0) + (box.th ?? 10), b: box.b ?? 5 }, box), o, F);
  const guide = (X, pts, o = {}, F) => line(X, pts, Object.assign({ dash: [7, 9], color: ink(F, o).mut }, o, { w: o.lw || 1.8 }));
  const dot = (X, p, o = {}, F) => { const c = ink(F, o), r = o.r || 6; X.save(); X.beginPath(); X.arc(p[0], p[1], r, 0, TAU); if (o.on) { X.fillStyle = o.hi ? c.acc : c.ink; X.fill(); } else { X.fillStyle = c.bg; X.fill(); X.lineWidth = c.w * 0.8; X.strokeStyle = o.hi ? c.acc : c.mut; X.stroke(); } X.restore(); };
  const ui = (X, P, o = {}, F) => { const c = ink(F, o), w = o.w || 420, h = o.h || 860, z = o.z || 0, k = o.k ?? 1, kind = o.kind || 'phone', n = o.rows ?? 5, step = 0.08;
    const kk = i => settle(cl((k * (1 + step * (n + 4)) - i * step))), Q = pts => pts.map(q => P(q[0], q[1], z)), R = kind === 'phone' ? Math.min(w, h) * 0.14 : 22;
    line(X, Q(rrect(0, 0, w, h, R, 8)), { k: kk(0), closed: true, w: c.w, color: c.ink });
    if (kind === 'phone') line(X, Q(rrect(w * 0.36, 18, w * 0.64, 40, 11, 4)), { k: kk(1), closed: true, w: c.w * 0.8, color: c.mut });
    else line(X, Q([[0, 64], [w, 64]]), { k: kk(1), w: c.w * 0.8, color: c.mut });
    const y0 = kind === 'phone' ? 96 : 104, pad = w * 0.1;
    line(X, Q(rrect(w - pad - 64, y0, w - pad, y0 + 64, 32, 6)), { k: kk(2), closed: true, w: c.w * 0.85, color: c.mut });
    line(X, Q([[w - pad - 90, y0 + 22], [pad + w * 0.25, y0 + 22]]), { k: kk(2), w: c.w, color: c.ink });
    line(X, Q([[w - pad - 90, y0 + 46], [pad + w * 0.45, y0 + 46]]), { k: kk(3), w: c.w * 0.8, color: c.mut });
    const rh = Math.min(96, (h - y0 - 240) / Math.max(1, n));
    for (let i = 0; i < n; i++) { const y = y0 + 110 + i * rh, hi = o.hiRow === i;
      line(X, Q(rrect(pad, y, w - pad, y + rh - 22, 16, 5)), { k: kk(4 + i), closed: true, w: c.w * (hi ? 1 : 0.8), color: hi ? c.acc : c.mut });
      line(X, Q([[w - pad - 24, y + (rh - 22) / 2], [pad + 24 + (w - pad * 2) * (0.25 + 0.12 * ((i * 37) % 3)), y + (rh - 22) / 2]]), { k: kk(4 + i), w: c.w, color: hi ? c.acc : c.ink }); }
    const by = h - 150; line(X, Q(rrect(pad, by, w - pad, by + 78, 39, 7)), { k: kk(4 + n), closed: true, w: c.w, color: o.hiRow === 'cta' ? c.acc : c.ink });
    return { at: (x, y) => P(x, y, z) }; };
  // شبكة نقاط أيزومترية للخلفية (سطح hairline)
  const grid = (X, o = {}, F) => { const c = ink(F, o), P = iso({ x: 540, y: 960, scale: 1 }), sp = o.step || 60; X.save(); X.fillStyle = o.color || c.mut; X.globalAlpha *= o.alpha ?? 0.35;
    for (let i = -24; i <= 24; i++) for (let j = -24; j <= 24; j++) { const p = P(i * sp, j * sp); if (p[0] > -4 && p[0] < 1084 && p[1] > -4 && p[1] < 1924) { X.beginPath(); X.arc(p[0], p[1], o.r || 1.6, 0, TAU); X.fill(); } } X.restore(); };
  const stagger = (i, a, step = 0.045) => Math.abs(i - a) * step;
  return { iso, flat, rrect, hull, at, line, fill: fillPoly, solid, plate, guide, dot, ui, grid, stagger, settle, ease: settle, DUR: 0.7 };
})();

G.FXK = { ctx, linesFrom, PAL, E, kf, prog, clamp, lerp, fontStr, text, layout, drawLayout, drawPath, westernDigits, HL, physicsCues, setFonts: f => { FAMS = Object.assign(FAMS, f); }, setWeights: w => Object.assign(FXW, w) };
})();
