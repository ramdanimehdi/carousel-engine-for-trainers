/* معاينة الحركة خارج المتصفح: يصدّر فيديو كل شريحة متحركة في كاروسيل كما سيصدّرها الاستوديو عند النشر.
   الاستعمال من مجلد studio:  node tools/motion_preview.js <معرّف الكاروسيل> <مجلد الخرج> [day.js]
   يحتاج Google Chrome وpuppeteer-core (من سكيل المونتاج إن لم يكن مثبتاً هنا). */
const fs = require('fs'), path = require('path'), http = require('http');
let puppeteer;
try { puppeteer = require('puppeteer-core'); } catch (e) {
  const g = require('child_process').execSync('ls -d ' + process.env.HOME + '/.claude/plugins/cache/*/trainers-reels-montage/*/skills/trainers-reels-montage/scripts/node_modules/puppeteer-core | tail -1').toString().trim();
  puppeteer = require(g);
}
const STUDIO = path.dirname(__dirname), [id, outDir, dayArg] = process.argv.slice(2);
if (!id || !outDir) { console.error('node tools/motion_preview.js <id> <out> [day.js]'); process.exit(1); }
fs.mkdirSync(outDir, { recursive: true });
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.jpg': 'image/jpeg' };
const srv = http.createServer((q, r) => {
  let p = decodeURIComponent(q.url.split('?')[0]); if (p === '/') p = '/cfs-studio.html';
  const f = (p === '/day.js' && dayArg) ? path.resolve(dayArg) : path.join(STUDIO, p);
  fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); r.end(b); });
}).listen(0, '127.0.0.1', async () => {
  const port = srv.address().port;
  const br = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--window-size=1500,1500'] });
  try {
    const pg = await br.newPage(); await pg.setViewport({ width: 1500, height: 1500 });
    pg.on('console', m => { if (m.type() === 'error') console.log('console:', m.text()); });
    await pg.goto(`http://127.0.0.1:${port}/cfs-studio.html`, { waitUntil: 'networkidle0', timeout: 120000 });
    await new Promise(r => setTimeout(r, 1500));
    const n = await pg.evaluate((id) => { try { localStorage.clear(); } catch (e) { } document.body.classList.remove('edit'); tabFilter = 'all'; buildLib(); const k = LIB.findIndex(c => c.id === id); if (k < 0) return -1; select(k); return slides().length; }, id);
    if (n < 0) throw new Error('لم أجد ' + id);
    for (let i = 0; i < n; i++) {
      const res = await pg.evaluate(async (i) => {
        go(i); await new Promise(r => setTimeout(r, 300)); const node = slides()[i]; if (!node.dataset.anim) return null;
        const P = await motionPlan(node); const info = { T: P.T, mode: P.mode, layers: P.layers.map(L => L.fx + '@' + (L.at || 0).toFixed(1)) };
        const bl = await slideVideo(node); const buf = new Uint8Array(await bl.arrayBuffer()); let s = ''; for (let j = 0; j < buf.length; j += 0x8000) s += String.fromCharCode.apply(null, buf.subarray(j, j + 0x8000));
        return { b64: btoa(s), info };
      }, i);
      if (!res) continue;
      const f = path.join(outDir, `${id}-${String(i + 1).padStart(2, '0')}.mp4`); fs.writeFileSync(f, Buffer.from(res.b64, 'base64'));
      console.log('✓', path.basename(f), res.info.T + 'ث', res.info.mode, res.info.layers.join(' '));
    }
  } finally { await br.close(); srv.close(); }
});
