/* رسم مختبر حركة الكاروسيل خارج المتصفح.
   node render.js sheet <out> [ids|from-to]     ← لكل حركة صورة بثلاث لقطات (البداية، المنتصف، 85%) + ERR
   node render.js mp4 <out> <id>                ← فيديو الحركة 1080×1350 (يحتاج ffmpeg)
   node render.js style <out> <styleKey>         ← لقطات ستايل على كل أنواع الشرائح
   يحتاج Google Chrome وpuppeteer-core (من سكيل المونتاج إن لم يكن مثبتاً). */
const fs = require('fs'), path = require('path'), http = require('http'), cp = require('child_process');
let puppeteer; try { puppeteer = require('puppeteer-core'); } catch (e) {
  const g = cp.execSync('ls -d ' + process.env.HOME + '/.claude/plugins/cache/*/trainers-reels-montage/*/skills/trainers-reels-montage/scripts/node_modules/puppeteer-core | tail -1').toString().trim(); puppeteer = require(g); }
const ROOT = path.dirname(__dirname), [mode, out, arg] = process.argv.slice(2);
if (!mode || !out) { console.error('node render.js sheet|mp4|style <out> [arg]'); process.exit(1); }
fs.mkdirSync(out, { recursive: true });
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.jpg': 'image/jpeg', '.png': 'image/png', '.ttf': 'font/ttf', '.woff2': 'font/woff2', '.mjs': 'text/javascript' };
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const srv = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(p, (e, b) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); r.end(b); }); })
.listen(0, '127.0.0.1', async () => {
  const br = await puppeteer.launch({ executablePath: CHROME, headless: 'new' });
  const errs = [];
  try {
    const pg = await br.newPage(); await pg.setViewport({ width: 600, height: 720 });
    pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    let qs = '';
    if (mode === 'sheet' && arg) qs = /^\d+-\d+$/.test(arg) ? `?from=${arg.split('-')[0]}&to=${arg.split('-')[1]}` : `?ids=${arg}`;
    if (mode === 'mp4' || mode === 'raw') qs = `?ids=${arg}`;
    if (mode === 'style') qs = `?style=${arg}`;
    await pg.goto(`http://127.0.0.1:${srv.address().port}/lab/lab.html${qs}`, { waitUntil: 'networkidle0' });
    await pg.waitForFunction('window.READY', { timeout: 60000 });
    const grab = async () => Buffer.from((await pg.evaluate(() => document.getElementById('c').toDataURL('image/jpeg', 0.9))).split(',')[1], 'base64');
    if (mode === 'sheet') {
      const list = await pg.evaluate(() => LIST.map(m => ({ n: m.n, id: m.id, dur: m.dur || 6 })));
      for (const m of list) {
        const frames = [];
        for (const f of [0, 0.45, 0.85]) { await pg.evaluate(([id, t]) => drawMove(CM.move(id), t), [m.id, m.dur * f]); frames.push(await grab()); }
        const tmp = frames.map((b, i) => { const p = path.join(out, `_${m.id}_${i}.jpg`); fs.writeFileSync(p, b); return p; });
        cp.execSync(`ffmpeg -loglevel error -y ${tmp.map(p => `-i "${p}"`).join(' ')} -filter_complex "[0][1][2]hstack=3,scale=1080:-1" "${path.join(out, String(m.n).padStart(3, '0') + '-' + m.id + '.jpg')}"`);
        tmp.forEach(p => fs.unlinkSync(p));
      }
      console.log('sheets', list.length);
    } else if (mode === 'mp4') {
      const m = await pg.evaluate(id => { const x = CM.move(id); return { id: x.id, n: x.n, dur: x.dur || 6 }; }, arg);
      const N = Math.round(m.dur * 30), f = path.join(out, String(m.n).padStart(3, '0') + '-' + m.id + '.mp4');
      const ff = cp.spawn('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'image2pipe', '-framerate', '30', '-i', '-', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', f]);
      for (let i = 0; i < N; i++) { await pg.evaluate(([id, t]) => drawMove(CM.move(id), t), [m.id, i / 30]); ff.stdin.write(await grab()); }
      ff.stdin.end(); await new Promise(r => ff.on('close', r)); console.log('✓', f);
    } else if (mode === 'raw') {   // node render.js raw <out> <id> [t1,t2,…] ← شريط لقطات للحركة الخام بلا حلقة
      const [id, ts] = [arg, (process.argv[5] || '0.5,1,1.5,2,3,4,5,6').split(',').map(Number)], frames = [];
      for (const t of ts) { await pg.evaluate(([id, t]) => drawRaw(CM.move(id), t), [id, t]); frames.push(await grab()); }
      const tmp = frames.map((b, i) => { const p = path.join(out, `_r${i}.jpg`); fs.writeFileSync(p, b); return p; });
      cp.execSync(`ffmpeg -loglevel error -y ${tmp.map(p => `-i "${p}"`).join(' ')} -filter_complex "hstack=${tmp.length},scale=${tmp.length * 270}:-1" "${path.join(out, 'raw-' + id + '.jpg')}"`);
      tmp.forEach(p => fs.unlinkSync(p)); console.log('raw', id, ts.join(' '));
    } else if (mode === 'style') {
      const kinds = await pg.evaluate(k => Object.keys(CM.STYLES[k].kinds || {}), arg);
      for (const kind of kinds) { const frames = [];
        for (const t of [0, 1.6, 4.5]) { await pg.evaluate(([k, kd, t]) => drawStyle(k, kd, t), [arg, kind, t]); frames.push(await grab()); }
        const tmp = frames.map((b, i) => { const p = path.join(out, `_${kind}_${i}.jpg`); fs.writeFileSync(p, b); return p; });
        cp.execSync(`ffmpeg -loglevel error -y ${tmp.map(p => `-i "${p}"`).join(' ')} -filter_complex "[0][1][2]hstack=3,scale=1080:-1" "${path.join(out, arg + '-' + kind + '.jpg')}"`);
        tmp.forEach(p => fs.unlinkSync(p)); }
      console.log('style', arg, kinds.join(' '));
    }
    const e2 = await pg.evaluate(() => window.ERR || []);
    console.log('ERR', JSON.stringify([...new Set(errs.concat(e2))].slice(0, 40)));
  } finally { await br.close(); srv.close(); }
});
