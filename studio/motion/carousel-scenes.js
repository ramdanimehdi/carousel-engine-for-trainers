/* ══════ carousel-scenes.js — المشاهد الشارحة المتحركة (9 ديسمبر 2026) ══════
   الحركات الثماني التي سجّلناها من المراجع وكانت «تنقصنا» في reference/motion-library.md:
     road      طريق إلى الهدف: عناصر تصطدم، ثم «أنت» تقفز في الوسط            (bigReport · الغلاف)
     neon      لوحة نيون معلّقة: حبل يُسحب، الكلمة تنطفئ ثم تعود             (neonSwitch · الغلاف)
     phone     شاشة جوال: نقرة على مفتاح، بطاقات تتبدّل، نجمة تضيء وتُشطب    (neonSwitch · قبل/بعد)
     scan      خط فحص يمسح الرقم الكبير ويكشف ثغرات داخله، وشريط يمتلئ        (scanReport · الرقم)
     grid      شبكة نوافذ تمتلئ واحدة واحدة، وعدّاد أيام يتقدّم               (scanReport · الحجم والسرعة)
     iso       سفينة أيزومترك: حاوية ترتفع وتنقلب، وحبّة حالة تتبدّل           (stepCards · الغلاف)
     conveyor  خط إنتاج: ثلاث أدوات تنزل على الورقة، وسير ينقلها              (stepCards · الوكلاء)
     sorter    ذراع تفرز الأوراق إلى صندوقين (الأداة / الإنسان)              (stepCards · تقسيم العمل)

   القواعد (نفس قواعد carousel-motion.js):
   1) الإطار الأول = الإطار الأخير = الحالة النهائية المقروءة، فيعيد إنستغرام الفيديو بلا قفزة.
   2) الشريحة الثابتة (PNG) هي الإطار الأخير نفسه: SC.still يرسمه.
   3) الكلمة العربية لا تُقسَّم حروفاً. الألوان من الستايل (ink / acc / bg).

   الاستعمال في الشريحة: "fig": {"type": "scene", "name": "grid", ...خيارات المشهد}، والشريحة "anim": true.
   الاستوديو: style-copy.js يضع الصورة الثابتة، وهذا الملف يحرّكها في فيديو الشريحة (reelsPlan / reelsDraw). */
(function () {
  const G = window, TAU = Math.PI * 2, T0 = 6.6;
  const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const pr = (t, a, b) => cl((t - a) / (b - a));
  const lp = (a, b, k) => a + (b - a) * k;
  const eo = u => 1 - Math.pow(1 - cl(u), 3);
  const eio = u => { u = cl(u); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; };
  const back = u => { u = cl(u); const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2); };
  const rr = (X, x, y, w, h, r) => { X.beginPath(); if (X.roundRect) X.roundRect(x, y, w, h, r); else X.rect(x, y, w, h); };
  const FONT = () => (G.ED && G.ED.disp) || 'Cairo';
  const txt = (X, s, x, y, size, col, o = {}) => { X.save(); X.font = (o.w || 800) + ' ' + size + 'px "' + (o.f || 'Cairo') + '", "Cairo", sans-serif'; if (o.max) { const mw = X.measureText(String(s)).width; if (mw > o.max) { size = size * o.max / mw; X.font = (o.w || 800) + ' ' + size + 'px "' + (o.f || 'Cairo') + '", "Cairo", sans-serif'; } } X.fillStyle = col; X.textAlign = o.al || 'center'; X.textBaseline = 'middle'; X.direction = o.dir || 'rtl'; if (o.glow) { X.shadowColor = o.glow; X.shadowBlur = o.gb || 24; } X.fillText(String(s), x, y); X.restore(); };
  const seed = n => { let s = n * 9301 + 49297; return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; }; };
  const ring = (X, x, y, k, col, r0 = 10, r1 = 60, lw = 5) => { if (k <= 0 || k >= 1) return; X.save(); X.globalAlpha = 0.7 * (1 - k); X.strokeStyle = col; X.lineWidth = lw; X.beginPath(); X.arc(x, y, lp(r0, r1, eo(k)), 0, TAU); X.stroke(); X.restore(); };
  const check = (X, x, y, s, col, k = 1) => { if (k <= 0) return; X.save(); X.strokeStyle = col; X.lineWidth = s * 0.16; X.lineCap = 'round'; X.lineJoin = 'round'; X.beginPath();
    const P = [[x - s * 0.36, y], [x - s * 0.1, y + s * 0.26], [x + s * 0.4, y - s * 0.3]], L1 = Math.hypot(P[1][0] - P[0][0], P[1][1] - P[0][1]), L2 = Math.hypot(P[2][0] - P[1][0], P[2][1] - P[1][1]), d = (L1 + L2) * cl(k);
    X.moveTo(P[0][0], P[0][1]); if (d <= L1) X.lineTo(lp(P[0][0], P[1][0], d / L1), lp(P[0][1], P[1][1], d / L1)); else { X.lineTo(P[1][0], P[1][1]); X.lineTo(lp(P[1][0], P[2][0], (d - L1) / L2), lp(P[1][1], P[2][1], (d - L1) / L2)); } X.stroke(); X.restore(); };
  const person = (X, x, y, s, col) => { X.save(); X.fillStyle = col; X.beginPath(); X.arc(x, y - s * 0.34, s * 0.2, 0, TAU); X.fill(); rr(X, x - s * 0.3, y - s * 0.08, s * 0.6, s * 0.5, s * 0.22); X.fill(); X.restore(); };
  const sparks = (X, x, y, k, col, n = 8, r = 46) => { if (k <= 0 || k >= 1) return; X.save(); X.strokeStyle = col; X.lineWidth = 5; X.lineCap = 'round'; X.globalAlpha = 1 - k;
    for (let i = 0; i < n; i++) { const a = i * TAU / n + 0.3, r0 = r * (0.4 + 0.6 * eo(k)), r1 = r0 + 18 * (1 - k); X.beginPath(); X.moveTo(x + Math.cos(a) * r0, y + Math.sin(a) * r0); X.lineTo(x + Math.cos(a) * r1, y + Math.sin(a) * r1); X.stroke(); } X.restore(); };
  const pill = (X, cx, cy, s, size, bg, fg) => { X.save(); X.font = '800 ' + size + 'px "Cairo", sans-serif'; const w = X.measureText(s).width + size * 1.4, h = size * 1.7; rr(X, cx - w / 2, cy - h / 2, w, h, h / 2); X.fillStyle = bg; X.fill(); X.restore(); txt(X, s, cx, cy + 1, size, fg); };
  const shield = (X, x, y, s, col) => { X.save(); X.translate(x, y); X.fillStyle = col; X.beginPath(); X.moveTo(0, -s * 0.5); X.lineTo(s * 0.42, -s * 0.34); X.lineTo(s * 0.38, s * 0.1); X.quadraticCurveTo(s * 0.3, s * 0.38, 0, s * 0.52); X.quadraticCurveTo(-s * 0.3, s * 0.38, -s * 0.38, s * 0.1); X.lineTo(-s * 0.42, -s * 0.34); X.closePath(); X.fill(); X.restore(); };
  const gear = (X, x, y, s, col) => { X.save(); X.translate(x, y); X.fillStyle = col; X.beginPath(); for (let i = 0; i < 16; i++) { const a = i * TAU / 16, r = i % 2 ? s * 0.36 : s * 0.5; X.lineTo(Math.cos(a) * r, Math.sin(a) * r); } X.closePath(); X.fill(); X.fillStyle = '#FFFFFF'; X.beginPath(); X.arc(0, 0, s * 0.16, 0, TAU); X.fill(); X.restore(); };
  const cursorTap = (X, x, y, s = 1) => { X.save(); X.translate(x, y); X.scale(s, s); X.fillStyle = '#FFFFFF'; X.strokeStyle = '#121212'; X.lineWidth = 3; X.beginPath(); X.moveTo(0, 0); X.lineTo(0, 44); X.lineTo(11, 33); X.lineTo(20, 52); X.lineTo(28, 48); X.lineTo(19, 30); X.lineTo(34, 30); X.closePath(); X.fill(); X.stroke(); X.restore(); };

  const SC = G.SC = { T: T0, scenes: {} };
  /* أدوات الرسم المشتركة لمن يبتكر مشهداً جديداً (motion/my-scenes.js): const { pr, eo, txt, ring } = SC.h */
  SC.h = { TAU, cl, pr, lp, eo, eio, back, rr, txt, ring, check, person, sparks, pill, shield, gear, cursorTap, seed, font: FONT };
  /* كل مشهد: {W, H, draw(X, t, o, c)}. c = الألوان {ink, acc, bg, mut, paper}. t من 0 إلى T0، وما بعدها = الحالة النهائية */

  /* ── 1) road: طريق إلى الهدف ── o: {goal='الهدف', you='أنت'} */
  SC.scenes.road = { W: 900, H: 560, draw(X, t, o, c) {
    const W = 900, H = 560, top = 120, bot = 540, cx = 450, hw = k => lp(70, 330, k);
    const Y = k => lp(top, bot, k), roadX = (k, s) => cx + s * hw(k);
    X.save(); X.fillStyle = c.paper; X.beginPath(); X.moveTo(roadX(0, -1), top); X.lineTo(roadX(0, 1), top); X.lineTo(roadX(1, 1), bot); X.lineTo(roadX(1, -1), bot); X.closePath(); X.fill();
    X.strokeStyle = c.ink; X.lineWidth = 4; X.stroke(); X.setLineDash([22, 18]); X.lineDashOffset = -80 * eio(pr(t, 0.6, 2.0)); X.strokeStyle = c.mut; X.lineWidth = 4; X.beginPath(); X.moveTo(cx, top + 6); X.lineTo(cx, bot - 6); X.stroke(); X.restore();
    /* الهدف: لوحة بعلَم */
    rr(X, cx - 120, 24, 240, 78, 16); X.fillStyle = c.ink; X.fill(); txt(X, o.goal || 'الهدف', cx + 14, 64, 34, '#FFFFFF', { max: 170 });
    X.save(); X.strokeStyle = c.acc; X.lineWidth = 5; X.beginPath(); X.moveTo(cx - 92, 86); X.lineTo(cx - 92, 40); X.stroke(); X.fillStyle = c.acc; X.beginPath(); X.moveTo(cx - 90, 40); X.lineTo(cx - 60, 50); X.lineTo(cx - 90, 60); X.fill(); X.restore();
    /* العناصر الثلاثة تتقدم ثم تصطدم عند منتصف الطريق */
    const go = eio(pr(t, 0.6, 1.6)), back0 = eio(pr(t, 2.5, 4.0)), kk = go * (1 - back0), crash = pr(t, 1.6, 2.0);
    const items = [[-0.62, 'bld'], [0, 'coin'], [0.62, 'chip']];
    items.forEach(([s, ty], i) => { const k = lp(0.86, 0.5, kk) + (crash > 0 && crash < 1 ? Math.sin(crash * 20 + i) * 0.01 : 0), x = roadX(k, s * 0.7), y = Y(k) - 30, z = lp(1, 0.62, (Y(k) - top) < 0 ? 0 : 1 - (k - 0.3) / 0.7) ;
      X.save(); X.translate(x, y); const sz = 46 + 22 * k; X.fillStyle = i === 1 ? c.acc : c.ink; X.strokeStyle = c.ink; X.lineWidth = 3;
      if (ty === 'bld') { X.fillRect(-sz / 2, -sz, sz, sz * 1.3); X.fillStyle = '#FFFFFF'; for (let a = 0; a < 3; a++) for (let b = 0; b < 2; b++) X.fillRect(-sz / 2 + 7 + b * sz * 0.48, -sz + 8 + a * sz * 0.38, sz * 0.26, sz * 0.22); }
      else if (ty === 'coin') { X.beginPath(); X.arc(0, -sz * 0.3, sz * 0.55, 0, TAU); X.fill(); X.stroke(); txt(X, '$', 0, -sz * 0.3, sz * 0.6, '#FFFFFF'); }
      else { rr(X, -sz * 0.45, -sz * 0.75, sz * 0.9, sz * 0.9, 6); X.fill(); X.fillStyle = c.acc; X.fillRect(-sz * 0.2, -sz * 0.5, sz * 0.4, sz * 0.4); X.strokeStyle = c.ink; for (let p = -1; p <= 1; p++) { X.beginPath(); X.moveTo(-sz * 0.6, -sz * 0.3 + p * sz * 0.22); X.lineTo(-sz * 0.45, -sz * 0.3 + p * sz * 0.22); X.moveTo(sz * 0.45, -sz * 0.3 + p * sz * 0.22); X.lineTo(sz * 0.6, -sz * 0.3 + p * sz * 0.22); X.stroke(); } }
      X.restore(); });
    if (crash > 0 && crash < 1) sparks(X, cx, Y(0.46), crash, c.acc, 10, 60);
    /* «أنت»: تسقط، يبقى مكانها إطار منقّط، ثم تقفز واقفة بحلقات */
    const fall = eo(pr(t, 0, 0.6)), up = back(pr(t, 2.0, 2.5)), gone = t > 0.05 && t < 2.0, yy = Y(0.42) - 40;
    if (t > 0.6 && t < 2.2) { X.save(); X.setLineDash([10, 10]); X.strokeStyle = c.mut; X.lineWidth = 4; rr(X, cx - 48, yy - 70, 96, 120, 18); X.stroke(); X.restore(); }
    const py = t < 2.0 ? yy + 300 * fall : yy + 120 * (1 - up), pa = t < 2.0 ? 1 - fall : 1;
    if (pa > 0.01) { X.save(); X.globalAlpha = pa; person(X, cx, py, 110, c.acc); txt(X, o.you || 'أنت', cx, py + 56, 30, c.ink); X.restore(); }
    const rk = pr(t, 2.1, 2.9); ring(X, cx, yy, rk, c.acc, 40, 150, 6); ring(X, cx, yy, pr(t, 2.3, 3.1), c.acc, 40, 190, 4);
    if (rk > 0 && rk < 1) { X.save(); X.strokeStyle = c.acc; X.lineWidth = 5; X.lineCap = 'round'; X.globalAlpha = 1 - rk; for (let i = 0; i < 8; i++) { const a = i * TAU / 8, r0 = 80 + 40 * rk; X.beginPath(); X.moveTo(cx + Math.cos(a) * r0, yy + Math.sin(a) * r0); X.lineTo(cx + Math.cos(a) * (r0 + 30), yy + Math.sin(a) * (r0 + 30)); X.stroke(); } X.restore(); }
  } };

  /* ── 2) neon: لوحة نيون معلّقة ── o: {text='أطفئ', word='الاقتراحات', icon (حرف أو رمز قصير)} */
  SC.scenes.neon = { W: 900, H: 560, draw(X, t, o, c) {
    const sw = t < 1.0 ? Math.sin(t * TAU * 1.1) * 0.03 * (1 - t) : 0, px = 450, py = 0;
    X.save(); X.translate(px, py); X.rotate(sw); X.translate(-px, -py);
    X.strokeStyle = c.mut; X.lineWidth = 4; X.beginPath(); X.moveTo(450, 0); X.lineTo(250, 110); X.moveTo(450, 0); X.lineTo(650, 110); X.stroke();
    rr(X, 110, 100, 680, 300, 34); X.fillStyle = '#141414'; X.fill(); X.strokeStyle = '#2A2A2A'; X.lineWidth = 6; X.stroke();
    txt(X, o.text || 'أطفئ', 450, 180, 54, '#FFFFFF', { max: 600 });
    /* النيون: مضاء، ينطفئ 1.2-2.4، ثم يعود بوميض 2.4-3.2 */
    let on = 1; if (t >= 1.2 && t < 2.4) on = 1 - pr(t, 1.2, 1.5); else if (t >= 2.4 && t < 3.2) { const f = pr(t, 2.4, 3.2); on = (Math.sin(f * 40) > 0.2 || f > 0.8) ? f : 0.1; }
    const col = on > 0.5 ? c.acc : '#5A5A5A';
    txt(X, o.word || 'الاقتراحات', 450, 300, 96, col, { max: 600, f: FONT(), glow: on > 0.5 ? c.acc : null, gb: 18 + 26 * on });
    if (on > 0.5) txt(X, o.word || 'الاقتراحات', 450, 300, 96, col, { max: 600, f: FONT(), glow: c.acc, gb: 8 });
    /* الحبل والأيقونة */
    const pull = t >= 1.0 && t < 1.8 ? Math.sin(pr(t, 1.0, 1.8) * Math.PI) * Math.exp(-pr(t, 1.0, 1.8) * 2) * 60 : 0, cy = 470 + pull;
    X.strokeStyle = c.mut; X.lineWidth = 4; X.beginPath(); X.moveTo(720, 400); X.lineTo(720, cy - 30); X.stroke();
    X.beginPath(); X.arc(720, cy, 30, 0, TAU); X.fillStyle = c.acc; X.fill(); X.beginPath(); X.arc(720, cy, 10, 0, TAU); X.fillStyle = '#FFFFFF'; X.fill();
    if (t >= 1.0 && t < 1.6) sparks(X, 720, cy, pr(t, 1.0, 1.6), c.acc, 8, 44);
    X.restore();
  } };

  /* ── 3) phone: شاشة جوال ومفتاح ── o: {cards:['…'] (4)، on='اقتراحات', off='ترتيب زمني'} */
  SC.scenes.phone = { W: 900, H: 700, draw(X, t, o, c) {
    const P0 = 470, PW = 360;
    rr(X, P0, 20, PW, 660, 52); X.fillStyle = '#FFFFFF'; X.fill(); X.strokeStyle = c.ink; X.lineWidth = 8; X.stroke(); rr(X, P0 + PW / 2 - 50, 38, 100, 18, 9); X.fillStyle = c.ink; X.fill();
    /* الحالة: مطفأ (زمني) في البداية والنهاية، ومشغّل بين 1.0 و2.4 */
    const onK = t >= 1.0 && t < 2.4 ? 1 : 0, swap = t < 2.4 ? eio(pr(t, 1.2, 1.4)) : 1 - eio(pr(t, 2.6, 3.0));
    const cards = o.cards || ['منشور', 'منشور', 'منشور', 'منشور'];
    for (let i = 0; i < 4; i++) { const y = 90 + i * 140, outX = -PW * swap;
      X.save(); rr(X, P0 + 24, y, PW - 48, 120, 18); X.clip();
      rr(X, P0 + 24 + outX, y, PW - 48, 120, 18); X.fillStyle = '#F1EFEA'; X.fill(); txt(X, cards[i] || 'منشور', P0 + PW - 70 + outX, y + 44, 26, c.ink, { al: 'right' });
      X.save(); X.strokeStyle = c.mut; X.lineWidth = 4; X.beginPath(); X.arc(P0 + 70 + outX, y + 60, 18, 0, TAU); X.moveTo(P0 + 70 + outX, y + 60); X.lineTo(P0 + 70 + outX, y + 48); X.moveTo(P0 + 70 + outX, y + 60); X.lineTo(P0 + 80 + outX, y + 64); X.stroke(); X.restore();
      const inX = PW * (1 - swap); rr(X, P0 + 24 + inX, y, PW - 48, 120, 18); X.fillStyle = i % 2 ? c.acc : c.ink; X.fill(); txt(X, '+', P0 + 70 + inX, y + 60, 50, '#FFFFFF'); txt(X, o.on || 'مقترح لك', P0 + PW - 70 + inX, y + 60, 28, '#FFFFFF', { al: 'right' });
      X.restore(); }
    /* سهم الزمن يُرسم من أعلى لأسفل */
    const ar = t < 1.2 ? 1 : t < 2.6 ? 1 - pr(t, 1.2, 1.4) : pr(t, 2.6, 3.0);
    if (ar > 0) { X.save(); X.strokeStyle = c.ink; X.lineWidth = 6; X.lineCap = 'round'; X.beginPath(); X.moveTo(P0 - 30, 100); X.lineTo(P0 - 30, 100 + 520 * ar); X.stroke(); if (ar > 0.98) { X.beginPath(); X.moveTo(P0 - 46, 600); X.lineTo(P0 - 30, 622); X.lineTo(P0 - 14, 600); X.stroke(); } X.restore(); }
    /* المفتاح والنجمة والحسابات المتابَعة */
    const sx = 140, sy = 330, kn = t >= 1.0 && t < 2.4 ? eo(pr(t, 1.0, 1.15)) : (t >= 2.4 ? 1 - eo(pr(t, 2.4, 2.55)) : 0);
    rr(X, sx, sy, 150, 80, 40); X.fillStyle = kn > 0.5 ? c.acc : '#C9C6BF'; X.fill(); X.beginPath(); X.arc(sx + 40 + 70 * kn, sy + 40, 32, 0, TAU); X.fillStyle = '#FFFFFF'; X.fill();
    ring(X, sx + 75, sy + 40, pr(t, 1.0, 1.5), c.acc, 30, 110); ring(X, sx + 75, sy + 40, pr(t, 2.4, 2.9), c.acc, 30, 110);
    const st = (x, y, r) => { X.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr2 = i % 2 ? r * 0.45 : r; X.lineTo(x + Math.cos(a) * rr2, y + Math.sin(a) * rr2); } X.closePath(); };
    st(215, 200, 64); X.fillStyle = onK ? c.acc : '#D8D5CE'; X.fill();
    if (!onK) { X.save(); X.strokeStyle = c.ink; X.lineWidth = 8; X.lineCap = 'round'; X.beginPath(); X.moveTo(150, 150); X.lineTo(280, 250); X.stroke(); X.restore(); }
    const pulse = pr(t, 2.6, 3.0);
    for (let i = 0; i < 3; i++) { const x = 140 + i * 75, y = 540, s = 1 + 0.25 * Math.sin(Math.PI * pulse); X.save(); X.translate(x + 30, y); X.scale(s, s); X.beginPath(); X.arc(0, 0, 30, 0, TAU); X.fillStyle = onK ? '#D8D5CE' : c.acc; X.fill(); person(X, 0, 8, 34, '#FFFFFF'); X.restore(); }
    /* المؤشر يقترب من المفتاح وينقر */
    const cu = t < 1.0 ? pr(t, 0.1, 0.9) : t < 2.4 ? 1 : 1, ca = t < 0.1 ? 0 : t < 3.0 ? 1 : 1 - pr(t, 3.0, 3.4);
    if (ca > 0) { X.save(); X.globalAlpha = ca; const tap = (t > 1.0 && t < 1.15) || (t > 2.4 && t < 2.55) ? 0.85 : 1; cursorTap(X, lp(360, sx + 90, eo(cu)), lp(520, sy + 50, eo(cu)), tap); X.restore(); }
  } };

  /* ── 4) scan: الرقم الكبير، خط فحص يمسحه فيكشف ثغرات داخله، وشريط يمتلئ ── o: {num='38%', holes=7, segs=4} */
  SC.scenes.scan = { W: 900, H: 460, draw(X, t, o, c) {
    const W = 900, H = 460, barY = H - 46, nH = barY - 30, segs = o.segs || 4, size = o.size || 300;
    txt(X, o.num || '38%', W / 2, nH / 2 + 10, size, c.ink, { w: 900, f: FONT(), dir: 'ltr' });
    if (!o._pts) o._pts = SC.maskPts({ text: o.num || '38%', size, font: FONT(), align: 'center', dir: 'ltr', dy: nH / 2 + 10 }, W, nH, o.holes || 7);
    const pts = o._pts;
    const sx = t < 0.8 ? -1 : t < 1.8 ? lp(W, 0, eio(pr(t, 0.8, 1.8))) : t < 2.8 ? lp(0, W, eio(pr(t, 1.8, 2.8))) : -1;
    pts.forEach(p => { let a; if (t < 0.6) a = 1 - pr(t, 0, 0.6); else if (t < 0.8) a = 0; else if (t < 1.8) a = p[0] >= sx ? 1 : 0; else a = 1;
      if (t >= 0.8 && t < 1.8 && a) { const tp = 0.8 + (1 - p[0] / W); ring(X, p[0], p[1], pr(t, tp, tp + 0.5), c.acc, 6, 34, 4); }
      if (a <= 0) return; X.save(); X.globalAlpha = a; X.beginPath(); X.arc(p[0], p[1], 11, 0, TAU); X.fillStyle = c.bg; X.fill(); X.lineWidth = 4; X.strokeStyle = c.acc; X.stroke(); X.restore();
      ring(X, p[0], p[1], pr(t, 3.2, 3.8), c.acc, 11, 44, 5); });
    if (sx >= 0) { X.save(); const g = X.createLinearGradient(sx - 40, 0, sx + 40, 0); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.5, c.acc); g.addColorStop(1, 'rgba(0,0,0,0)'); X.globalAlpha = 0.25; X.fillStyle = g; X.fillRect(sx - 40, 0, 80, nH); X.globalAlpha = 1; X.fillStyle = c.acc; X.fillRect(sx - 2.5, 0, 5, nH); X.beginPath(); X.arc(sx, 4, 10, 0, TAU); X.shadowColor = c.acc; X.shadowBlur = 20; X.fill(); X.restore(); }
    const prog = t < 0.6 ? 1 - pr(t, 0, 0.6) : t < 0.8 ? 0 : t < 2.8 ? pr(t, 0.8, 2.8) : 1, flash = t > 3.2 && t < 3.6, sw = (W - 20 * (segs - 1)) / segs;
    for (let j = 0; j < segs; j++) { const x = W - (j + 1) * sw - j * 20, f = cl(prog * segs - j); rr(X, x, barY, sw, 26, 13); X.fillStyle = c.paper; X.fill(); if (f > 0) { rr(X, x + sw * (1 - f), barY, sw * f, 26, 13); X.fillStyle = flash ? c.ink : c.acc; X.fill(); } }
  } };

  /* ── 5) grid: شبكة نوافذ تمتلئ ── o: {n=8, days=12, label} */
  SC.scenes.grid = { W: 900, H: 640, draw(X, t, o, c) {
    const n = o.n || 8, cols = 4, rows = Math.ceil(n / cols), cw = 200, ch = 170, g = 30, x0 = 900 - cw, days = o.days || 12;
    const order = i => i; /* من اليمين، الصف الأعلى ثم الأسفل */
    const reset = t >= 0.2 && t < 0.6 ? pr(t, 0.2, 0.4) : 0, fillAt = i => 0.6 + i * (2.2 / n), done = i => t < 0.2 || t >= fillAt(i) + 0.2 ? 1 : (t >= 0.6 ? pr(t, fillAt(i), fillAt(i) + 0.2) : 1 - reset);
    for (let i = 0; i < n; i++) { const r = Math.floor(i / cols), j = i % cols, x = x0 - j * (cw + g) + 0, y = r * (ch + g);
      rr(X, x, y, cw, ch, 16); X.fillStyle = '#FFFFFF'; X.fill(); X.strokeStyle = c.ink; X.lineWidth = 4; X.stroke();
      X.fillStyle = c.ink; X.fillRect(x, y + 34, cw, 3); for (let d = 0; d < 3; d++) { X.beginPath(); X.arc(x + cw - 22 - d * 18, y + 18, 5, 0, TAU); X.fill(); }
      const k = done(i), rnd = seed(i + 3);
      for (let a = 0; a < 2; a++) for (let b = 0; b < 3; b++) { const q = a * 3 + b, kq = cl(k * 6 - q), sx = x + cw - 26 - (b + 1) * 52 + 8, sy = y + 52 + a * 54; if (kq <= 0) { rr(X, sx, sy, 40, 40, 6); X.fillStyle = '#ECEAE4'; X.fill(); continue; }
        const isAcc = rnd() < 0.25; X.save(); X.translate(sx + 20, sy + 20); X.scale(eo(kq), eo(kq)); rr(X, -20, -20, 40, 40, 6); X.fillStyle = isAcc ? c.acc : c.ink; X.fill(); X.restore(); }
      if (t >= 0.6 && t < 2.9 && t >= fillAt(i) && t < fillAt(i) + 0.28) cursorTap(X, x + cw * 0.3, y + ch * 0.55, 0.9); }
    /* الأيام */
    const dy = rows * (ch + g) + 30, dw = (900 - 11 * 14) / days, lit = t < 0.2 ? days : t < 0.6 ? Math.round(days * (1 - pr(t, 0.2, 0.4))) : t < 2.8 ? Math.floor(days * pr(t, 0.6, 2.8)) : days;
    for (let d = 0; d < days; d++) { const x = 900 - (d + 1) * dw - d * 14; rr(X, x, dy, dw, 46, 23); X.fillStyle = d < lit ? c.acc : '#E4E1DA'; X.fill(); }
    if (o.label) txt(X, o.label, 450, dy + 90, 34, c.ink);
  } };

  /* ── 6) iso: سفينة أيزومترك ── o: {steps:['يراجع','يصلح','يوافق']} */
  SC.scenes.iso = { W: 900, H: 600, draw(X, t, o, c) {
    const st = o.steps || ['يراجع', 'يصلح', 'يوافق'], ix = (a, b) => [450 + (a - b) * 0.866 * 1, 330 + (a + b) * 0.5], box = (a, b, h, w, d, top, l, r) => {
      const p = (u, v, z) => { const q = ix(u, v); return [q[0], q[1] - z]; }, A = p(a, b, h), B = p(a + w, b, h), C = p(a + w, b + d, h), D = p(a, b + d, h), B0 = p(a + w, b, 0), C0 = p(a + w, b + d, 0), D0 = p(a, b + d, 0);
      X.beginPath(); X.moveTo(...A); X.lineTo(...B); X.lineTo(...C); X.lineTo(...D); X.closePath(); X.fillStyle = top; X.fill(); X.strokeStyle = c.ink; X.lineWidth = 3; X.stroke();
      X.beginPath(); X.moveTo(...D); X.lineTo(...C); X.lineTo(...C0); X.lineTo(...D0); X.closePath(); X.fillStyle = l; X.fill(); X.stroke();
      X.beginPath(); X.moveTo(...B); X.lineTo(...C); X.lineTo(...C0); X.lineTo(...B0); X.closePath(); X.fillStyle = r; X.fill(); X.stroke(); return C; };
    /* الهيكل */
    const hull = [ix(-260, -110), ix(260, -110), ix(300, 0), ix(260, 110), ix(-260, 110)];
    X.save(); X.translate(0, 70); X.beginPath(); hull.forEach((q, i) => i ? X.lineTo(...q) : X.moveTo(...q)); X.closePath(); X.fillStyle = c.ink; X.fill(); X.restore();
    X.beginPath(); hull.forEach((q, i) => i ? X.lineTo(...q) : X.moveTo(...q)); X.closePath(); X.fillStyle = '#FFFFFF'; X.fill(); X.strokeStyle = c.ink; X.lineWidth = 4; X.stroke();
    /* المدخنة والدخان */
    box(-240, -60, 130, 50, 50, c.ink, '#333', '#222');
    for (let s = 0; s < 3; s++) { const k = pr(t, 2.4 + s * 0.2, 3.4 + s * 0.2); if (k > 0 && k < 1) { const q = ix(-215, -35); X.save(); X.globalAlpha = 0.5 * (1 - k); X.fillStyle = c.mut; X.beginPath(); X.arc(q[0] - 10 * k, q[1] - 140 - 110 * k, 16 + 22 * k, 0, TAU); X.fill(); X.restore(); } }
    /* الحاويات */
    const F = 1, rise = t < 1.6 ? eo(pr(t, 0.2, 1.0)) : 1 - eio(pr(t, 1.6, 2.2)), flip = Math.cos(Math.PI * 2 * pr(t, 1.0, 1.4));
    const cont = [[-150, -80], [-150, 10], [-40, -80], [-40, 10], [70, -80], [70, 10]];
    cont.forEach(([a, b], i) => { const isF = i === 3, h0 = 70, lift = isF ? rise * 170 : 0, col = i % 2 ? c.acc : '#FFFFFF', recol = isF && t >= 1.6 && t < 2.2 ? c.acc : col;
      if (isF && lift > 0) { X.save(); const q = ix(a + 45, b + 35); X.translate(q[0], q[1] - lift); X.scale(t > 1.0 && t < 1.4 ? Math.abs(flip) * 0.9 + 0.1 : 1, 1); X.translate(-q[0], -q[1]); box(a, b, h0, 90, 70, recol, '#EAE6DE', '#D8D3C9'); X.restore(); }
      else { X.save(); X.translate(0, -lift); box(a, b, h0, 90, 70, recol, '#EAE6DE', '#D8D3C9'); X.restore(); }
      const q = ix(a + 45, b + 35); txt(X, '</>', q[0], q[1] - h0 - lift, 22, i % 2 ? '#FFFFFF' : c.ink, { f: 'Menlo' }); });
    /* حبّة الحالة وعلامة الموافقة والحلقة */
    const q = ix(-40 + 45, 10 + 35), step = t < 1.6 ? (t >= 1.0 ? 0 : 2) : t < 2.4 ? 1 : 2, pa = t >= 0.2 && t < 1.0 ? 0 : 1;
    if (pa) pill(X, q[0] + 190, q[1] - 200 - (t < 2.2 ? rise * 0 : 0), st[step], 30, step === 2 ? c.acc : c.ink, '#FFFFFF');
    const ck = t < 0.2 ? 1 : t < 2.4 ? 0 : eo(pr(t, 2.4, 2.8)); if (ck > 0) { X.beginPath(); X.arc(q[0], q[1] - 120, 30, 0, TAU); X.fillStyle = c.ink; X.fill(); check(X, q[0], q[1] - 120, 40, '#FFFFFF', ck); }
    ring(X, 450, 360, pr(t, 2.4, 3.2), c.acc, 120, 420, 6);
  } };

  /* ── 7) conveyor: خط إنتاج ── o: {tools:['مراجعة','إصلاح','موافقة']} */
  SC.scenes.conveyor = { W: 900, H: 620, draw(X, t, o, c) {
    const xs = [720, 450, 180], beltY = 470, labels = o.tools || ['مراجعة', 'إصلاح', 'موافقة'];
    X.beginPath(); X.rect(0, 0, 900, 620); X.clip();
    X.fillStyle = c.ink; X.fillRect(40, 30, 820, 14);
    /* موضع الورقة: تحت كل أداة بالتتابع، ثم تخرج يساراً وتدخل ورقة جديدة من اليمين */
    const px = t < 1.0 ? xs[0] : t < 1.1 ? lp(xs[0], xs[1], eio(pr(t, 1.0, 1.1))) : t < 1.2 ? xs[1] : t < 1.3 ? lp(xs[1], xs[2], eio(pr(t, 1.2, 1.3))) : t < 1.6 ? xs[2] : t < 2.2 ? lp(xs[2], -200, eio(pr(t, 1.6, 2.2))) : -200;
    const nx = t < 1.6 ? 1200 : lp(1200, xs[0], eio(pr(t, 1.6, 2.3))), mv = (t >= 1.0 && t < 1.3) || (t >= 1.6 && t < 2.6) ? t * 3 : 0;
    rr(X, 30, beltY, 840, 56, 28); X.fillStyle = '#2B2B2B'; X.fill(); for (let r = 0; r < 9; r++) { const cx = 70 + r * 95; X.beginPath(); X.arc(cx, beltY + 28, 18, 0, TAU); X.fillStyle = '#555'; X.fill(); X.save(); X.translate(cx, beltY + 28); X.rotate(-mv); X.strokeStyle = '#999'; X.lineWidth = 3; X.beginPath(); X.moveTo(-14, 0); X.lineTo(14, 0); X.stroke(); X.restore(); }
    const paper = (x, st) => { if (x < -150 || x > 1100) return; rr(X, x - 90, beltY - 200, 180, 200, 10); X.fillStyle = '#FFFFFF'; X.fill(); X.strokeStyle = st.ok ? '#2E9E5B' : c.ink; X.lineWidth = st.ok ? 7 : 4; X.stroke();
      for (let l = 0; l < 5; l++) { X.fillStyle = l === 2 ? (st.fixed ? '#2E9E5B' : '#D64545') : '#BDB8AE'; X.fillRect(x - 64, beltY - 170 + l * 30, l % 2 ? 90 : 128, 10); }
      if (st.ok) { X.beginPath(); X.arc(x + 62, beltY - 178, 24, 0, TAU); X.fillStyle = '#2E9E5B'; X.fill(); check(X, x + 62, beltY - 178, 30, '#FFFFFF', st.okK); } };
    paper(px, { fixed: t >= 1.1 && t < 2.2, ok: t >= 1.4 && t < 2.2, okK: eo(pr(t, 1.4, 1.55)) });
    paper(t < 1.6 ? xs[0] : nx, {});  /* الورقة التالية (أول إطار = آخر إطار) */
    /* الأدوات تتدلى وتنزل في دورها */
    const drop = [t >= 0.4 && t < 1.0 ? Math.sin(Math.PI * pr(t, 0.4, 1.0)) : 0, t >= 1.0 && t < 1.25 ? Math.sin(Math.PI * pr(t, 1.0, 1.25)) : 0, t >= 1.25 && t < 1.6 ? Math.sin(Math.PI * pr(t, 1.25, 1.6)) : 0];
    xs.forEach((x, i) => { const y = 160 + drop[i] * 110; X.strokeStyle = c.ink; X.lineWidth = 5; X.beginPath(); X.moveTo(x, 44); X.lineTo(x, y - 40); X.stroke();
      X.save(); X.translate(x, y); X.fillStyle = i === 2 ? c.acc : c.ink; X.strokeStyle = c.ink; X.lineWidth = 6;
      if (i === 0) { X.beginPath(); X.arc(0, 0, 34, 0, TAU); X.fillStyle = '#FFFFFF'; X.fill(); X.stroke(); X.beginPath(); X.moveTo(24, 24); X.lineTo(50, 50); X.stroke(); }
      else if (i === 1) { rr(X, -12, -40, 24, 50, 6); X.fill(); X.fillStyle = '#999'; X.fillRect(-4, 10, 8, 40); }
      else { rr(X, -40, -40, 80, 26, 8); X.fill(); X.fillStyle = c.ink; X.fillRect(-10, -14, 20, 30); rr(X, -36, 16, 72, 24, 6); X.fillStyle = c.acc; X.fill(); }
      X.restore(); txt(X, labels[i], x, 92, 26, c.ink); });
    if (t >= 1.1 && t < 1.35) sparks(X, xs[1], beltY - 110, pr(t, 1.1, 1.35), c.acc, 8, 30);
  } };

  /* ── 8) sorter: ذراع تفرز ── o: {a='للأداة', b='للإنسان'} */
  SC.scenes.sorter = { W: 900, H: 640, draw(X, t, o, c) {
    const base = [450, 600], L1 = 230, L2 = 210, home = [450, 210], binA = [740, 470], binB = [160, 470], pile = [450, 230];
    const bin = (p, col, lab, n, ckK, icon) => { rr(X, p[0] - 120, p[1] - 70, 240, 150, 18); X.fillStyle = col; X.fill(); txt(X, lab, p[0], p[1] + 100, 30, c.ink);
      for (let i = 0; i < n; i++) { rr(X, p[0] - 70 + i * 12, p[1] - 56 - i * 8, 120, 60, 6); X.fillStyle = '#FFFFFF'; X.fill(); X.strokeStyle = c.ink; X.lineWidth = 2; X.stroke(); }
      icon(); if (ckK > 0) { X.beginPath(); X.arc(p[0] + 100, p[1] - 80, 24, 0, TAU); X.fillStyle = '#2E9E5B'; X.fill(); check(X, p[0] + 100, p[1] - 80, 30, '#FFFFFF', ckK); } };
    const reset = t >= 0.6 && t < 1.0, inA = t < 0.6 || t >= 1.6 ? 1 : 0, inB = t < 0.6 || t >= 2.8 ? 1 : 0;
    const pulseA = pr(t, 1.3, 1.6), ckA = t < 0.6 ? 1 : t < 1.6 ? 0 : eo(pr(t, 1.6, 1.8)), ckB = t < 0.6 ? 1 : t < 2.8 ? 0 : eo(pr(t, 2.8, 3.0));
    bin(binA, c.acc, o.a || 'للأداة', inA, ckA, () => { const s = 1 + 0.2 * Math.sin(Math.PI * pulseA); X.save(); X.translate(binA[0] - 70, binA[1] + 10); X.scale(s, s); rr(X, -26, -26, 52, 52, 10); X.fillStyle = '#FFFFFF'; X.fill(); gear(X, 0, 0, 36, c.acc); X.restore(); });
    bin(binB, c.ink, o.b || 'للإنسان', inB, ckB, () => { person(X, binB[0] - 80, binB[1] + 22, 50, '#FFFFFF'); person(X, binB[0] - 40, binB[1] + 22, 50, '#FFFFFF'); });
    /* الذراع: إلى الكومة ← الصندوق */
    const seg = (a, b, k) => [lp(a[0], b[0], eio(k)), lp(a[1], b[1], eio(k))];
    let tg = home, carry = null;
    if (t >= 1.0 && t < 1.2) tg = seg(home, pile, pr(t, 1.0, 1.2)); else if (t >= 1.2 && t < 1.6) { tg = seg(pile, [binA[0], binA[1] - 120], pr(t, 1.2, 1.6)); carry = 'plain'; }
    else if (t >= 1.6 && t < 2.0) tg = seg([binA[0], binA[1] - 120], pile, pr(t, 1.6, 2.0));
    else if (t >= 2.0 && t < 2.2) tg = pile; else if (t >= 2.2 && t < 2.8) { tg = seg(pile, [binB[0], binB[1] - 120], pr(t, 2.2, 2.8)); carry = 'shield'; }
    else if (t >= 2.8 && t < 3.3) tg = seg([binB[0], binB[1] - 120], home, pr(t, 2.8, 3.3));
    /* الكومة: ورقتان في الوسط حين لم تُفرز بعد */
    if (t >= 0.6 && t < 1.2) { rr(X, pile[0] - 60, pile[1] - 20, 120, 80, 8); X.fillStyle = '#FFFFFF'; X.fill(); X.strokeStyle = c.ink; X.lineWidth = 3; X.stroke(); }
    if (t >= 0.6 && t < 2.2) { rr(X, pile[0] - 50, pile[1] + 50, 120, 80, 8); X.fillStyle = '#FFFFFF'; X.fill(); X.strokeStyle = c.ink; X.lineWidth = 3; X.stroke(); shield(X, pile[0] + 10, pile[1] + 90, 40, c.ink); }
    const dx = tg[0] - base[0], dy = tg[1] - base[1], D = Math.min(L1 + L2 - 1, Math.hypot(dx, dy)), a2 = Math.acos(cl((D * D - L1 * L1 - L2 * L2) / (2 * L1 * L2), -1, 1)), a1 = Math.atan2(dy, dx) - Math.atan2(L2 * Math.sin(a2), L1 + L2 * Math.cos(a2));
    const j = [base[0] + Math.cos(a1) * L1, base[1] + Math.sin(a1) * L1], e = [j[0] + Math.cos(a1 + a2) * L2, j[1] + Math.sin(a1 + a2) * L2];
    X.lineCap = 'round'; X.strokeStyle = c.ink; X.lineWidth = 30; X.beginPath(); X.moveTo(...base); X.lineTo(...j); X.lineTo(...e); X.stroke();
    X.fillStyle = c.acc; [base, j].forEach(p => { X.beginPath(); X.arc(p[0], p[1], 20, 0, TAU); X.fill(); });
    rr(X, base[0] - 70, base[1] - 10, 140, 40, 12); X.fillStyle = c.ink; X.fill();
    X.strokeStyle = c.ink; X.lineWidth = 10; X.beginPath(); X.moveTo(e[0] - 26, e[1] + 30); X.lineTo(e[0] - 26, e[1]); X.lineTo(e[0] + 26, e[1]); X.lineTo(e[0] + 26, e[1] + 30); X.stroke();
    if (carry) { rr(X, e[0] - 60, e[1] + 20, 120, 80, 8); X.fillStyle = '#FFFFFF'; X.fill(); X.strokeStyle = c.ink; X.lineWidth = 3; X.stroke(); if (carry === 'shield') shield(X, e[0], e[1] + 60, 40, c.ink); }
  } };

  /* ── واجهة ── */
  SC.draw = function (name, X, t, o, c) { const S = SC.scenes[name]; if (!S) return; S.draw(X, Math.min(t, T0) >= T0 ? T0 : t, o || {}, c); };
  SC.size = function (name, o) { const S = SC.scenes[name] || {}; return [o && o.W || S.W || 900, o && o.H || S.H || 600]; };
  /* الصورة الثابتة = الإطار الأخير */
  SC.still = function (name, o, c) {
    try { const [W, H] = SC.size(name, o), cv = document.createElement('canvas'); cv.width = W; cv.height = H; const X = cv.getContext('2d'); if (!X) return ''; SC.draw(name, X, T0, o, c); return cv.toDataURL('image/png'); } catch (e) { return ''; }
  };
  /* نقاط داخل الرقم (لمشهد scan): من رسم النص نفسه على لوح مؤقت */
  SC.maskPts = function (o, W, H, n) {
    try { const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const X = cv.getContext('2d'); if (!X) return [];
      X.font = (o.weight || 900) + ' ' + o.size + 'px "' + (o.font || 'Cairo') + '", "Cairo", sans-serif'; X.textBaseline = o.dy != null ? 'middle' : 'top'; X.direction = o.dir === 'ltr' ? 'ltr' : 'rtl';
      X.textAlign = o.align === 'center' ? 'center' : (o.dir === 'ltr' ? 'left' : 'right'); X.fillStyle = '#000'; X.fillText(String(o.text), X.textAlign === 'center' ? W / 2 : (X.textAlign === 'left' ? 0 : W), o.dy != null ? o.dy : o.size * 0.12);
      const d = X.getImageData(0, 0, W, H).data, cand = []; for (let y = 12; y < H - 12; y += 14) for (let x = 12; x < W - 12; x += 14) { const ok = [[0, 0], [10, 0], [-10, 0], [0, 10], [0, -10]].every(([u, v]) => d[((y + v) * W + (x + u)) * 4 + 3] > 200); if (ok) cand.push([x, y]); }
      const r = seed(cand.length + 7), out = []; while (out.length < n && cand.length) { const k = Math.floor(r() * cand.length), p = cand.splice(k, 1)[0]; if (out.every(q => Math.hypot(q[0] - p[0], q[1] - p[1]) > 60)) out.push(p); } return out; } catch (e) { return []; }
  };

  /* ── الربط بالاستوديو: الصورة الثابتة لا تدخل لقطة الأساس، والمشهد يُرسم فوقها في كل إطار ── */
  if (typeof G.el === 'function') { const _el = G.el; G.el = function (o) { const d = _el(o); if (o && o.scene && d && d.dataset) d.dataset.scene = JSON.stringify(o.scene); return d; }; }
  if (typeof G.reelsPlan === 'function') { const _rp = G.reelsPlan; G.reelsPlan = async function (node) {
    const els = [].slice.call(node.querySelectorAll(':scope > [data-scene]')); els.forEach(e => { e.style.visibility = 'hidden'; });
    let P; try { P = await _rp(node); } finally { els.forEach(e => { e.style.visibility = ''; }); }
    if (els.length && P) { P.scenes = els.map(e => { const o = JSON.parse(e.dataset.scene); return { o, box: G._rbox(node, e) }; }); P.T = Math.max(P.T || 6, T0 + 0.4); }
    return P; }; }
  if (typeof G.reelsDraw === 'function') { const _rd = G.reelsDraw; G.reelsDraw = function (X, P, t) {
    const r = _rd(X, P, t); if (P && P.scenes) P.scenes.forEach(S => { const [W, H] = SC.size(S.o.name, S.o); X.save(); X.translate(S.box.x, S.box.y); X.scale(S.box.w / W, S.box.h / H); SC.draw(S.o.name, X, t, S.o, S.o.c); X.restore(); }); return r; }; }
})();
