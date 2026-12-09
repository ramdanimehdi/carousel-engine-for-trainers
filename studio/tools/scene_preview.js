/* معاينة مشهد متحرك قبل وضعه في الكاروسيل (9 ديسمبر 2026)
   الاستعمال من مجلد studio:
     node tools/scene_preview.js <اسم المشهد> ['{"خيار":"قيمة"}'] [ملف.jpg]
     node tools/scene_preview.js --list
   يرسم المشهد في 8 لحظات بألوان brand.js، ويفحص الحلقة: الإطار الأول يجب أن يساوي الأخير (الصورة الثابتة).
   يحتاج Google Chrome وpuppeteer-core (npm i puppeteer-core، أو من سكيل المونتاج إن كان مثبتاً). */
const fs = require('fs'), path = require('path'), http = require('http');
let puppeteer;
try { puppeteer = require('puppeteer-core'); } catch (e) {
  try {
    const g = require('child_process').execSync('ls -d ' + process.env.HOME + '/.claude/plugins/cache/*/trainers-reels-montage/*/skills/trainers-reels-montage/scripts/node_modules/puppeteer-core 2>/dev/null | tail -1').toString().trim();
    puppeteer = require(g);
  } catch (e2) { console.error('❌ يحتاج puppeteer-core: npm i puppeteer-core'); process.exit(1); }
}
const STUDIO = path.dirname(__dirname), [name, optArg, outArg] = process.argv.slice(2);
if (!name) { console.error('node tools/scene_preview.js <اسم> [خيارات JSON] [ملف.jpg]   ·   --list'); process.exit(1); }
let opts = {}; try { opts = optArg ? JSON.parse(optArg) : {}; } catch (e) { console.error('❌ الخيارات ليست JSON صالحاً'); process.exit(1); }
const out = path.resolve(outArg || path.join(require('os').tmpdir(), 'scene-' + name + '.jpg'));
const rd = f => { try { return fs.readFileSync(path.join(STUDIO, f), 'utf8'); } catch (e) { return ''; } };
const html = `<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;700;800;900&family=Tajawal:wght@400;700;800&display=swap" rel="stylesheet"></head><body>
<script>${rd('brand.js')}</script><script>${rd('motion/carousel-scenes.js')}</script><script>${rd('motion/my-scenes.js')}</script></body></html>`;
const srv = http.createServer((q, r) => { r.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }); r.end(html); }).listen(0, '127.0.0.1', async () => {
  const br = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new' });
  try {
    const pg = await br.newPage(); const errs = []; pg.on('pageerror', e => errs.push(e.message));
    await pg.goto('http://127.0.0.1:' + srv.address().port + '/', { waitUntil: 'networkidle0', timeout: 60000 });
    await pg.evaluate(() => document.fonts.ready);
    if (name === '--list') { console.log((await pg.evaluate(() => Object.keys(window.SC ? SC.scenes : {}))).join('\n')); return; }
    const res = await pg.evaluate((name, o) => {
      if (!window.SC) return { err: 'carousel-scenes.js لم يُحمَّل' };
      if (!SC.scenes[name]) return { err: 'لا مشهد باسم ' + name + '. المتاح: ' + Object.keys(SC.scenes).join('، ') };
      const B = (window.BRAND && BRAND.colors) || {}, c = { ink: B.ink || '#1C1C1C', acc: B.orange || '#D97A1F', bg: B.bgLight || '#F5F2EF', mut: '#9A948A', paper: '#E9E4DA' };
      const [W, H] = SC.size(name, o), T = SC.T, ts = [0, 0.4, 0.9, 1.4, 2.0, 2.6, 3.4, T];
      const one = t => { const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const X = cv.getContext('2d'); X.fillStyle = c.bg; X.fillRect(0, 0, W, H); SC.draw(name, X, t, JSON.parse(JSON.stringify(o)), c); return cv; };
      const a = one(0).getContext('2d').getImageData(0, 0, W, H).data, b = one(T).getContext('2d').getImageData(0, 0, W, H).data;
      let diff = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 30) diff++;
      /* حركة: كم يتغير الإطار في كل لحظة عن الأخير، فنعرف متى تبدأ الحركة ومتى تثبت */
      const still = one(T).getContext('2d').getImageData(0, 0, W, H).data, act = [];
      for (let t = 0; t <= T + 0.01; t += 0.2) { const d = one(t).getContext('2d').getImageData(0, 0, W, H).data; let n = 0; for (let i = 0; i < d.length; i += 16) if (Math.abs(d[i] - still[i]) + Math.abs(d[i + 1] - still[i + 1]) + Math.abs(d[i + 2] - still[i + 2]) > 30) n++; act.push(n); }
      const s = Math.min(1, 420 / W), cw = Math.round(W * s), ch = Math.round(H * s), sheet = document.createElement('canvas');
      sheet.width = 4 * cw + 50; sheet.height = 2 * (ch + 40) + 10; const Y = sheet.getContext('2d'); Y.fillStyle = '#FFFFFF'; Y.fillRect(0, 0, sheet.width, sheet.height);
      ts.forEach((t, i) => { const x = 10 + (i % 4) * (cw + 10), y = 10 + Math.floor(i / 4) * (ch + 40); Y.drawImage(one(t), x, y, cw, ch); Y.strokeStyle = '#DDDDDD'; Y.strokeRect(x, y, cw, ch); Y.fillStyle = '#333'; Y.font = '18px sans-serif'; Y.fillText((i === ts.length - 1 ? 'آخر إطار = الصورة الثابتة · ' : '') + 't=' + t.toFixed(1), x + 4, y + ch + 24); });
      return { img: sheet.toDataURL('image/jpeg', 0.85), diff, px: W * H, act, W, H };
    }, name, opts);
    if (res.err) { console.error('❌ ' + res.err); process.exitCode = 1; return; }
    fs.writeFileSync(out, Buffer.from(res.img.split(',')[1], 'base64'));
    const loopOk = res.diff / res.px < 0.002, mx = Math.max(1, ...res.act), moving = res.act.map((n, i) => n / mx > 0.02 ? i * 0.2 : null).filter(x => x != null);
    console.log('🖼️ ' + out + '  (' + res.W + '×' + res.H + ')');
    console.log(loopOk ? '✅ الحلقة: أول إطار = آخر إطار' : '❌ الحلقة: أول إطار يختلف عن الأخير في ' + (100 * res.diff / res.px).toFixed(1) + '% من البكسلات، فالفيديو يقفز عند الإعادة');
    console.log(moving.length ? '🎬 يتحرك من ' + moving[0].toFixed(1) + ' إلى ' + moving[moving.length - 1].toFixed(1) + ' ث، ثم ثبات ' + (6.6 - moving[moving.length - 1]).toFixed(1) + ' ث' : '⚠️ لا حركة ظاهرة');
    if (moving.length && 6.6 - moving[moving.length - 1] < 2.5) console.log('⚠️ الثبات أقل من 2.5 ث: القارئ لا يجد وقتاً للقراءة');
    if (errs.length) console.log('⚠️ أخطاء في الصفحة: ' + errs.join(' | '));
  } finally { await br.close(); srv.close(); }
});
