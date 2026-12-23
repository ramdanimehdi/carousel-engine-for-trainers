/* ══════ carousel-3d.js — مشاهد ثلاثية الأبعاد حقيقية للكاروسيل (23 ديسمبر 2026) ══════
   ضوء وظل ومنظور حقيقي (Three.js في motion/vendor/three.bundle.js، رخصة MIT)، بنفس عقد المشاهد الثنائية:
   "fig": {"type": "scene", "name": "domino3d", ...}، وصورة الشريحة الثابتة = آخر إطار، وأول إطار = آخر إطار.

     word3d     كلمة عربية مجسّمة تقف، أو تهبط على كلمة تحملها          («بلا ثقة لا يقف بيع»)
     domino3d   أحجار متتابعة تتوقف عند الحلقة الناقصة                   («أين ينقطع النظام؟»)
     funnel3d   قمع زجاجي تدخله كرات كثيرة وتخرج منه قليلة بلون الهوية   («من متابع إلى عميل»)
     steps3d    سلّم تصعده كرة درجة درجة                                 («سلم القيمة»، «الخطوات»)
     balance3d  ميزان تتأرجح كفتاه ثم تستقر                              («السعر أمام القيمة»)
     layers3d   كتلة تنفصل إلى طبقاتها                                   («ماذا يوجد داخل العرض؟»)
     phone3d    جوال تخرج منه الرسائل واحدة واحدة                        («المتابعة التلقائية»)
     iceberg3d  جبل جليد: ما يراه الناس، وما يحمله تحت الماء             («المنشور فوق، والنظام تحت»)

   لمشهد جديد: SC3.def('اسم', {W, H, words, build(K, o, c)}) في my-scenes.js. الشرح في reference/motion-3d.md. */
(function () {
  const G = window, SC = G.SC; if (!SC) return;
  const { TAU, cl, pr, lp, eo, eio, back, rr, txt, ring } = SC.h, T0 = SC.T;
  const SS = 2;                       /* دقة الرسم: ضعف مقاس المشهد ثم يُصغَّر فتنعم الحواف */
  const defs = {}, cache = new Map(); /* المشهد يُبنى مرة ثم يُحرَّك: البناء مكلف، والإطار رخيص */
  let R = null, dead = false, env = null;

  /* ── المُصيِّر: واحد مشترك لكل المشاهد (كروم يحدّ عدد سياقات WebGL) ── */
  function renderer() {
    if (R || dead) return R;
    const T = G.THREE; if (!T) { dead = true; return null; }
    try {
      R = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
      R.setPixelRatio(1); R.setClearColor(0x000000, 0); R.shadowMap.enabled = true; R.shadowMap.type = T.PCFShadowMap; R.localClippingEnabled = true;
      R.toneMapping = T.NeutralToneMapping; R.toneMappingExposure = 1; /* Neutral يحفظ لون الهوية، بخلاف ACES */
      R.domElement.addEventListener('webglcontextlost', e => { e.preventDefault(); R = null; env = null; cache.clear(); });
      env = softbox(T);
    } catch (e) { R = null; dead = true; }
    return R;
  }
  /* استوديو تصوير صغير: ألواح ضوء بيضاء تنعكس على الأسطح */
  function softbox(T) {
    const s = new T.Scene(), room = new T.Mesh(new T.BoxGeometry(20, 20, 20), new T.MeshBasicMaterial({ color: 0x9a9a9a, side: T.BackSide })); s.add(room);
    [[0, 9.5, 0, 12, 0.2, 12, 5], [-9.5, 3, 2, 0.2, 9, 8, 3.2], [9.5, 2, 3, 0.2, 7, 5, 2], [0, 3, 9.5, 9, 5, 0.2, 1.8]].forEach(([x, y, z, w, h, d, i]) => {
      const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshBasicMaterial({ color: new T.Color(i, i, i) })); m.position.set(x, y, z); s.add(m); });
    const g = new T.PMREMGenerator(R), t = g.fromScene(s, 0.04).texture; g.dispose(); return t;
  }

  /* ── الألوان: من ستايل الشريحة، ومعها ألوان الهوية من brand.js ── */
  const hex = s => { const m = /^#?([0-9a-f]{6})$/i.exec(String(s || '').trim()); return m ? parseInt(m[1], 16) : 0x888888; };
  const lum = s => { const n = hex(s); return (0.299 * (n >> 16) + 0.587 * (n >> 8 & 255) + 0.114 * (n & 255)) / 255; };
  const mix = (a, b, k) => { const x = hex(a), y = hex(b), f = q => Math.round(lp(x >> q & 255, y >> q & 255, k)); return '#' + [16, 8, 0].map(q => f(q).toString(16).padStart(2, '0')).join(''); };
  function palette(c) {
    const B = (G.BRAND && G.BRAND.colors) || {}, dark = lum(c.bg) < 0.45;
    return Object.assign({}, c, { dark, deep: dark ? mix(c.bg, '#FFFFFF', 0.2) : (B.navy || c.ink), teal: mix(B.teal || mix(c.acc, dark ? c.bg : c.ink, 0.6), '#FFFFFF', dark ? 0.16 : 0), gold: B.gold || mix(c.acc, '#FFFFFF', 0.5),
      soft: dark ? mix(c.bg, '#FFFFFF', 0.72) : '#FFFFFF', stone: dark ? mix(c.bg, "#FFFFFF", 0.64) : mix(B.gold || '#D8CDBE', '#FFFFFF', 0.62) });
  }

  /* ── النص ── */
  const FAM = '"Cairo", "Tajawal", sans-serif';
  const fontOk = () => { try { return !!(document.fonts && document.fonts.check('800 40px "Cairo"')); } catch (e) { return false; } };
  /* حدود الكلمة العربية كما يرسمها المتصفح (حروف متصلة وتشكيلها صحيح)، ثم تُبثق مجسّماً. لا ملف خط مجسّم ولا تفكيك حروف */
  function outline(T, s, px) {
    const cv = document.createElement('canvas'), X = cv.getContext('2d', { willReadFrequently: true }), F = '900 ' + px + 'px ' + FAM; X.font = F;
    const pad = Math.round(px * 0.35), w = Math.ceil(X.measureText(s).width) + pad * 2, h = Math.round(px * 1.9); cv.width = w; cv.height = h;
    X.font = F; X.direction = 'rtl'; X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillStyle = '#000'; X.fillText(s, w / 2, h / 2);
    const D = X.getImageData(0, 0, w, h).data, st = 2, nx = Math.floor(w / st), ny = Math.floor(h / st), A = (i, j) => (i < 0 || j < 0 || i >= nx || j >= ny) ? 0 : D[(j * st * w + i * st) * 4 + 3];
    const next = new Map(), key = (x, y) => Math.round(x * 64) + ',' + Math.round(y * 64);
    const seg = (p, q) => { if (key(...p) !== key(...q)) next.set(key(...p), [p, q]); };
    for (let j = -1; j < ny; j++) for (let i = -1; i < nx; i++) {
      const a = A(i, j), b = A(i + 1, j), d = A(i + 1, j + 1), e = A(i, j + 1), L = 127.5, k = (a > L ? 8 : 0) | (b > L ? 4 : 0) | (d > L ? 2 : 0) | (e > L ? 1 : 0); if (!k || k === 15) continue;
      const f = (u, v) => (L - u) / (v - u), N = () => [i + f(a, b), j], E = () => [i + 1, j + f(b, d)], S = () => [i + f(e, d), j + 1], W = () => [i, j + f(a, e)];
      /* الاتجاه ثابت: الحبر دائماً على الجانب نفسه، فتُعرف الحلقة الداخلية من إشارة مساحتها */
      ({ 1: () => seg(S(), W()), 2: () => seg(E(), S()), 3: () => seg(E(), W()), 4: () => seg(N(), E()), 5: () => { seg(N(), W()); seg(S(), E()); }, 6: () => seg(N(), S()), 7: () => seg(N(), W()),
        8: () => seg(W(), N()), 9: () => seg(S(), N()), 10: () => { seg(W(), S()); seg(E(), N()); }, 11: () => seg(E(), N()), 12: () => seg(W(), E()), 13: () => seg(S(), E()), 14: () => seg(W(), S()) })[k]();
    }
    const loops = []; while (next.size) { const first = next.keys().next().value; let k = first; const P = []; while (next.has(k)) { const [p, q] = next.get(k); next.delete(k); P.push(p); k = key(...q); } if (k === first && P.length > 8) loops.push(P); }
    /* تنعيم خفيف ثم حذف النقاط الزائدة */
    const smooth = P => P.map((p, i) => { const a = P[(i + P.length - 1) % P.length], b = P[(i + 1) % P.length]; return [(a[0] + 2 * p[0] + b[0]) / 4, (a[1] + 2 * p[1] + b[1]) / 4]; });
    const thin = P => { const keep = new Uint8Array(P.length), far = P.reduce((m, p, i) => Math.hypot(p[0] - P[0][0], p[1] - P[0][1]) > Math.hypot(P[m][0] - P[0][0], P[m][1] - P[0][1]) ? i : m, 0), stk = [[0, far], [far, P.length]]; keep[0] = keep[far] = 1;
      while (stk.length) { const [a, b] = stk.pop(), p = P[a], q = P[b % P.length], L = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; let m = -1, dm = 0.16; for (let i = a + 1; i < b; i++) { const d = Math.abs((q[0] - p[0]) * (p[1] - P[i][1]) - (p[0] - P[i][0]) * (q[1] - p[1])) / L; if (d > dm) { dm = d; m = i; } } if (m > 0) { keep[m] = 1; stk.push([a, m], [m, b]); } }
      return P.filter((_, i) => keep[i]); };
    const area = P => { let s = 0; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length]; s += p[0] * q[1] - q[0] * p[1]; } return s / 2; };
    const inside = (P, x, y) => { let r = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > y) !== (P[j][1] > y) && x < (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) r = !r; return r; };
    const Q = loops.map(P => thin(smooth(P))).filter(P => P.length > 3 && Math.abs(area(P)) > 6); if (!Q.length) return null;
    const big = Q.reduce((m, P) => Math.abs(area(P)) > Math.abs(area(m)) ? P : m), sg = Math.sign(area(big)), outs = Q.filter(P => Math.sign(area(P)) === sg), holes = Q.filter(P => Math.sign(area(P)) !== sg);
    const xs = outs.flat().map(p => p[0]), ys = outs.flat().map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const V = p => new T.Vector2(p[0] - (x0 + x1) / 2, y1 - p[1]);
    return { w: x1 - x0, h: y1 - y0, shapes: outs.map(P => { const S = new T.Shape(P.map(V)); holes.filter(h => inside(P, h[0][0], h[0][1])).forEach(h => S.holes.push(new T.Path(h.map(V)))); return S; }) };
  }

  /* ── العدّة: كل ما يحتاجه مشهد جديد ── */
  function kit(T, W, H, c) {
    const scene = new T.Scene(); scene.environment = env; scene.environmentIntensity = 0.62;
    const cam = new T.PerspectiveCamera(26, W / H, 0.1, 200), K = { T, W, H, c, scene, cam, trash: [] };
    const keep = x => { K.trash.push(x); return x; };
    /* ضوء رئيسي ناعم الظل: سبعة أضواء متجاورة بدل واحد، فحافة الظل تتلاشى كما في الاستوديو */
    const key = [[0, 0], [0.9, 0], [0.45, 0.78], [-0.45, 0.78], [-0.9, 0], [-0.45, -0.78], [0.45, -0.78]];
    K.light = (x, y, z, size = 9, power = 2.3) => { key.forEach(([a, b]) => { const l = new T.DirectionalLight(0xffffff, power / key.length); l.position.set(x + a * 0.42, y, z + b * 0.42); l.castShadow = true; l.shadow.mapSize.set(1024, 1024);
      Object.assign(l.shadow.camera, { left: -size, right: size, top: size, bottom: -size, near: 1, far: 60 }); l.shadow.bias = -0.0006; l.shadow.normalBias = 0.03; l.shadow.radius = 9; scene.add(l); keep(l.shadow); }); };
    K.mat = (col, o = {}) => keep(new T.MeshPhysicalMaterial(Object.assign({ color: new T.Color(col), roughness: 0.42, metalness: 0, clearcoat: 0.35, clearcoatRoughness: 0.35 }, o)));
    K.glass = (col, op = 0.22) => K.mat(col, { transparent: true, opacity: op, roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.05, side: T.DoubleSide, depthWrite: false });
    K.mesh = (geo, mat, o = {}) => { const m = new T.Mesh(keep(geo), mat); m.castShadow = o.cast !== false; m.receiveShadow = o.recv !== false; if (o.at) m.position.set(...o.at); (o.in || scene).add(m); return m; };
    K.box = (w, h, d, mat, o = {}) => K.mesh(new T.RoundedBoxGeometry(w, h, d, 5, Math.min(o.r == null ? 0.1 : o.r, w / 2.01, h / 2.01, d / 2.01)), mat, o);
    K.ball = (r, mat, o = {}) => K.mesh(new T.SphereGeometry(r, 48, 32), mat, o);
    K.cyl = (r0, r1, h, mat, o = {}) => K.mesh(new T.CylinderGeometry(r0, r1, h, o.seg || 64, 1, !!o.open), mat, o);
    K.group = (o = {}) => { const g = new T.Group(); if (o.at) g.position.set(...o.at); (o.in || scene).add(g); return g; };
    /* الأرض تستقبل الظل فقط، فتبقى خلفية الشريحة كما هي */
    K.ground = (y = 0, op = 0.24) => { const m = K.mesh(new T.PlaneGeometry(120, 120), keep(new T.ShadowMaterial({ color: new T.Color(c.dark ? '#000000' : c.deep), opacity: c.dark ? 0.5 : op })), { cast: false, at: [0, y, 0] }); m.rotation.x = -Math.PI / 2; return m; };
    /* نص على سطح المجسّم نفسه */
    K.decal = (s, w, h, col, o = {}) => { const k = 220, cv = document.createElement('canvas'); cv.width = Math.round(w * k); cv.height = Math.round(h * k); const X = cv.getContext('2d'), L = [].concat(s), n = L.length;
      let size = Math.min(cv.height / n * 0.62, (o.size || 9) * k); L.forEach(q => { X.font = '800 100px ' + FAM; size = Math.min(size, 92 * cv.width / X.measureText(q).width); });
      X.font = '800 ' + size + 'px ' + FAM; X.fillStyle = col; X.textAlign = o.al || 'center'; X.textBaseline = 'middle'; X.direction = 'rtl'; const lh = size * 1.45;
      L.forEach((q, i) => X.fillText(q, o.al === 'right' ? cv.width * 0.96 : cv.width / 2, cv.height / 2 + (i - (n - 1) / 2) * lh + size * 0.04));
      const t = keep(new T.CanvasTexture(cv)); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
      const m = K.mesh(new T.PlaneGeometry(w, h), keep(new T.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false, depthWrite: false })), Object.assign({ cast: false, recv: false }, o)); m.renderOrder = 3; return m; };
    /* كلمة مجسّمة: عرضها w على الأكثر وارتفاعها h على الأكثر، وقاعدتها عند y=0 */
    K.word = (s, w, h, d, front, side, o = {}) => { const S = outline(T, String(s), 230); if (!S) return null; const k = Math.min(w / S.w, h / S.h), g = K.group(o);
      const geo = new T.ExtrudeGeometry(S.shapes, { depth: d / k, bevelEnabled: true, bevelThickness: 0.035 / k, bevelSize: 0.022 / k, bevelSegments: 4, curveSegments: 1 }); geo.scale(k, k, k); geo.translate(0, 0, -d / 2);
      const m = K.mesh(geo, [front, side], { in: g }); g.userData = { w: S.w * k, h: S.h * k, mesh: m }; return g; };
    K.look = (px, py, pz, tx, ty, tz, fov) => { cam.position.set(px, py, pz); cam.lookAt(tx, ty, tz); if (fov) cam.fov = fov; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); };
    /* تأطير تلقائي: زاوية نظر + نقاط يجب أن تظهر + هوامش (نسبة من الإطار: يسار، أعلى، يمين، أسفل) ← يحسب البعد والمركز.
       بعدها K.orbit(dx, dy) يدور حول المشهد بزاويتين صغيرتين (راديان) من الزاوية نفسها */
    K.frame = (yaw, pitch, pts, pad = [0.05, 0.05, 0.05, 0.05], fov = 26) => { let D = 20, C = pts.reduce((a, p) => a.map((v, i) => v + p[i] / pts.length), [0, 0, 0]);
      const put = (y, q) => { const e = [Math.sin(y) * Math.cos(q), Math.sin(q), Math.cos(y) * Math.cos(q)]; K.look(C[0] + e[0] * D, C[1] + e[1] * D, C[2] + e[2] * D, ...C, fov); };
      const w = (1 - pad[0] - pad[2]) * W, h = (1 - pad[1] - pad[3]) * H, mx = (pad[0] + (1 - pad[0] - pad[2]) / 2) * W, my = (pad[1] + (1 - pad[1] - pad[3]) / 2) * H;
      for (let i = 0; i < 24; i++) { put(yaw, pitch); const P = pts.map(p => K.at(...p)), X = P.map(p => p[0]), Y = P.map(p => p[1]), x0 = Math.min(...X), x1 = Math.max(...X), y0 = Math.min(...Y), y1 = Math.max(...Y);
        const u = 2 * D * Math.tan(fov * Math.PI / 360) / H, rx = new T.Vector3().setFromMatrixColumn(cam.matrixWorld, 0), ry = new T.Vector3().setFromMatrixColumn(cam.matrixWorld, 1), dx = ((x0 + x1) / 2 - mx) * u, dy = (my - (y0 + y1) / 2) * u;
        C = [C[0] + rx.x * dx + ry.x * dy, C[1] + rx.y * dx + ry.y * dy, C[2] + rx.z * dx + ry.z * dy]; D *= Math.max((x1 - x0) / w, (y1 - y0) / h); }
      K.orbit = (a = 0, b = 0, z = 1) => { const D0 = D; D *= z; put(yaw + a, pitch + b); D = D0; }; K.orbit(); };
    K.corners = (x0, x1, y0, y1, z0, z1) => [x0, x1].flatMap(x => [y0, y1].flatMap(y => [z0, z1].map(z => [x, y, z])));
    K.at = (x, y, z) => { const v = new T.Vector3(x, y, z).project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; };
    K.of = (obj, x = 0, y = 0, z = 0) => { obj.updateWorldMatrix(true, false); const v = new T.Vector3(x, y, z).applyMatrix4(obj.matrixWorld); return K.at(v.x, v.y, v.z); };
    return K;
  }

  /* ── بطاقات مسطحة فوق المجسّم: دائماً مقروءة ومواجهة للقارئ ── */
  const onAcc = c => lum(c.acc) > 0.68 ? '#1A1A1A' : '#FFFFFF';
  const tag = (X, s, x, y, c, o = {}) => { const k = o.k == null ? 1 : o.k; if (!s || k <= 0) return; const fs = o.size || 34; X.save(); X.globalAlpha *= cl(k); X.font = '800 ' + fs + 'px ' + FAM;
    const w = Math.min(o.max || 380, X.measureText(s).width + fs * 1.2), h = fs * 1.78, cx = cl(x, w / 2 + 6, (o.W || 900) - w / 2 - 6), cy = y + (1 - cl(k)) * 14;
    rr(X, cx - w / 2, cy - h / 2, w, h, h / 2); X.fillStyle = o.ghost ? c.bg : o.hero ? c.acc : c.ink; X.fill(); if (o.ghost) { X.strokeStyle = c.acc; X.lineWidth = 4; X.setLineDash([12, 9]); X.stroke(); X.setLineDash([]); }
    txt(X, s, cx, cy, fs, o.ghost ? c.ink : o.hero ? onAcc(c) : c.bg, { max: w - fs * 0.8 }); X.restore(); return [cx, cy, w, h]; };
  const lead = (X, a, b, col, k = 1) => { if (k <= 0) return; X.save(); X.globalAlpha *= cl(k); X.strokeStyle = col; X.lineWidth = 3; X.lineCap = 'round'; X.beginPath(); X.moveTo(a[0], a[1]); X.lineTo(lp(a[0], b[0], k), lp(a[1], b[1], k)); X.stroke(); X.fillStyle = col; X.beginPath(); X.arc(a[0], a[1], 6, 0, TAU); X.fill(); X.restore(); };
  /* الحلقة: عند 0 الحالة النهائية، ثم رجوع سريع إلى البداية (0.2–0.8)، ثم المشهد. st(a,b) = تقدّم ضربة بين ثانيتين */
  const loop = t => { const rev = 1 - eio(pr(t, 0.2, 0.8)), live = t >= 0.8; return { live, rev, st: (a, b, e) => live ? (e || (u => u))(pr(t, a, b)) : rev }; };
  const names = (L, d) => ([].concat(L && L.length ? L : d)).map(x => typeof x === 'string' ? { name: x } : x);

  /* ── الواجهة ── */
  const SC3 = G.SC3 = { defs, tag, lead, loop, names, mix, lum, palette, ok: () => !!renderer(), stats: { build: 0, frames: 0 } };
  SC3.def = function (name, D) {
    defs[name] = D;
    SC.scenes[name] = { W: D.W || 900, H: D.H || 760, is3d: true, draw(X, t, o, c0) {
      const W = o.W || D.W || 900, H = o.H || D.H || 760, r = renderer();
      if (!r) return flat(X, D, o, c0, W, H);
      const id = name + '|' + W + 'x' + H + '|' + fontOk() + '|' + JSON.stringify(Object.assign({}, o, { c: 0 })) + '|' + [c0.ink, c0.acc, c0.bg].join();
      let S = cache.get(id);
      if (!S) { const c = palette(c0), K = kit(G.THREE, W, H, c); S = Object.assign({ K }, D.build(K, o, c)); cache.set(id, S); SC3.stats.build++;
        if (cache.size > 5) { const [k0, old] = cache.entries().next().value; cache.delete(k0); old.K.trash.forEach(x => x.dispose && x.dispose()); } }
      const tt = t >= T0 ? 0 : t; /* آخر إطار هو أول إطار حرفياً */
      S.update(tt); r.setSize(W * SS, H * SS, false); r.render(S.K.scene, S.K.cam); SC3.stats.frames++;
      X.save(); X.imageSmoothingEnabled = true; X.imageSmoothingQuality = 'high'; if (S.under) S.under(X, tt); X.drawImage(r.domElement, 0, 0, W, H); if (S.over) S.over(X, tt); X.restore();
    } };
  };
  /* متصفح بلا WebGL: الكلمات نفسها بطاقات مرتبة، فلا تخرج شريحة فارغة */
  function flat(X, D, o, c, W, H) { const L = (D.words ? D.words(o) : []).filter(Boolean), n = L.length || 1, h = Math.min(110, H / n); L.forEach((s, i) => tag(X, s, W / 2, H / 2 + (i - (n - 1) / 2) * h, c, { size: 42, max: W - 40, hero: i === n - 1 })); }

  /* ══════ 1) word3d ══════ o: {text, base} */
  SC3.def('word3d', { W: 900, H: 700, words: o => [o.text || 'البيع', o.base], build(K, o, c) {
    K.light(-3, 12, 9); K.ground(0);
    const hero = [K.mat(c.acc, { roughness: 0.3, clearcoat: 0.8 }), K.mat(mix(c.acc, '#000000', 0.34))], fc = c.dark ? c.soft : c.deep, foot = [K.mat(fc, { roughness: 0.35 }), K.mat(mix(fc, c.dark ? '#000000' : '#FFFFFF', c.dark ? 0.35 : 0.2))];
    const b = o.base ? K.word(o.base, 7.4, 2.5, 0.85, ...foot) : null, th = 0.24, top = b ? b.userData.h + th : 0, w = K.word(o.text || 'البيع', b ? 6 : 7.6, b ? 2.7 : 3.8, b ? 0.75 : 0.95, ...hero); if (!w) return { update() { } };
    const ww = Math.max(w.userData.w, b ? b.userData.w : 0), hh = top + w.userData.h, plank = b ? K.box(ww + 0.7, th, 1.9, K.mat(c.gold, { roughness: 0.3 }), { at: [0, top - th / 2, 0], r: 0.09 }) : null;
    K.frame(-0.24, 0.13, K.corners(-ww / 2 - 0.3, ww / 2 + 0.3, 0, hh, -0.6, 0.6), [0.05, 0.07, 0.05, 0.1]);
    return { update(t) { const L = loop(t), sw = Math.sin(pr(t, 0.8, 3.9) * Math.PI);
      if (b) { const k = L.live ? pr(t, 0.9, 1.6) : L.rev, u = k * k, hit = L.live ? pr(t, 1.6, 2.6) : 1, q = Math.sin(hit * Math.PI * 3) * (1 - hit) ** 2;
        w.position.y = top + lp(6.5, 0, u) + Math.max(0, L.live && t > 1.6 ? Math.abs(Math.sin(hit * Math.PI * 2)) * 0.3 * (1 - hit) ** 2 : 0); w.rotation.z = lp(-0.2, 0, u); w.visible = k > 0.01; b.scale.y = 1 - 0.08 * q; plank.position.y = b.userData.h * b.scale.y + th / 2; if (q > 0 && u === 1) w.position.y -= b.userData.h * 0.08 * q; }
      else w.rotation.x = lp(-Math.PI / 2, 0, L.st(0.9, 2.1, back));
      K.orbit(0.46 * sw, 0.03 * sw); } };
  } });

  /* ══════ 2) domino3d ══════ o: {items:[...], gap: رقم الحجر الناقص يبدأ من 0 (أو null فتسقط كلها)} */
  SC3.def('domino3d', { W: 900, H: 640, words: o => names(o.items, ['الإعلان', 'الصفحة', 'الرسائل', 'البيع']).map((x, i) => i === o.gap ? x.name + ' ؟' : x.name), build(K, o, c) {
    const T = K.T, it = names(o.items, ['الإعلان', 'الصفحة', 'الرسائل', 'البيع']).slice(0, 6), n = it.length, gap = o.gap == null ? -1 : +o.gap, d = 0.46, s = 2.6, h = 2.4, w = 1.6, x = i => ((n - 1) / 2 - i) * s, end = gap >= 0 ? gap : n;
    K.light(3, 13, 8, 4 + n * 1.3); K.ground(0);
    const cols = c.dark ? [c.soft, c.gold] : [c.deep, c.teal], flat = Math.PI / 2;
    /* الحجر الذي قبل الثغرة يسقط على الأرض ولا يلمس ما بعدها: هذه هي الفكرة */
    const piv = it.map((q, i) => { const g = K.group({ at: [x(i) - d / 2, 0, 0] }), last = i === n - 1;
      if (i === gap) { const box = new T.BoxGeometry(d, h, w), e = new T.LineSegments(new T.EdgesGeometry(box), new T.LineBasicMaterial({ color: new T.Color(c.acc) })); K.trash.push(box, e.geometry, e.material); e.position.set(d / 2, h / 2, 0); g.add(e); K.box(d, h, w, K.mat(c.acc, { transparent: true, opacity: 0.3, depthWrite: false, clearcoat: 0 }), { in: g, at: [d / 2, h / 2, 0], r: 0.02, cast: false }); return g; }
      K.box(d, h, w, K.mat(last ? c.acc : cols[i % 2], { roughness: 0.28, clearcoat: 0.8 }), { in: g, at: [d / 2, h / 2, 0], r: 0.1 }); return g; });
    const dur = Math.min(0.5, 2.2 / end), t0 = 1.0; K.frame(0.2, 0.3, K.corners(x(n - 1) - 1.1 - (gap < 0 ? 2.6 : 0), x(0) + 0.9, 0, h, -w / 2, w / 2), [0.03, 0.05, 0.03, 0.2], 24);
    return { update(t) { const L = loop(t); piv.forEach((g, i) => { if (i === gap || i >= end) { g.rotation.z = 0; return; } const u = L.live ? pr(t, t0 + i * dur, t0 + i * dur + 0.62) : L.rev; g.rotation.z = flat * (L.live ? u * u : u); }); K.orbit(0.3 * Math.sin(pr(t, 0.8, 3.9) * Math.PI)); },
      over(X, t) { const L = loop(t), tg = t0 + end * dur + 0.3; it.forEach((q, i) => { const p = K.at(x(i) - (i < end ? 0.35 : 0), 0, w / 2 + 0.5), miss = i === gap, k = miss ? L.st(tg, tg + 0.45, back) : 1;
        tag(X, miss ? q.name + ' ؟' : q.name, p[0], p[1] + 36 + (n > 4 && i % 2 ? 60 : 0), c, { size: n > 4 ? 28 : 34, hero: i === n - 1 && gap < 0, ghost: miss, k: cl(k) }); });
        if (gap >= 0) { const p = K.at(x(gap), h / 2, 0); ring(X, p[0], p[1], pr(t, tg, tg + 0.9), c.acc, 40, 170, 6); } } };
  } });

  /* ══════ 3) funnel3d ══════ o: {stages:[أعلى … أسفل], out:'عميل'} */
  SC3.def('funnel3d', { W: 900, H: 860, words: o => names(o.stages, ['متابع', 'مسجّل', 'مهتم']).map(x => x.name).concat(o.out || 'عميل'), build(K, o, c) {
    const st = names(o.stages, ['متابع', 'مسجّل', 'مهتم']).slice(0, 4), n = st.length, Y = 7.4, y0 = 1.9, hh = (Y - y0) / n, rad = y => lp(0.62, 3.1, Math.pow(cl((y - y0) / (Y - y0)), 1.25));
    K.light(-2, 17, 6, 10); K.ground(0, 0.2);
    const cols = [c.dark ? c.soft : c.deep, c.teal, c.gold, c.stone], ox = -0.9;
    for (let i = 0; i < n; i++) { const a = Y - i * hh - 0.07, b = Y - (i + 1) * hh + 0.07, P = []; for (let k = 0; k <= 14; k++) { const y = lp(b, a, k / 14); P.push(new K.T.Vector2(rad(y), y)); }
      const g = K.mesh(new K.T.LatheGeometry(P, 72), K.glass(cols[i], c.dark ? 0.34 : 0.3), { cast: true, recv: false, at: [ox, 0, 0] }); g.renderOrder = 2;
      const r = K.mesh(new K.T.TorusGeometry(rad(a), 0.075, 20, 96), K.mat(cols[i], { roughness: 0.25 }), { at: [ox, a, 0] }); r.rotation.x = Math.PI / 2; }
    /* الوعاء: ما وصل فعلاً */
    K.cyl(1.35, 1.2, 0.26, K.mat(c.acc, { roughness: 0.3 }), { at: [ox, 0.13, 0] });
    const N = 54, gr = SC.h.seed(11), B = Array.from({ length: N }, (_, i) => ({ u: i / N, a: gr() * TAU, r: 0.35 + 0.6 * gr(), stop: i % 9 === 0 ? 1 : i % 3 === 0 ? 0.66 : 0.36 + 0.2 * gr() }));
    const mat = K.mat(c.dark ? c.soft : mix(c.deep, '#FFFFFF', 0.12)), hot = K.mat(c.acc, { roughness: 0.28, clearcoat: 0.8 });
    const balls = B.map(b => K.ball(b.stop === 1 ? 0.22 : 0.17, b.stop === 1 ? hot : mat));
    const kept = [[0, 0.5, 0.35], [-0.42, 0.5, -0.2], [0.42, 0.5, -0.2]].map(p => K.ball(0.25, hot, { at: [ox + p[0], p[1], p[2]] }));
    return { update(t) { const f = 2 * eio(pr(t, 0.2, 3.9));
      balls.forEach((m, i) => { const b = B[i], u = (b.u + f) % 1, k = u / b.stop; if (k >= 1) { m.visible = false; return; } m.visible = true;
        const y = lp(9.3, 0.5, Math.pow(u, 1.15)), wall = y > Y ? 2.5 * b.r : Math.max(0, rad(y) - 0.3) * lp(b.r, 0.92, cl((Y - y) / 4)), a = b.a + u * 7; m.position.set(ox + Math.cos(a) * wall, y, Math.sin(a) * wall);
        m.scale.setScalar(Math.min(1, u * 12, (1 - k) * 9)); });
      kept.forEach((m, i) => { const q = 1 + 0.18 * Math.sin(pr(t, 2.2 + i * 0.5, 2.7 + i * 0.5) * Math.PI); m.scale.setScalar(q); });
      const s = Math.sin(pr(t, 0.2, 3.9) * Math.PI); K.look(4.5 * s * 0.6, 8.6, 20, 0.35, 4.25, 0, 29); },
      over(X) { st.forEach((q, i) => { const y = Y - (i + 0.5) * hh, p = K.at(ox + rad(y) * 0.98, y, 0.2), z = [760, p[1]]; lead(X, p, [z[0] - 60, z[1]], cols[i] === c.stone ? c.mut : cols[i]); tag(X, q.name, z[0], z[1], c, { size: 38, max: 250 }); });
        const p = K.at(ox + 1.3, 0.4, 0); lead(X, p, [690, p[1]], c.acc); tag(X, o.out || 'عميل', 760, p[1], c, { size: 42, hero: true, max: 260 }); } };
  } });

  /* ══════ 4) steps3d ══════ o: {items:[من الأسفل إلى الأعلى]} */
  SC3.def('steps3d', { W: 900, H: 780, words: o => names(o.items, ['هدية', 'ورشة', 'دورة', 'مرافقة']).map(x => x.name), build(K, o, c) {
    const it = names(o.items, ['هدية', 'ورشة', 'دورة', 'مرافقة']).slice(0, 5), n = it.length, w = Math.min(2.5, 9.6 / n), d = 2.6, rise = Math.min(1.25, 4.9 / n), h = i => 1.05 + i * rise, x = i => ((n - 1) / 2 - i) * w;
    K.light(5, 14, 9, 10); K.ground(0);
    const st = it.map((q, i) => { const last = i === n - 1, g = K.group({ at: [x(i), 0, 0] }), base = last ? c.acc : [c.stone, c.gold, c.teal, c.dark ? c.soft : c.deep][n === 5 ? i : Math.round(i * 3 / Math.max(1, n - 2))];
      K.box(w - 0.08, h(i), d, K.mat(base, { roughness: last ? 0.3 : 0.5 }), { in: g, at: [0, h(i) / 2, 0], r: 0.1 }); K.decal(q.name, w - 0.35, 0.78, lum(base) > 0.58 ? (c.dark ? c.bg : c.deep) : '#FFFFFF', { in: g, at: [0, h(i) - 0.58, d / 2 + 0.012] }); return g; });
    const r = 0.46, ball = K.ball(r, K.mat('#FFFFFF', { roughness: 0.16, clearcoat: 1 })), hop = Math.min(0.46, 1.9 / n), t0 = 1.4, pole = K.group({ at: [x(n - 1) - w * 0.28, h(n - 1), -d * 0.28] });
    K.cyl(0.045, 0.045, 2, K.mat(c.dark ? c.soft : c.deep), { in: pole, at: [0, 1, 0], seg: 20 }); const sh = new K.T.Shape([[0, 0], [1.15, -0.36], [0, -0.72]].map(p => new K.T.Vector2(...p))), flag = K.mesh(new K.T.ExtrudeGeometry(sh, { depth: 0.05, bevelEnabled: false }), K.mat(c.acc), { in: pole, at: [0.04, 1.96, 0] });
    K.frame(0.26, 0.24, K.corners(x(n - 1) - w / 2, x(0) + w / 2, 0, 0.4, -d / 2, d / 2).concat(K.corners(x(n - 1) - w / 2, x(n - 1) + w / 2, 0, h(n - 1) + 2, -d / 2, d / 2)), [0.04, 0.04, 0.04, 0.06]);
    return { update(t) { const L = loop(t); st.forEach((g, i) => { const k = L.live ? back(pr(t, 0.8 + i * 0.13, 1.25 + i * 0.13)) : lp(0.02, 1, L.rev); g.scale.y = Math.max(0.02, k); });
      const p = L.live ? cl((t - t0) / hop, 0, n) : n, i = Math.min(n - 1, Math.floor(p)), u = p >= n ? 1 : p - i, from = i === 0 ? [x(0) + w * 1.05, 0] : [x(i - 1), h(i - 1)], to = [x(i), h(i)];
      const y = lp(from[1], to[1], u) + 4 * u * (1 - u) * 1.15, land = Math.max(0, 1 - Math.min(u, 1 - u) * 7), q = p >= n ? 0 : land * 0.2; ball.position.set(lp(from[0], to[0], u), y + r * (1 - q), 0.35); ball.scale.set(1 + q * 0.6, 1 - q, 1 + q * 0.6);
      const vis = L.live ? eo(pr(t, 1.3, 1.5)) : L.rev; ball.scale.multiplyScalar(Math.max(0.001, vis));
      const f = L.st(t0 + n * hop - 0.05, t0 + n * hop + 0.5, back); pole.scale.setScalar(Math.max(0.001, f)); flag.rotation.y = 0.35 * Math.sin(pr(t, t0 + n * hop, 4) * Math.PI * 4) * (1 - pr(t, t0 + n * hop, 4));
      K.orbit(-0.2 * Math.sin(pr(t, 0.8, 3.9) * Math.PI)); } };
  } });

  /* ══════ 5) balance3d ══════ o: {a:'يمين', b:'يسار', heavy:'b', an:3, bn:1} */
  SC3.def('balance3d', { W: 900, H: 760, words: o => [o.a || 'عدد الساعات', o.b || 'النتيجة'], build(K, o, c) {
    K.light(-4, 14, 8, 9); K.ground(0);
    const steel = K.mat(c.dark ? c.soft : c.deep, { roughness: 0.28, clearcoat: 0.8 }), brass = K.mat(c.gold, { roughness: 0.22, metalness: 0.55 }), L0 = 3.3, top = 5.6;
    K.cyl(1.5, 1.7, 0.34, steel, { at: [0, 0.17, 0] }); K.cyl(0.13, 0.2, top - 0.3, steel, { at: [0, top / 2 + 0.1, 0], seg: 32 }); K.ball(0.3, brass, { at: [0, top + 0.02, 0] });
    const beam = K.group({ at: [0, top, 0] }); K.box(L0 * 2 + 0.3, 0.2, 0.28, brass, { in: beam, r: 0.09 });
    const heavy = (o.heavy || 'b') === 'b' ? -1 : 1, cnt = { 1: Math.max(1, Math.min(4, +o.an || 3)), '-1': Math.max(1, Math.min(4, +o.bn || 1)) };
    const pan = sx => { const g = K.group(), hot = sx === heavy; K.cyl(1.55, 1.15, 0.26, steel, { in: g, at: [0, -3.0, 0] }); [0, 1, 2].forEach(k => { const a = k * TAU / 3 + Math.PI / 6, C = new K.T.CatmullRomCurve3([new K.T.Vector3(0, 0, 0), new K.T.Vector3(Math.cos(a) * 1.4, -2.9, Math.sin(a) * 1.4)]); K.mesh(new K.T.TubeGeometry(C, 2, 0.028, 8), steel, { in: g }); });
      const n = cnt[sx], big = n === 1, z = big ? 1.35 : 0.74, spots = big ? [[0, 0, 0]] : [[-0.42, 0, 0.12], [0.42, 0, 0.12], [0, 1, 0], [0, 0, -0.6]];
      const blocks = spots.slice(0, n).map((p, i) => { const b = big ? K.mesh(new K.T.IcosahedronGeometry(0.86, 0), K.mat(hot ? c.acc : c.teal, { roughness: 0.18, clearcoat: 1, flatShading: true }), { in: g }) : K.box(z, z, z, K.mat(hot ? c.acc : [c.teal, c.dark ? c.soft : c.deep, c.gold, c.teal][i]), { in: g, r: 0.09 }); b.userData = { y: -2.87 + (big ? 0.72 : z / 2 + p[1] * z), x: p[0], z: p[2], r: big ? 0.4 : (i - 1) * 0.16 }; return b; });
      return { g, blocks, sx }; };
    const P = [pan(1), pan(-1)], amp = 0.21; K.frame(-0.12, 0.13, K.corners(-L0 - 1.5, L0 + 1.5, 0, top + 0.75, -1.2, 1.2), [0.02, 0.03, 0.02, 0.05]);
    return { update(t) { const L = loop(t), tl = 2.35, u = Math.max(0, t - tl), swing = L.live ? (t < tl ? 0 : 1 - Math.exp(-2.6 * u) * Math.cos(5.2 * u)) : L.rev, end = L.live ? lp(swing, 1, pr(t, 3.3, 3.9)) : swing;
      const other = L.live ? 0.55 * Math.sin(pr(t, 1.3, 2.35) * Math.PI) : 0, ang = amp * heavy * (end - other); beam.rotation.z = -ang;
      P.forEach(p => { p.g.position.set(p.sx * L0 * Math.cos(ang), top - p.sx * L0 * Math.sin(ang), 0); p.blocks.forEach((b, i) => { const late = p.sx === heavy ? 1.9 : 0.9 + i * 0.22, k = L.live ? pr(t, late, late + 0.45) : L.rev, q = b.userData; b.position.set(q.x, q.y + (1 - k * k) * 4.6, q.z); b.rotation.y = q.r + (1 - k) * 1.2; b.visible = k > 0.02; }); });
      K.orbit(0.24 * Math.sin(pr(t, 0.8, 3.9) * Math.PI)); },
      over(X) { P.forEach(p => { const q = K.of(p.g, 0, -3.15, 1.2); tag(X, p.sx === 1 ? (o.a || 'عدد الساعات') : (o.b || 'النتيجة'), q[0], q[1] + 52, c, { size: 38, hero: p.sx === heavy, max: 400 }); }); } };
  } });

  /* ══════ 6) layers3d ══════ o: {items:[من الأعلى إلى الأسفل], hero: رقم الطبقة الأهم} */
  SC3.def('layers3d', { W: 900, H: 860, words: o => names(o.items, ['النتيجة', 'الطريقة', 'الأدوات', 'المتابعة']).map(x => x.name), build(K, o, c) {
    const it = names(o.items, ['النتيجة', 'الطريقة', 'الأدوات', 'المتابعة']).slice(0, 5), n = it.length, hero = o.hero == null ? 0 : +o.hero, th = 0.62, open = Math.min(1.95, 7 / n), y = (i, k) => 0.35 + (n - 1 - i) * lp(th + 0.03, open, k);
    K.light(-5, 15, 8, 9); K.ground(0);
    const cols = [c.dark ? c.soft : c.deep, c.teal, c.gold, c.stone, c.dark ? c.deep : c.soft], pick = i => i === hero ? c.acc : cols[(i > hero ? i - 1 : i) % 5], ox = -1.35;
    const S = it.map((q, i) => { const g = K.group({ at: [ox, 0, 0] }); g.rotation.y = Math.PI / 4; K.box(3.9, th, 3.9, K.mat(pick(i), { roughness: 0.32, clearcoat: 0.6 }), { in: g, r: 0.16 }); return g; });
    K.frame(0, 0.46, K.corners(ox - 2.6, ox + 2.6, 0, y(0, 1) + th, -2.6, 2.6), [0.03, 0.04, 0.36, 0.05]);
    return { update(t) { const L = loop(t); S.forEach((g, i) => { const k = L.live ? back(pr(t, 1.0 + i * 0.12, 2.0 + i * 0.12)) : L.rev; g.position.y = y(i, k) + th / 2; });
      const s = Math.sin(pr(t, 0.8, 3.9) * Math.PI), a = 0.38 * s; S.forEach(g => { g.rotation.y = Math.PI / 4 + a; }); K.orbit(0, 0.03 * s); },
      over(X, t) { const L = loop(t); it.forEach((q, i) => { const k = L.st(1.9 + i * 0.22, 2.3 + i * 0.22, eo), p = K.at(ox + 2.72, y(i, 1) + th / 2, 0), z = [748, p[1]]; lead(X, p, [z[0] - 40, z[1]], i === hero ? c.acc : c.mut, k); tag(X, q.name, z[0], z[1], c, { size: 36, hero: i === hero, k, max: 285 }); }); } };
  } });

  /* ══════ 7) phone3d ══════ o: {title:'الرسائل', msgs:[{t:'نص', me:true}]}  me = الطرف الذي تكتب باسمه (لون الهوية) */
  SC3.def('phone3d', { W: 900, H: 900, words: o => (o.msgs || [{ t: 'كيف أسجّل؟' }, { t: 'وصلك الرابط', me: true }]).map(m => m.t || m), build(K, o, c) {
    const ms = (o.msgs || [{ t: 'كيف أسجّل؟' }, { t: 'وصلك الرابط', me: true }]).slice(0, 4).map(m => typeof m === 'string' ? { t: m } : m), n = ms.length;
    K.light(-5, 12, 12, 9); K.ground(-4.75, 0.2);
    const g = K.group(), W0 = 4.5, H0 = 9.1; K.box(W0, H0, 0.5, K.mat(c.dark ? '#2B3440' : c.deep, { roughness: 0.2, clearcoat: 1 }), { in: g, r: 0.25 });
    const RR = (w, h, r) => { const s = new K.T.Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s; };
    const slab = (w, h, d, r, m, q) => K.mesh(new K.T.ExtrudeGeometry(RR(w, h, r), { depth: d, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 3, curveSegments: 14 }), m, q);
    slab(W0 - 0.36, H0 - 0.36, 0.01, 0.42, K.mat(c.dark ? '#F4F1EC' : mix(c.stone, '#FFFFFF', 0.45), { roughness: 0.6, clearcoat: 0 }), { in: g, at: [0, 0, 0.25], cast: false });
    slab(W0 - 0.42, 0.98, 0.02, 0.36, K.mat(c.teal), { in: g, at: [0, H0 / 2 - 0.71, 0.29], cast: false }); K.decal(o.title || 'الرسائل', 2.7, 0.62, '#FFFFFF', { in: g, at: [-0.1, H0 / 2 - 0.71, 0.36] });
    const dot = K.cyl(0.29, 0.29, 0.05, K.mat(c.gold), { in: g, at: [1.6, H0 / 2 - 0.71, 0.36], cast: false }); dot.rotation.x = Math.PI / 2;
    slab(W0 - 1.5, 0.62, 0.02, 0.3, K.mat('#FFFFFF'), { in: g, at: [0.42, -H0 / 2 + 0.72, 0.29], cast: false }); const send = K.cyl(0.33, 0.33, 0.06, K.mat(c.acc), { in: g, at: [-1.62, -H0 / 2 + 0.72, 0.32], cast: false }); send.rotation.x = Math.PI / 2;
    const gap = Math.min(2.05, 6.3 / n), y0 = H0 / 2 - 1.25 - (6.3 - gap * (n - 1)) / 2;
    const B = ms.map((m, i) => { const b = K.group({ in: g }), L = wrap(m.t), wd = Math.min(4.7, 1.0 + Math.max(...L.map(s => s.length)) * 0.245), ht = L.length > 1 ? 1.42 : 0.98; slab(wd, ht, 0.16, 0.34, K.mat(m.me ? c.acc : '#FFFFFF', { roughness: 0.3, clearcoat: 0.7 }), { in: b, at: [0, 0, 0] }); K.decal(L.length > 1 ? L : L[0], wd - 0.3, ht - 0.1, m.me ? onAcc(c) : '#1A1A1A', { in: b, at: [0, 0, 0.2] }); b.userData = { x: m.me ? -0.75 : 0.75, y: y0 - i * gap }; return b; });
    function wrap(s) { const w = String(s).split(' '); if (s.length <= 15 || w.length < 2) return [String(s)]; let best = null; for (let k = 1; k < w.length; k++) { const q = [w.slice(0, k).join(' '), w.slice(k).join(' ')], m = Math.max(q[0].length, q[1].length); if (!best || m < best.m) best = { q, m }; } return best.q; }
    K.frame(0, 0.03, K.corners(-W0 / 2 - 0.5, W0 / 2 + 0.5, -H0 / 2, H0 / 2, -0.3, 0.6), [0.05, 0.03, 0.05, 0.05]);
    return { update(t) { const L = loop(t), s = Math.sin(pr(t, 0.8, 3.9) * Math.PI); g.rotation.set(-0.04, -0.26 + 0.34 * s, 0.02);
      B.forEach((b, i) => { const a = 1.0 + i * 0.6, k = L.live ? back(pr(t, a, a + 0.5)) : L.rev, q = b.userData; b.position.set(q.x * (0.4 + 0.6 * k), q.y - (1 - k) * 0.6, lp(0.3, 1.05, k)); b.scale.setScalar(Math.max(0.001, k)); });
      K.orbit(); } };
  } });

  /* ══════ 8) iceberg3d ══════ o: {top:'المنشور', under:['العرض','الصفحة','الرسائل']} */
  SC3.def('iceberg3d', { W: 900, H: 900, words: o => [o.top || 'المنشور'].concat(o.under || ['العرض', 'الصفحة', 'الرسائل']), build(K, o, c) {
    const un = names(o.under, ['العرض', 'الصفحة', 'الرسائل']).slice(0, 4), T = K.T, ox = -1.75; K.light(-7, 13, 8, 9, 2.9);
    /* صخرة واحدة مضلّعة: نصف قطرها يتبع الارتفاع، ثم يقطعها سطح الماء إلى ثلج فوقه وجليد تحته */
    const Y1 = 2.55, Y0 = -5.5, prof = [[Y1, 0.05], [1.5, 0.72], [0.5, 1.35], [0, 1.75], [-1, 2.55], [-2.2, 2.7], [-3.6, 1.95], [-4.7, 1.0], [Y0, 0.05]], rad = y => { for (let i = 1; i < prof.length; i++) if (y >= prof[i][0]) return lp(prof[i][1], prof[i - 1][1], (y - prof[i][0]) / (prof[i - 1][0] - prof[i][0])); return 0.05; };
    const rnd = SC.h.seed(17), ny = 9, na = 11, V = [], P = []; for (let j = 0; j <= ny; j++) { const y = lp(Y1, Y0, j / ny), row = []; for (let i = 0; i < na; i++) { const a = (i + (j % 2) * 0.5) / na * TAU, q = (j === 0 || j === ny) ? 1 : 0.8 + 0.4 * rnd(); row.push([Math.cos(a) * rad(y) * q, y + (j === 0 || j === ny ? 0 : (rnd() - 0.5) * 0.45), Math.sin(a) * rad(y) * q]); } V.push(row); }
    for (let j = 0; j < ny; j++) for (let i = 0; i < na; i++) { const a = V[j][i], b = V[j][(i + 1) % na], d = V[j + 1][i], e = V[j + 1][(i + 1) % na]; (j % 2 ? [a, b, e, a, e, d] : [a, b, d, b, e, d]).forEach(p => P.push(...p)); }
    const geo = () => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3)); g.computeVertexNormals(); return g; };
    const up = [new T.Plane(new T.Vector3(0, 1, 0), 0)], dn = [new T.Plane(new T.Vector3(0, -1, 0), 0.01)], g = K.group({ at: [ox, 0, 0] });
    const snow = K.mat(c.dark ? '#FFFFFF' : mix(c.teal, '#FFFFFF', 0.84), { flatShading: true, roughness: 0.6, clearcoat: 0.1, side: T.DoubleSide, clippingPlanes: up, clipShadows: true }), ice = K.mat(mix(c.teal, '#FFFFFF', c.dark ? 0.3 : 0.22), { flatShading: true, roughness: 0.3, clearcoat: 0.8, side: T.DoubleSide, clippingPlanes: dn });
    K.mesh(geo(), snow, { in: g }); const low = K.mesh(geo(), ice, { in: g });
    /* الماء: كتلة شفافة داخل الإطار يُرى ما تحتها، وسطحها أفتح */
    const sx = 5.1, sz = 3.1, sea = K.mat(c.teal, { transparent: true, opacity: c.dark ? 0.26 : 0.17, roughness: 0.1, depthWrite: false, clearcoat: 0 }), m = K.box(sx * 2, 6.2, sz * 2, sea, { at: [0, -3.1, 0], r: 0.3, cast: false, recv: false }); m.renderOrder = 4;
    const skin = K.box(sx * 2, 0.07, sz * 2, K.mat(mix(c.teal, '#FFFFFF', 0.3), { transparent: true, opacity: 0.42, roughness: 0.05, clearcoat: 1, depthWrite: false }), { at: [0, 0, 0], r: 0.03, cast: false }); skin.renderOrder = 5;
    const yy = i => -1.35 - i * Math.min(1.45, 4.2 / un.length); K.frame(0.06, 0.16, K.corners(-sx, sx, -6.2, 0, -sz, sz).concat([[ox, Y1, 0]]), [0.02, 0.04, 0.02, 0.02], 24);
    return { update(t) { const L = loop(t), k = L.live ? eio(pr(t, 1.1, 2.6)) : L.rev; low.scale.set(lp(0.45, 1, k), lp(0.06, 1, k), lp(0.45, 1, k)); g.rotation.y = 0.5 * Math.sin(pr(t, 0.8, 3.9) * Math.PI); K.orbit(0, -0.05 * Math.sin(pr(t, 0.8, 3.9) * Math.PI)); },
      over(X, t) { const L = loop(t), a = K.at(ox + 0.5, 1.2, 0.3), z = [660, a[1]]; lead(X, a, z, c.ink); tag(X, o.top || 'المنشور', 690, z[1], c, { size: 42, max: 380 });
        un.forEach((q, i) => { const k = L.st(2.3 + i * 0.3, 2.7 + i * 0.3, eo), p = K.at(ox + rad(yy(i)) * 0.8, yy(i), 1.2); lead(X, p, [640, p[1]], c.acc, k); tag(X, q.name, 690, p[1], c, { size: 38, hero: true, k, max: 340 }); }); } };
  } });

  /* الصورة الثابتة للمشهد المجسّم بدقة أعلى (تُعرض بعرض 1000 بكسل أو أكثر) */
  const still0 = SC.still; SC.still = function (name, o, c) {
    if (!defs[name]) return still0.call(this, name, o, c);
    try { const [W, H] = SC.size(name, o), k = 1.6, cv = document.createElement('canvas'); cv.width = Math.round(W * k); cv.height = Math.round(H * k); const X = cv.getContext('2d'); if (!X) return ''; X.scale(k, k); SC.draw(name, X, T0, o, c); return cv.toDataURL('image/png'); } catch (e) { if (G.console) console.error('مشهد ' + name + ': ' + e.message); return ''; }
  };
})();
