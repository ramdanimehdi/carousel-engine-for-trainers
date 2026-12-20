/* يجد مسار Google Chrome (أو Chromium أو Edge) لأدوات المعاينة.
   الترتيب: المتغير CHROME أولاً، ثم الأماكن المعتادة على ماك ولينكس وويندوز، ثم الأوامر في PATH.
   الاستعمال: const findChrome = require('./find_chrome'); findChrome() يعيد المسار، وfindChrome.puppeteer() يعيد puppeteer-core.
   كلاهما يطبع رسالة واضحة ويخرج إن لم يجد ما يحتاجه. */
const fs = require('fs'), path = require('path'), os = require('os');

function candidates() {
  const H = os.homedir(), E = process.env, out = [];
  if (process.platform === 'darwin') {
    ['Google Chrome.app/Contents/MacOS/Google Chrome', 'Chromium.app/Contents/MacOS/Chromium',
     'Google Chrome Canary.app/Contents/MacOS/Google Chrome Canary', 'Microsoft Edge.app/Contents/MacOS/Microsoft Edge']
      .forEach(a => { out.push(path.join('/Applications', a), path.join(H, 'Applications', a)); });
  } else if (process.platform === 'win32') {
    [E.PROGRAMFILES, E['PROGRAMFILES(X86)'], E.LOCALAPPDATA].filter(Boolean).forEach(b => {
      out.push(path.join(b, 'Google', 'Chrome', 'Application', 'chrome.exe'),
               path.join(b, 'Chromium', 'Application', 'chrome.exe'),
               path.join(b, 'Microsoft', 'Edge', 'Application', 'msedge.exe'));
    });
  } else {
    ['/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser',
     '/snap/bin/chromium', '/usr/local/bin/chromium', '/opt/google/chrome/chrome', '/usr/bin/microsoft-edge']
      .forEach(p => out.push(p));
  }
  /* أي أمر بهذه الأسماء في PATH */
  const names = process.platform === 'win32' ? ['chrome.exe', 'msedge.exe']
    : ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser'];
  (E.PATH || '').split(path.delimiter).filter(Boolean).forEach(d => names.forEach(n => out.push(path.join(d, n))));
  return out;
}

function findChrome(opts) {
  const env = process.env.CHROME;
  if (env) {
    if (fs.existsSync(env)) return env;
    console.error('❌ المتغير CHROME يشير إلى مسار غير موجود: ' + env);
    if (!(opts && opts.soft)) process.exit(1);
    return null;
  }
  for (const p of candidates()) { try { if (fs.statSync(p).isFile()) return p; } catch (e) { } }
  if (opts && opts.soft) return null;
  console.error('❌ لم أجد Google Chrome أو Chromium على هذا الجهاز.\n' +
    '   ثبّت Google Chrome، أو ضع مساره في المتغير CHROME، مثال:\n' +
    '   CHROME="/path/to/chrome" node tools/scene_preview.js road');
  process.exit(1);
}

/* puppeteer-core: من studio/node_modules (npm install في مجلد studio)، وإلا من نسخة مثبتة مع إضافة مونتاج ريلز المدربين إن وُجدت */
findChrome.puppeteer = function () {
  try { return require('puppeteer-core'); } catch (e) { }
  try {
    const base = path.join(os.homedir(), '.claude', 'plugins', 'cache');
    const hits = [];
    (fs.readdirSync(base) || []).forEach(m => {
      const d = path.join(base, m, 'trainers-reels-montage'); if (!fs.existsSync(d)) return;
      fs.readdirSync(d).forEach(v => { const p = path.join(d, v, 'skills', 'trainers-reels-montage', 'scripts', 'node_modules', 'puppeteer-core'); if (fs.existsSync(p)) hits.push(p); });
    });
    if (hits.length) return require(hits.sort().pop());
  } catch (e) { }
  console.error('❌ يحتاج puppeteer-core. من مجلد studio: npm install   (أو: npm i puppeteer-core)');
  process.exit(1);
};

module.exports = findChrome;
if (require.main === module) { const p = findChrome(); console.log(p); }
