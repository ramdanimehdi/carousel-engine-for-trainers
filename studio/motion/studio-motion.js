/* ══════ studio-motion.js — ستايل حركة لكل كاروسيل داخل الاستوديو (8 ديسمبر 2026) ══════
   الحركة تُختار لإحساس الفكرة، فلا تتكرر حركة الكاروسيلات يوماً بعد يوم.
   الحل: كل كاروسيل يأخذ ستايلاً من الستايلات السبعة عشر (carousel-styles.js) بمفرداته الخاصة:
   كاميرا الشريحة، وعلامة العنوان، وحركة الصفوف، وضربة الرقم/الدعوة، وطبقة جو، وحركة الغلاف.
   day.js ← الكاروسيل ← "mstyle": "<مفتاح>"؛ وإن غاب يُشتق من القالب (skin)، ولا يتكرر ستايل في اليوم نفسه.
   القواعد ثابتة: الإطار الأول مقروء، وآخر إطار = أوله، وضربة بطلة واحدة في الشريحة. */
(function () {
  const G = window, TAU = Math.PI * 2;
  const cl = v => Math.max(0, Math.min(1, v)), lp = (a, b, u) => a + (b - a) * u;
  const eo = u => 1 - Math.pow(1 - cl(u), 3), eio = u => { u = cl(u); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; };
  const wave = (t, T) => (1 - Math.cos(TAU * t / T)) / 2;

  /* الوصفات: cam كاميرا الشريحة · mark علامة الحبة · rows الصفوف · hero الرقم/الدعوة · air طبقة جو · cover حركة الغلاف · col لون العلامات */
  const R = {
    studio:     { name: 'الاستوديو',            cam: 'push',  mark: 'marker',  rows: 'check',  hero: 'circle', air: null,    cover: 'swish', col: '#C8F03C' },
    plug:       { name: 'لوحة التوصيل',          cam: 'none',  mark: 'line',    rows: 'tick',   hero: 'box',    air: null,    cover: 'push',  col: '#3C6FE0' },
    split:      { name: 'الشاشة المقسومة',       cam: 'none',  mark: 'shine',   rows: 'bar',    hero: 'snap',   air: null,    cover: 'snap',  col: null },
    founder:    { name: 'المؤسس يحكي',           cam: 'ken',   mark: 'pen',     rows: 'circle', hero: 'circle', air: null,    cover: 'hand',  col: '#14213D' },
    story:      { name: 'الحكاية السينمائية',    cam: 'ken',   mark: 'glow',    rows: 'glow',   hero: 'glow',   air: 'dust',  cover: 'dolly', col: '#D4A574' },
    motionFilm: { name: 'فيلم الموشن',           cam: 'push',  mark: 'shine',   rows: 'circle', hero: 'snap',   air: null,    cover: 'swish', col: null },
    oneTake:    { name: 'اللقطة الواحدة',         cam: 'drift', mark: 'line',    rows: 'tick',   hero: 'zoom',   air: null,    cover: 'push',  col: null },
    machine:    { name: 'الآلة المرسومة',         cam: 'none',  mark: 'bracket', rows: 'badge',  hero: 'bracket',air: null,    cover: 'push',  col: '#1B5E5C' },
    beat:       { name: 'على الإيقاع',            cam: 'none',  mark: 'shine',   rows: 'flash',  hero: 'shake',  air: null,    cover: 'snap',  col: null },
    podcast:    { name: 'البودكاست',              cam: 'hand',  mark: 'pen',     rows: 'circle', hero: 'circle', air: null,    cover: 'hand',  col: null },
    board:      { name: 'لوحة التحقيق',           cam: 'none',  mark: 'stamp',   rows: 'pin',    hero: 'stamp',  air: null,    cover: 'swish', col: '#C62828' },
    compare:    { name: 'القائمتان المتقابلتان', cam: 'none',  mark: 'line',    rows: 'tick',   hero: 'circle', air: null,    cover: 'push',  col: '#1B5E5C' },
    wheel:      { name: 'العجلة',                 cam: 'none',  mark: 'bracket', rows: 'circle', hero: 'ring',   air: null,    cover: 'push',  col: null },
    cutaway:    { name: 'المقطع الجانبي',         cam: 'drift', mark: 'line',    rows: 'bar',    hero: 'ring',   air: null,    cover: 'pull',  col: null },
    map:        { name: 'الخريطة',                cam: 'drift', mark: 'pen',     rows: 'circle', hero: 'circle', air: null,    cover: 'ken',   col: '#1F4FA8' },
    tour:       { name: 'جولة المنصة',            cam: 'none',  mark: 'shine',   rows: 'tick',   hero: 'ring',   air: null,    cover: 'push',  col: null },
    ad2:        { name: 'وجه وشاشات موشن',        cam: 'ken',   mark: 'shine',   rows: 'check',  hero: 'snap',   air: null,    cover: 'swish', col: null },
  };
  /* القالب ← الستايلات التي تناسبه (أولها الافتراضي) — من CM.TEMPLATES */
  const BY_SKIN = { authority: ['studio', 'plug', 'tour', 'compare', 'motionFilm'], cinematic: ['story', 'founder', 'ad2'],
    diagram: ['machine', 'wheel', 'cutaway', 'oneTake'], hand: ['map', 'compare', 'board'] };

  /* اختيار الستايل لكاروسيل d: mstyle صريح، وإلا حسب القالب وترتيب الكاروسيل في اليوم (فلا يتكرر في اليوم) */
  function styleFor(d) {
    if (!d) return 'motionFilm';
    if (R[d.mstyle]) return d.mstyle;
    const list = BY_SKIN[d.skin] || ['motionFilm', 'ad2', 'studio'];
    const day = (G.DAY && G.DAY.carousels) || [], i = Math.max(0, day.findIndex(c => c.id === d.id));
    return list[i % list.length];
  }

  /* ── أدوات رسم ── */
  function line(ctx, x0, y0, x1, y1, k, col, lw, al) { if (k <= 0 || al <= 0) return; ctx.save(); ctx.globalAlpha = al; ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(lp(x0, x1, cl(k)), lp(y0, y1, cl(k))); ctx.stroke(); ctx.restore(); }
  function tick(ctx, x, y, s, k, col, lw, al) { if (k <= 0) return; const p = [[x - s, y], [x - s * 0.35, y + s * 0.65], [x + s, y - s * 0.75]];
    const L1 = Math.hypot(p[1][0] - p[0][0], p[1][1] - p[0][1]), L2 = Math.hypot(p[2][0] - p[1][0], p[2][1] - p[1][1]), d = (L1 + L2) * cl(k);
    ctx.save(); ctx.globalAlpha = al; ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(p[0][0], p[0][1]);
    if (d <= L1) ctx.lineTo(lp(p[0][0], p[1][0], d / L1), lp(p[0][1], p[1][1], d / L1)); else { ctx.lineTo(p[1][0], p[1][1]); ctx.lineTo(lp(p[1][0], p[2][0], (d - L1) / L2), lp(p[1][1], p[2][1], (d - L1) / L2)); }
    ctx.stroke(); ctx.restore(); }
  function brackets(ctx, b, k, col, al) { const pad = 14, L = 34 * eo(k), x0 = b.x - pad, y0 = b.y - pad, x1 = b.x + b.w + pad, y1 = b.y + b.h + pad; if (L <= 0) return;
    ctx.save(); ctx.globalAlpha = al; ctx.strokeStyle = col; ctx.lineWidth = 6; ctx.lineCap = 'square'; ctx.beginPath();
    [[x0, y0, 1, 1], [x1, y0, -1, 1], [x0, y1, 1, -1], [x1, y1, -1, -1]].forEach(([x, y, sx, sy]) => { ctx.moveTo(x + sx * L, y); ctx.lineTo(x, y); ctx.lineTo(x, y + sy * L); }); ctx.stroke(); ctx.restore(); }
  function marker(ctx, b, k, col, al) { if (k <= 0) return; const w = (b.w + 24) * eo(k); ctx.save(); ctx.globalAlpha = 0.55 * al; ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = col;
    ctx.beginPath(); ctx.moveTo(b.x + b.w + 12, b.y + b.h * 0.12); ctx.lineTo(b.x + b.w + 12 - w, b.y + b.h * 0.08); ctx.lineTo(b.x + b.w + 12 - w, b.y + b.h * 0.95); ctx.lineTo(b.x + b.w + 12, b.y + b.h * 0.9); ctx.fill(); ctx.restore(); }
  function glow(ctx, b, g, col, al) { if (g <= 0) return; const cx = b.x + b.w / 2, cy = b.y + b.h / 2, r = Math.max(b.w, b.h) * 0.9; ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = al * g;
    const gr = ctx.createRadialGradient(cx, cy, 0, cx, cy, r); gr.addColorStop(0, col + '88'); gr.addColorStop(1, col + '00'); ctx.fillStyle = gr; ctx.fillRect(cx - r, cy - r, 2 * r, 2 * r); ctx.restore(); }
  function stamp(ctx, b, k, col, al) { if (k <= 0) return; const s = 1 + 0.5 * (1 - eo(k * 1.4)), cx = b.x + b.w / 2, cy = b.y + b.h / 2; ctx.save(); ctx.globalAlpha = al * cl(k * 2) * 0.9; ctx.translate(cx, cy); ctx.rotate(-0.06); ctx.scale(s, s);
    ctx.strokeStyle = col; ctx.lineWidth = 6; ctx.beginPath(); ctx.roundRect(-b.w / 2 - 22, -b.h / 2 - 16, b.w + 44, b.h + 32, 10); ctx.stroke(); ctx.lineWidth = 2; ctx.beginPath(); ctx.roundRect(-b.w / 2 - 14, -b.h / 2 - 8, b.w + 28, b.h + 16, 6); ctx.stroke(); ctx.restore(); }
  function rings(ctx, b, t0, t, col, al) { const cx = b.x + b.w / 2, cy = b.y + b.h / 2, R0 = Math.max(b.w, b.h) / 2 + 10; for (let j = 0; j < 2; j++) { const u = (t - t0 - j * 0.35) / 1.1; if (u <= 0 || u >= 1) continue;
    ctx.save(); ctx.globalAlpha = al * 0.5 * (1 - u); ctx.strokeStyle = col; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(cx, cy, R0 + 70 * u, (b.h / 2 + 10) + 50 * u, 0, 0, TAU); ctx.stroke(); ctx.restore(); } }
  function pin(ctx, x, y, k, col, al) { if (k <= 0) return; const s = eo(k); ctx.save(); ctx.globalAlpha = al; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, 11 * s, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.beginPath(); ctx.arc(x - 3 * s, y - 3 * s, 3.5 * s, 0, TAU); ctx.fill(); ctx.restore(); }
  function dust(ctx, t, col) { ctx.save(); for (let i = 0; i < 34; i++) { const r = Math.sin(i * 127.1) * 43758.5453, f = r - Math.floor(r), g = Math.sin(i * 311.7) * 9631.3, h = g - Math.floor(g);
      const x = (f * 1080 + 30 * Math.sin(TAU * (t / 7 + h))), y = (h * 1350 + 24 * Math.cos(TAU * (t / 7 + f))); ctx.globalAlpha = 0.12 + 0.22 * ((i * 7) % 10) / 10; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, 1.6 + 2.4 * f, 0, TAU); ctx.fill(); } ctx.restore(); }

  /* كاميرا الشريحة كلها (دورية: أولها = آخرها) */
  function camera(ctx, P, t) {
    const T = P.T, c = P.sm.camNow, base = P.base, h = P.sm.heroC || [540, 675];
    let z = 1, dx = 0, dy = 0, rot = 0;
    const w = wave(t, T);
    if (c === 'push') { z = 1 + 0.035 * w; }
    else if (c === 'ken') { z = 1 + 0.05 * w; dx = -14 * w; dy = -8 * w; }
    else if (c === 'hand') { dx = 3 * Math.sin(TAU * t / T * 3) + 2 * Math.sin(TAU * t / T * 5); dy = 2.5 * Math.cos(TAU * t / T * 4); rot = 0.002 * Math.sin(TAU * t / T * 2); z = 1.012; }
    else if (c === 'drift') { z = 1.02; dx = 12 * Math.sin(TAU * t / T); }
    else if (c === 'dolly') { z = 1 + 0.06 * w; }
    else if (c === 'pull') { z = 1.06 - 0.06 * (1 - w); }
    else if (c === 'swish') { const u = cl((t - (T - 0.9)) / 0.9); const s = Math.sin(Math.PI * u); dx = -70 * s; rot = -0.03 * s; z = 1 + 0.04 * s; }
    else if (c === 'snap') { const u = cl((t - 0.6) / 0.9); z = 1 + 0.07 * Math.sin(Math.PI * u) * (u < 0.2 ? u / 0.2 : 1); }
    /* ضربات البطل التي تحرك الكاميرا */
    (P.sm.hits || []).forEach(H => { const u = (t - H.at) / H.d; if (u <= 0 || u >= 1) return;
      if (H.fx === 'snap') z *= 1 + 0.07 * Math.sin(Math.PI * u); if (H.fx === 'zoom') z *= 1 + 0.05 * Math.sin(Math.PI * u);
      if (H.fx === 'shake') { const a = 9 * (1 - u); dx += a * Math.sin(u * 55); dy += a * Math.cos(u * 47); } });
    ctx.clearRect(0, 0, 1080, 1350);
    if (z === 1 && !dx && !dy && !rot) { ctx.drawImage(base, 0, 0); return; }
    ctx.save(); ctx.fillStyle = P.bgc || '#F8F7F4'; ctx.fillRect(0, 0, 1080, 1350);
    ctx.translate(h[0] + dx, h[1] + dy); ctx.rotate(rot); ctx.scale(z, z); ctx.translate(-h[0], -h[1]); ctx.drawImage(base, 0, 0); ctx.restore();
  }

  /* يحوّل ضربات reelsPlan إلى مفردات الستايل */
  function apply(P, node, d) {
    /* 20 ديسمبر 2026: mstyle في الشريحة يتقدّم على ستايل الكاروسيل، فتأخذ كل شريحة الحركة التي تشرح فكرتها */
    const ms = node && node.dataset && node.dataset.ms, key = R[ms] ? ms : styleFor(d), rc = R[key]; if (!rc) return P;
    const col = rc.col || P.acc, cover = P.mode === 'float';
    const sm = P.sm = { key, rc, col, camNow: cover ? rc.cover : rc.cam, hits: [] };
    let hero = null;
    P.beats.forEach(B => {
      if (B.fx === 'under') B.fx = rc.mark === 'pen' ? 'under' : rc.mark === 'shine' ? 'skip' : 'm_' + rc.mark;
      if (B.fx === 'shine' && rc.mark !== 'shine' && rc.mark !== 'pen') B.fx = 'skip';
      if (B.fx === 'rows') B.style = rc.rows;
      if (B.fx === 'circle') { B.style = rc.hero; hero = B.box; if (['snap', 'shake', 'zoom'].includes(rc.hero)) { sm.hits.push({ fx: rc.hero, at: B.at, d: rc.hero === 'shake' ? 0.6 : 0.9 }); } }
      if (B.fx === 'ken' && cover && rc.cover !== 'ken') B.fx = 'skip';
    });
    /* الحبة تحتاج علامة مرة واحدة: إن حذفنا اللمعة وأبقينا الخط تكفي واحدة */
    const pillB = P.beats.find(B => B.r) || null; if (pillB) sm.pill = pillB.r;
    if (pillB && !P.beats.some(B => /^m_|^under$/.test(B.fx)) && rc.mark !== 'shine' && !P.beats.some(B => B.fx === 'rows' || B.fx === 'circle' || B.fx === 'click'))
      P.beats.push({ fx: 'm_' + rc.mark, at: pillB.at, r: pillB.r });
    P.beats.forEach(B => { if (/^m_/.test(B.fx) && !B.r) B.r = sm.pill; });
    if (hero) sm.heroC = [hero.x + hero.w / 2, hero.y + hero.h / 2]; else if (sm.pill) sm.heroC = [sm.pill.x + sm.pill.w / 2, sm.pill.y + sm.pill.h / 2];
    return P;
  }

  function draw(ctx, P, t) {
    const sm = P.sm, rc = sm.rc, T = P.T, fo = t > T - 0.5 ? cl((T - t) / 0.5) : 1, col = sm.col, du = 0.45;
    camera(ctx, P, t);
    /* حركة محلية (كين الغلاف، اقتراب لقطة الشاشة) فقط حين لا تتحرك الكاميرا كلها، حتى لا تتراكب حركتان */
    if (sm.camNow === 'none' && G._reelsLocal) P.beats.forEach(B => { if (B.fx === 'zoom' || B.fx === 'ken') G._reelsLocal(ctx, P, B, t); });
    if (rc.air === 'dust') dust(ctx, t, '#F4EFE0');
    P.beats.forEach(B => {
      if (B.fx === 'skip' || B.fx === 'ken' || B.fx === 'zoom' || t < B.at) return;
      const k = eo((t - B.at) / du), r = B.r;
      switch (B.fx) {
        case 'shine': G._rshine && G._rshine(ctx, B.r, (t - B.at) / 0.6); break;
        case 'under': G._rhand && G._rhand(ctx, B.pts, k, t, col, 9, fo); break;
        case 'side': G._rhand && G._rhand(ctx, B.pts, k, t, col, 8, fo); break;
        case 'm_marker': marker(ctx, r, (t - B.at) / 0.5, col, fo); break;
        case 'm_line': line(ctx, r.x + r.w + 6, r.y + r.h + 12, r.x - 6, r.y + r.h + 12, eio((t - B.at) / 0.5), col, 7, fo); break;
        case 'm_bracket': brackets(ctx, r, (t - B.at) / 0.4, col, fo); break;
        case 'm_glow': glow(ctx, r, cl((t - B.at) / 0.8) * (0.7 + 0.3 * Math.sin(TAU * t / T * 2)), col, fo); break;
        case 'm_stamp': stamp(ctx, r, (t - B.at) / 0.35, col, fo); break;
        case 'rows': B.boxes.forEach((b, j) => { const a = B.at + j * 0.5; if (t < a) return; const kk = eo((t - a) / 0.45), cx = b.x + b.w / 2, cy = b.y + b.h / 2;
          if (B.style === 'circle' && G._rhand && G._rcirc) G._rhand(ctx, G._rcirc(b, 14), kk, t, col, 6, fo);
          else if (B.style === 'check' || B.style === 'tick') tick(ctx, b.x - 30, cy, B.style === 'check' ? 16 : 13, (t - a) / 0.35, col, B.style === 'check' ? 7 : 5, fo);
          else if (B.style === 'bar') line(ctx, b.x + b.w + 8, b.y + b.h + 10, b.x - 8, b.y + b.h + 10, eio((t - a) / 0.4), col, 5, fo);
          else if (B.style === 'badge') { ctx.save(); ctx.globalAlpha = fo; ctx.strokeStyle = col; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(cx, cy, (Math.max(b.w, b.h) / 2 + 14) * kk, -Math.PI / 2, -Math.PI / 2 + TAU * kk); ctx.stroke(); ctx.restore(); }
          else if (B.style === 'pin') { pin(ctx, b.x + b.w + 22, cy, (t - a) / 0.3, col, fo); if (j) { const p = B.boxes[j - 1]; line(ctx, p.x + p.w + 22, p.y + p.h / 2, b.x + b.w + 22, cy, eo((t - a) / 0.4), col, 2.5, fo * 0.8); } }
          else if (B.style === 'flash') { const g = Math.max(0, 1 - (t - a) / 0.5); if (g > 0) { ctx.save(); ctx.globalAlpha = 0.35 * g * fo; ctx.fillStyle = col; ctx.fillRect(b.x - 12, b.y - 8, b.w + 24, b.h + 16); ctx.restore(); } }
          else if (B.style === 'glow') glow(ctx, b, cl((t - a) / 0.6), col, fo * 0.8);
        }); break;
        case 'circle': { const b = B.box;
          if (B.style === 'circle' && G._rhand) G._rhand(ctx, B.pts, eo((t - B.at) / 0.6), t, col, 7, fo);
          else if (B.style === 'box') { ctx.save(); ctx.globalAlpha = fo; ctx.strokeStyle = col; ctx.lineWidth = 6; const kk = eio((t - B.at) / 0.6), per = 2 * (b.w + b.h + 56); ctx.setLineDash([per * kk, per]); ctx.beginPath(); ctx.roundRect(b.x - 14, b.y - 14, b.w + 28, b.h + 28, 14); ctx.stroke(); ctx.restore(); }
          else if (B.style === 'bracket') brackets(ctx, b, (t - B.at) / 0.4, col, fo);
          else if (B.style === 'glow') glow(ctx, b, cl((t - B.at) / 0.8), col, fo);
          else if (B.style === 'stamp') stamp(ctx, b, (t - B.at) / 0.35, col, fo);
          else if (B.style === 'ring') rings(ctx, b, B.at, t, col, fo);
          /* snap/shake/zoom تحرّك الكاميرا (camera) */
          break; }
        case 'click': if (G._reelsClick) G._reelsClick(ctx, B, t, P.acc); break;
      }
    });
  }

  G.SM = { RECIPES: R, BY_SKIN, styleFor, apply, draw };
})();
