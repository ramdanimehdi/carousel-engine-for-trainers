// مساعد steal_style.py: يقرأ مفردات الاستوديو، ويختبر أن الستايل المنسوخ يُرسم بلا أخطاء.
//   node tools/style_check.js vocab                       → JSON بالمفردات المتاحة (قوالب، رؤوس، خطوط، أنواع شرائح، حركة)
//   node tools/style_check.js test <user-styles.js> <id>  → يرسم كاروسيلات اليوم بالستايل <id> ويطبع ok أو الأخطاء
const fs = require('fs'), path = require('path');
const { JSDOM, VirtualConsole } = require('jsdom');
const DIR = path.resolve(__dirname, '..');
const rd = f => { try { return fs.readFileSync(path.isAbsolute(f) ? f : path.join(DIR, f), 'utf8'); } catch (e) { return ''; } };
const [mode, usPath, sid] = process.argv.slice(2);
let html = rd('cfs-studio.html');
const fonts = [...(html.match(/fonts\.googleapis\.com\/css2\?([^"]+)"/) || ['', ''])[1].matchAll(/family=([^:&]+)/g)].map(m => m[1].replace(/\+/g, ' '));
const inl = s => '<script>' + s + '</script>';
html = html.replace(/<script src="brand.js"[^>]*><\/script>/, () => inl(rd('brand.js'))).replace(/<script src="day.js"[^>]*><\/script>/, () => inl(rd('day.js') + (mode === 'test' ? `;(function(){var us=(function(){${rd(usPath)};return USER_STYLES;})(),st=us[${JSON.stringify(sid || '')}]||{},hand=st.base==='hand';
    (DAY.carousels||[]).forEach(function(c){var ch=c.skin==='hand'||(c.slides||[]).some(function(x){return x.kind==='note'});if(ch===hand){c.skin=${JSON.stringify(sid || '')};c.look='ed';delete c.mstyle;c._styleTest=1;}});})();` : '')))
  .replace(/<script src="templates.js"[^>]*><\/script>/, () => inl(rd('templates.js')))
  .replace(/<script src="motion\/studio-motion.js"[^>]*><\/script>/, () => inl(rd('motion/studio-motion.js')))
  .replace(/<script src="user-styles.js"[^>]*><\/script>/, () => inl(usPath ? rd(usPath) : rd('user-styles.js')))
  .replace(/<script src="style-copy.js"[^>]*><\/script>/, () => inl(rd('style-copy.js')))
  .replace(/<script src="[^"]*"[^>]*><\/script>/g, '').replace(/<link[^>]*>/g, '')
  .replace(/data:image\/jpeg;base64,[A-Za-z0-9+\/=]+/g, 'data:image/gif;base64,R0lGODlhAQABAAAAACw=');
const vc = new VirtualConsole(), errs = []; vc.on('jsdomError', e => { if (!/getContext|navigation/.test(e.message)) errs.push(e.message); });
const w = new JSDOM(html, { runScripts: 'dangerously', virtualConsole: vc, url: 'https://x.test/', pretendToBeVisual: true }).window;
setTimeout(() => {
  if (mode === 'vocab') {
    const R = w.eval('window.SM?SM.RECIPES:{}'), fld = {};
    Object.values(R).forEach(r => Object.entries(r).forEach(([k, v]) => { if (k === 'name' || k === 'col') return; (fld[k] = fld[k] || new Set()).add(v === null ? null : v); }));
    console.log(JSON.stringify({
      bases: w.eval('TPL_SKINS'), heads: ['auth', 'cine', 'map', 'hand', 'chip', 'num', 'mast'], fonts,
      kinds: w.eval('Object.keys(ED_KINDS)').concat(['note', 'cta']), tones: ['dark', 'cream', 'alt'], marks: ['pill', 'text'],
      motions: Object.keys(R), motionFields: Object.fromEntries(Object.entries(fld).map(([k, s]) => [k, [...s]])),
      covers: ['ehero', 'ecover', 'estairs', 'ephoto', 'ncover'], errors: errs
    }));
    return;
  }
  if (mode === 'test') {
    if (errs.length) { console.log('ERR تحميل: ' + errs[0]); return; }
    const ok = w.eval(`!!ED_SKINS[${JSON.stringify(sid)}]`); if (!ok) { console.log('ERR الستايل ' + sid + ' لم يُسجَّل في ED_SKINS'); return; }
    const out = w.eval(`(function(){var res=[];try{localStorage.clear();}catch(e){}tabFilter='all';buildLib();LIB.forEach(function(c,i){var o=c._src||c;if(!o._styleTest)return;var e='';try{select(i);}catch(x){e=x.message;}
      var n=document.querySelectorAll('#stageInner .slide').length;res.push({id:o.id,n:n,err:e,sm:window.SM?SM.styleFor(o):''});});return res;})()`);
    const bad = out.filter(o => o.err || !o.n);
    if (!out.length) { console.log('ERR لا كاروسيل في day.js يناسب قالب الستايل للاختبار'); return; }
    if (errs.length || bad.length) { console.log('ERR ' + (errs[0] || JSON.stringify(bad[0]))); return; }
    console.log('ok ' + out.map(o => o.id + ':' + o.n + ' شرائح، حركة ' + o.sm).join(' · '));
  }
}, 600);
