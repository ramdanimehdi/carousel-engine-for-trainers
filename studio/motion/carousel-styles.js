/* ══════ carousel-styles.js — الستايلات السبعة عشر بصيغة الكاروسيل (8 ديسمبر 2026) ══════
   كل ستايل من مونتاج الريلز (references/<style>.md) صار هنا «ستايل حركة» لكاروسيل كامل:
   - surface(X,t,fx): الأرضية بإحداثيات الكاروسيل 1080×1350 (تُرسم قبل الحركة).
   - P: ألوان الستايل (تُمرَّر إلى CM.ctx({P})).
   - feel: عائلة الإيقاع من الكتالوج (calm هادئ · punch طاقة · onetake لقطة واحدة · editorial تحريري).
   - kinds: لكل نوع شريحة قائمة حركات، الأولى هي الافتراضية والباقي بدائل.
   - templates: القوالب الخمسة المعتمدة التي يناسبها (comic · cinematic · authority · diagram · handwriting).
   القاعدة: الستايل نفسه على كل شرائح الكاروسيل، وحركة واحدة بطلة في كل شريحة، ولا يتكرر ستايل الأمس.
   الاختيار في الاستوديو: day.js ← الكاروسيل ← "mstyle": "<المفتاح>". */
(function () {
  const G = window, CM = G.CM; if (!CM) throw new Error('carousel-styles: حمّل carousel-motion.js أولاً');
  const W = CM.W, H = CM.H, TAU = Math.PI * 2;

  /* ── أرضيات بسيطة (حتمية: الحبيبات بمولّد ثابت لا بـ Math.random) ── */
  const rnd = s => { let x = Math.sin(s * 127.1) * 43758.5453; return x - Math.floor(x); };
  const fill = (X, c) => { X.fillStyle = c; X.fillRect(0, 0, W, H); };
  const grid = (X, c, step = 54, a = 1) => { X.save(); X.globalAlpha = a; X.strokeStyle = c; X.lineWidth = 1; X.beginPath();
    for (let x = 0; x <= W; x += step) { X.moveTo(x + 0.5, 0); X.lineTo(x + 0.5, H); } for (let y = 0; y <= H; y += step) { X.moveTo(0, y + 0.5); X.lineTo(W, y + 0.5); } X.stroke(); X.restore(); };
  const dots = (X, c, step = 40, r = 2.2) => { X.fillStyle = c; for (let y = step / 2; y < H; y += step) for (let x = step / 2; x < W; x += step) { X.beginPath(); X.arc(x, y, r, 0, TAU); X.fill(); } };
  const grain = (X, t, a = 0.06) => { const f = Math.floor(t * 12); X.save(); for (let i = 0; i < 900; i++) { const x = rnd(i + f * 991) * W, y = rnd(i * 3.1 + f * 17) * H; X.fillStyle = rnd(i + f) > 0.5 ? `rgba(255,255,255,${a})` : `rgba(0,0,0,${a})`; X.fillRect(x, y, 2, 2); } X.restore(); };
  const vignette = (X, a = 0.55) => { const g = X.createRadialGradient(W / 2, H / 2, H * 0.25, W / 2, H / 2, H * 0.75); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${a})`); X.fillStyle = g; X.fillRect(0, 0, W, H); };
  const floor = (X, t, bg, line) => { fill(X, bg); X.save(); X.strokeStyle = line; X.lineWidth = 2; const hz = 380, vx = W / 2, sh = (t * 30) % 90;
    for (let i = -12; i <= 12; i++) { X.beginPath(); X.moveTo(vx, hz); X.lineTo(vx + i * 160, H); X.stroke(); }
    for (let k = 0; k < 14; k++) { const y = hz + Math.pow((k * 90 + sh) / 1260, 2) * (H - hz); X.globalAlpha = 0.5 + 0.5 * (y - hz) / (H - hz); X.beginPath(); X.moveTo(0, y); X.lineTo(W, y); X.stroke(); } X.restore(); };
  const cork = (X, t) => { fill(X, '#B88A5A'); for (let i = 0; i < 2600; i++) { X.fillStyle = `rgba(${rnd(i) > 0.5 ? '90,55,25' : '230,200,150'},${0.25 * rnd(i * 7)})`; X.fillRect(rnd(i * 1.3) * W, rnd(i * 2.7) * H, 3, 3); } vignette(X, 0.35); };
  const paper = (X, bg, line) => { fill(X, bg); X.save(); X.strokeStyle = line; X.lineWidth = 1.5; for (let y = 160; y < H; y += 64) { X.beginPath(); X.moveTo(70, y); X.lineTo(W - 70, y); X.stroke(); } X.restore(); };

  const S = {};
  const def = (key, o) => { S[key] = Object.assign({ key }, o); };

  def('studio', { name: 'الاستوديو', from: 'studio-style.md', feel: 'editorial', theme: 'light',
    P: { bg: '#F4F4F0', ink: '#141414', acc: '#C8F03C', hi: '#C8F03C', mut: '#8A8A85', onAcc: '#141414' },
    surface: (X, t) => floor(X, t, '#F4F4F0', 'rgba(20,20,20,.08)'),
    say: 'أرضية استوديو فاتحة بخطوط منظور تتحرك ببطء، وكلمة العنوان داخل علامة فسفورية.',
    kinds: { cover: ['riseUp', 'highlight'], text: ['highlight', 'focus'], list: ['checklist'], stat: ['counter'], shot: ['pointerCursor', 'pushIn'], cta: ['shine', 'ctaPulse'], quote: ['focus'], diagram: ['beamConnect'] },
    templates: ['authority'] });

  def('plug', { name: 'لوحة التوصيل', from: 'plug-style.md', feel: 'editorial', theme: 'light',
    P: { bg: '#EEF0F3', ink: '#1C2333', acc: '#3C6FE0', hi: '#3C6FE0', mut: '#8C94A6' },
    surface: (X) => { fill(X, '#EEF0F3'); grid(X, 'rgba(28,35,51,.07)', 54); },
    say: 'ورق فاتح بشبكة، والأدوات تدخل واحدة بعد أخرى بلون أزرق واحد.',
    kinds: { cover: ['scrollReveal', 'riseUp'], text: ['scrollReveal'], list: ['notifs', 'checklist'], diagram: ['beamConnect'], code: ['terminalType', 'typewriter'], shot: ['phoneMockup'], stat: ['counter'], cta: ['shine'] },
    templates: ['authority', 'diagram'] });

  def('split', { name: 'الشاشة المقسومة', from: 'split-style.md', feel: 'punch', theme: 'dark',
    P: { bg: '#0A0A0A', ink: '#FFFFFF', acc: '#E07A2E', hi: '#F2A65A', mut: '#8A8A8A' },
    surface: (X, t, fx) => { fill(X, '#0A0A0A'); const r = 170, cx = W / 2, cy = H - 230; X.save(); X.beginPath(); X.arc(cx, cy, r, 0, TAU); X.clip();
      if (fx && fx.person && fx.person.ok()) { X.fillStyle = '#1B5E5C'; X.fillRect(cx - r, cy - r, 2 * r, 2 * r); fx.person(X, { x: cx - r * 1.25, y: cy - r * 1.05, w: r * 2.5, h: r * 3.1 }); } X.restore();
      X.strokeStyle = '#fff'; X.lineWidth = 6; X.beginPath(); X.arc(cx, cy, r, 0, TAU); X.stroke(); },
    say: 'الشرح في الثلثين العلويين على أسود، ومهدي في نافذة مستديرة أسفل الشريحة.',
    kinds: { cover: ['rubberPop', 'wordDrop'], text: ['caption'], diagram: ['wordPath'], list: ['checklist'], stat: ['counter'], cta: ['ctaPulse'] },
    templates: ['comic', 'authority'] });

  def('founder', { name: 'المؤسس يحكي', from: 'founder-style.md', feel: 'calm', theme: 'light',
    P: { bg: '#FFFFFF', ink: '#14213D', acc: '#E07A2E', hi: '#F2A65A', mut: '#6B7690' },
    surface: (X) => fill(X, '#F8F7F4'),
    say: 'صورة مهدي ملء الشريحة وهوك في صناديق فاتحة بخط كحلي، بلا شاشات موشن تقريباً.',
    kinds: { cover: ['kenBurns', 'handheld'], photo: ['kenBurns', 'lowerThird'], quote: ['postCard'], text: ['highlight'], cta: ['palmHold', 'shine'] },
    templates: ['cinematic'] });

  def('story', { name: 'الحكاية السينمائية', from: 'story-style.md', feel: 'calm', theme: 'dark',
    P: { bg: '#0D1B2A', ink: '#F4EFE0', acc: '#D4A574', hi: '#F2C75C', mut: '#8A93A3', onAcc: '#0D1B2A' },
    surface: (X, t) => { fill(X, '#0D1B2A'); const g = X.createRadialGradient(W * 0.7, H * 0.3, 40, W * 0.7, H * 0.3, 900); g.addColorStop(0, 'rgba(242,199,92,.18)'); g.addColorStop(1, 'rgba(242,199,92,0)'); X.fillStyle = g; X.fillRect(0, 0, W, H);
      for (let i = 0; i < 40; i++) { const x = (rnd(i) * W + t * 12 * (0.5 + rnd(i * 2))) % W, y = (rnd(i * 5) * H - t * 8 * rnd(i * 3) + H) % H; X.fillStyle = `rgba(244,239,224,${0.15 + 0.25 * rnd(i * 9)})`; X.beginPath(); X.arc(x, y, 1.5 + 2 * rnd(i * 4), 0, TAU); X.fill(); }
      grain(X, t, 0.05); vignette(X, 0.6); },
    say: 'كحلي داكن بضوء ذهبي دافئ وحبيبات فيلم وغبار يطفو. القصة تنكشف ببطء.',
    kinds: { cover: ['blurIn', 'kenBurns'], photo: ['kenBurns', 'pushIn'], text: ['scrollReveal', 'blurIn'], quote: ['ayahCalm'], compare: ['morphWord'], cta: ['shine'] },
    templates: ['cinematic'] });

  def('motionFilm', { name: 'فيلم الموشن', from: 'motion-film.md', feel: 'punch', theme: 'dark',
    P: { bg: '#0B1428', ink: '#F8F7F4', acc: '#E07A2E', clay: '#B85F1F', hi: '#F2A65A', mut: '#9AA6BC' },
    surface: (X) => { fill(X, '#0B1428'); dots(X, 'rgba(154,166,188,.10)', 48, 2); },
    say: 'كحلي ونقاط خفيفة وبرتقالي واحد. كل كلمة كبيرة تتحرك كحركة فيلم.',
    kinds: { cover: ['kashida', 'riseUp'], text: ['riseUp', 'wordSwap'], stat: ['counter', 'strokeFill'], diagram: ['craneUp', 'wordPath'], compare: ['versus'], list: ['wordPath'], cta: ['ctaPulse'] },
    templates: ['authority', 'diagram'] });

  def('oneTake', { name: 'اللقطة الواحدة', from: 'one-take.md', feel: 'onetake', theme: 'light',
    P: { bg: '#F8F7F4', ink: '#0B1428', acc: '#E07A2E', hi: '#F2A65A', mut: '#9AA6BC' },
    surface: (X) => fill(X, '#F8F7F4'),
    say: 'كاميرا متصلة بلا قطع: تقترب من التفصيلة ثم تبتعد. السحب بين الشرائح يكمل اللقطة نفسها (matchCut).',
    kinds: { cover: ['pushIn', 'swishSettle'], shot: ['pushIn', 'phoneMockup'], list: ['wordPath'], diagram: ['tilt3D', 'craneUp'], stat: ['strokeFill'], cta: ['rackFocus'] },
    templates: ['diagram', 'authority'] });

  def('machine', { name: 'الآلة المرسومة', from: 'machine-explainer.md', feel: 'editorial', theme: 'light',
    P: { bg: '#F6F5F1', ink: '#1A1F2B', acc: '#1B5E5C', hi: '#D4A574', mut: '#9AA0AA' },
    surface: (X) => { fill(X, '#F6F5F1'); X.save(); X.strokeStyle = 'rgba(26,31,43,.06)'; X.lineWidth = 1; for (let i = -H; i < W + H; i += 60) { X.beginPath(); X.moveTo(i, 0); X.lineTo(i + H * 0.577, H); X.stroke(); X.beginPath(); X.moveTo(i, 0); X.lineTo(i - H * 0.577, H); X.stroke(); } X.restore(); },
    say: 'لوح فاتح بشبكة إيزومترية وخطوط حبر رفيعة، وخطوات مرقمة تركوازية.',
    kinds: { diagram: ['beamConnect', 'craneUp'], list: ['checklist'], stat: ['strokeFill', 'ringStat'], text: ['qalamWrite', 'highlight'], cover: ['tilt3D'] },
    templates: ['diagram'] });

  def('beat', { name: 'على الإيقاع', from: 'beat-montage.md', feel: 'punch', theme: 'dark',
    P: { bg: '#111111', ink: '#FFFFFF', acc: '#E07A2E', hi: '#F2A65A', mut: '#888888' },
    surface: (X) => fill(X, '#111111'),
    say: 'صور وضربات: زوم الضربة والرجة على لحظة واحدة في الشريحة، وكلمات قصيرة تسقط.',
    kinds: { cover: ['wordDrop', 'snapZoom'], photo: ['snapZoom', 'shake'], stat: ['ramp', 'snapZoom'], text: ['wordDrop', 'rubberPop'], compare: ['glitch', 'whip'], cta: ['ctaPulse'] },
    templates: ['comic', 'cinematic'] });

  def('podcast', { name: 'البودكاست', from: 'podcast-wide.md', feel: 'calm', theme: 'dark',
    P: { bg: '#121417', ink: '#F5F5F5', acc: '#E07A2E', hi: '#F2A65A', mut: '#8C9097' },
    surface: (X) => { fill(X, '#121417'); X.fillStyle = 'rgba(255,255,255,.04)'; X.fillRect(60, 60, W - 120, H - 120); },
    say: 'جلسة حوار: اقتباسات المتحدث في بطاقات، وكروب أقرب على الوجه للضربة.',
    kinds: { quote: ['postCard', 'caption'], photo: ['punchCut', 'bodyFollow'], text: ['caption'], cover: ['speechBubble'] },
    templates: ['cinematic', 'comic'] });

  def('board', { name: 'لوحة التحقيق', from: 'board-style.md', feel: 'editorial', theme: 'light',
    P: { bg: '#B88A5A', ink: '#1A1A1A', acc: '#C62828', hi: '#F2A65A', mut: '#5B4632' },
    surface: (X, t) => cork(X, t),
    say: 'لوحة فلين وبولارويد ودبابيس حمراء وخيط أحمر وختم. لـ«من هو؟» و«ماذا وجدت؟».',
    kinds: { cover: ['headlineWall', 'paperCut'], photo: ['paperCut', 'stickerFreeze'], text: ['redact'], diagram: ['beamConnect'], quote: ['postCard'] },
    templates: ['comic', 'handwriting'] });

  def('compare', { name: 'القائمتان المتقابلتان', from: 'compare-style.md', feel: 'editorial', theme: 'light',
    P: { bg: '#F8F7F4', ink: '#1A1F2B', acc: '#1B5E5C', clay: '#A63333', hi: '#D4A574', mut: '#8A8F99' },
    surface: (X) => { fill(X, '#F8F7F4'); X.fillStyle = 'rgba(166,51,51,.06)'; X.fillRect(W / 2, 0, W / 2, H); X.fillStyle = 'rgba(27,94,92,.06)'; X.fillRect(0, 0, W / 2, H); X.fillStyle = 'rgba(26,31,43,.15)'; X.fillRect(W / 2 - 1, 80, 2, H - 160); },
    say: 'عمودان: يمين أحمر هادئ لما يفعله بيده، ويسار تركوازي لما يفعله النظام.',
    kinds: { compare: ['versus', 'compare'], list: ['checklist'], text: ['morphWord'], cta: ['ctaPulse'], stat: ['barChart'] },
    templates: ['authority', 'handwriting'] });

  def('wheel', { name: 'العجلة', from: 'wheel-style.md', feel: 'editorial', theme: 'light',
    P: { bg: '#F5F4EF', ink: '#14213D', acc: '#E07A2E', hi: '#F2A65A', mut: '#9AA0AA' },
    surface: (X) => { fill(X, '#F5F4EF'); dots(X, 'rgba(20,33,61,.12)', 36, 2); },
    say: 'خلفية منقطة وإطار من 3 إلى 8 أجزاء حول مركز، والأسماء مخفية حتى دورها.',
    kinds: { diagram: ['beamConnect'], list: ['checklist', 'redact'], text: ['redact'], stat: ['ringStat'], cover: ['scrollReveal'] },
    templates: ['diagram'] });

  def('cutaway', { name: 'المقطع الجانبي', from: 'cutaway-style.md', feel: 'onetake', theme: 'light',
    P: { bg: '#EDE7DC', ink: '#2B2118', acc: '#E07A2E', clay: '#C62828', hi: '#F2A65A', mut: '#8C7F6E' },
    surface: (X) => { fill(X, '#EDE7DC'); X.fillStyle = '#C9B9A0'; X.fillRect(0, H * 0.62, W, H * 0.38); X.fillStyle = 'rgba(43,33,24,.12)'; for (let i = 0; i < 300; i++) X.fillRect(rnd(i) * W, H * 0.62 + rnd(i * 3) * H * 0.38, 4, 2); },
    say: 'رسمة مقطعية: مسار من مصدر إلى هدف فيه ثغرات يتسرب منها العملاء. لتشخيص التسرب.',
    kinds: { diagram: ['barChart', 'lineChartDraw'], stat: ['ringStat', 'counter'], list: ['checklist'], compare: ['clockWipe'], cover: ['pullOut'] },
    templates: ['diagram'] });

  def('map', { name: 'الخريطة', from: 'map-style.md', feel: 'calm', theme: 'light',
    P: { bg: '#F7F5EE', ink: '#14213D', acc: '#1F4FA8', hi: '#1F4FA8', mut: '#8A93A3' },
    surface: (X) => { fill(X, '#14213D'); X.save(); X.translate(W / 2, H / 2); X.rotate(-0.02); X.fillStyle = '#F7F5EE'; X.fillRect(-470, -600, 940, 1200); X.restore(); grid(X, 'rgba(31,79,168,.08)', 50); },
    say: 'ورقة مشبّكة على مكتب كحلي، وقلم أزرق يرسم الفكرة ويكتب بخط اليد.',
    kinds: { diagram: ['wordPath', 'dotMap'], text: ['qalamWrite', 'highlight'], photo: ['doodleBoil'], list: ['checklist'], cover: ['qalamWrite'] },
    templates: ['handwriting', 'diagram'] });

  def('tour', { name: 'جولة المنصة', from: 'tour-style.md', feel: 'editorial', theme: 'light',
    P: { bg: '#F8F7F4', ink: '#0D162A', acc: '#E07A2E', hi: '#F2A65A', mut: '#6B7690' },
    surface: (X) => { fill(X, '#F8F7F4'); grid(X, 'rgba(13,22,42,.05)', 60); },
    say: 'لقطات شاشة حقيقية فقط: مؤشر ينقر، والصفحة داخل جوال، وزوم على الميزة.',
    kinds: { shot: ['pointerCursor', 'phoneMockup', 'pushIn'], cta: ['dynamicIsland', 'shine'], cover: ['searchBar'], list: ['notifs'] },
    templates: ['authority'] });

  def('ad2', { name: 'وجه وشاشات موشن', from: 'ad2-style.md', feel: 'punch', theme: 'dark',
    P: { bg: '#0D162A', ink: '#F8F7F4', acc: '#E07A2E', hi: '#F2A65A', mut: '#9AA6BD' },
    surface: (X) => fill(X, '#0D162A'),
    say: 'الصورة في الغلاف والخاتمة، وبينهما بطاقات وأرقام وخطوات. الإعلان البيعي.',
    kinds: { cover: ['glassType', 'coverStory'], stat: ['counter', 'ringStat'], list: ['notifs', 'checklist'], shot: ['pointerCursor'], compare: ['versus'], quote: ['postCard'], cta: ['ctaPulse', 'priceTag'], photo: ['orbit', 'rimOutline'] },
    templates: ['cinematic', 'authority'] });

  /* القوالب الخمسة المعتمدة (reference/carousel-templates.md) ← ستايلات الحركة التي تناسبها، والحركات الخاصة بكل قالب */
  CM.TEMPLATES = {
    comic:       { name: 'Comic / Meme', styles: ['split', 'beat', 'board', 'podcast'], moves: ['speechBubble', 'stickerFreeze', 'rubberPop', 'doodleBoil', 'wordDrop', 'shake'] },
    cinematic:   { name: 'Cinematic Poster', styles: ['story', 'founder', 'ad2'], moves: ['kenBurns', 'blurIn', 'coverStory', 'lightRays', 'scrollReveal', 'ayahCalm', 'lightLeak'] },
    authority:   { name: 'Clean Authority', styles: ['studio', 'plug', 'tour', 'compare', 'motionFilm'], moves: ['terminalType', 'typewriter', 'counter', 'ringStat', 'barChart', 'highlight', 'checklist', 'postCard'] },
    diagram:     { name: 'Diagram / System Map', styles: ['machine', 'wheel', 'cutaway', 'oneTake', 'map'], moves: ['beamConnect', 'wordPath', 'craneUp', 'tilt3D', 'lineChartDraw', 'dotMap'] },
    handwriting: { name: 'Handwriting Casual Notes', styles: ['map', 'compare', 'board'], moves: ['qalamWrite', 'highlight', 'doodleBoil', 'redact', 'morphWord'] },
  };

  /* ستايل لكاروسيل: يختار حركة الشريحة من نوعها (i = ترتيب الشريحة، لتنويع البدائل) */
  CM.pick = function (styleKey, kind, i = 0) { const st = S[styleKey]; if (!st) return null; const list = st.kinds[kind] || st.kinds.text || st.kinds.cover; return list ? list[i % list.length] : null; };

  /* عرض ستايل في المختبر: الأرضية ثم حركة نوع الشريحة */
  Object.values(S).forEach(st => {
    st.render = (X, kind, t, env) => {
      const mid = CM.pick(st.key, kind, 0), m = CM.move(mid); const fx = env.fxFor(st, m);
      X.setTransform(1, 0, 0, 1, 0, 0); st.surface(X, t, fx);
      if (m) { G.CUR = m; fx.X = X; CM.begin(X); try { m.demo(fx, t); } catch (e) { (G.ERR = G.ERR || []).push(st.key + '/' + kind + ' ' + mid + ': ' + e.message); } CM.end(X); }
      if (env.tag) env.tag(X, st.name + ' · ' + kind + ' · ' + (m ? m.name : '—'));
    };
  });
  CM.STYLES = S;
})();
