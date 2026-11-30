// فحص المحرر ومحتوى day.js قبل النشر.  من مجلد studio:
//   npm i jsdom   (مرة واحدة)   ثم   node tools/check.js
const fs=require('fs'),path=require('path');
const JS=require('jsdom');const {JSDOM,VirtualConsole}=JS;
const DIR=path.resolve(__dirname,'..');
const rd=f=>{try{return fs.readFileSync(path.join(DIR,f),'utf8')}catch(e){return ''}};
let html=rd('cfs-studio.html');
const inl=n=>'<script>'+rd(n)+'</script>';
html=html.replace(/<script src="brand.js"[^>]*><\/script>/,inl('brand.js')).replace(/<script src="day.js"[^>]*><\/script>/,inl('day.js'))
  .replace(/<script src="[^"]*"[^>]*><\/script>/g,'').replace(/<link[^>]*>/g,'')
  .replace(/data:image\/jpeg;base64,[A-Za-z0-9+\/=]+/g,'data:image/gif;base64,R0lGODlhAQABAAAAACw=');
const vc=new VirtualConsole(),errs=[];vc.on('jsdomError',e=>{if(!/getContext|navigation/.test(e.message))errs.push(e.message)});
const w=new JSDOM(html,{runScripts:'dangerously',virtualConsole:vc,url:'https://x.test/',pretendToBeVisual:true}).window;
const MAXIMG=10;
setTimeout(()=>{
 console.log('أخطاء التشغيل:',errs.length?errs:'لا يوجد');
 const DAY=w.eval('DAY'),BR=w.eval('BR')||{};
 const items=(DAY.carousels||[]).concat(DAY.posts||[]);
 w.eval("tabFilter='all';buildLib();");
 const ids=w.eval('LIB.map(c=>c.id)');let bad=0;
 if(!BR.configured)console.log('تنبيه: brand.js غير مُعدّ بعد (configured=false). شغّل سكيل الإعداد.');
 ids.forEach((id,i)=>{errs.length=0;let th='';try{w.eval('select('+i+')')}catch(e){th=e.message}
  const r=w.eval("(function(){var s=[].slice.call(document.querySelectorAll('#stageInner .slide'));return {n:s.length,empty:s.filter(function(x){return !x.querySelector('.tbox')}).length}})()");
  const d=items.find(x=>x.id===id)||{},isPost=!d.slides,why=[];
  const exp=isPost?1:d.slides.length,nCta=isPost?0:d.slides.filter(s=>s.kind==='cta').length;
  if(th)why.push('select: '+th);if(errs.length)why.push(errs[0]);
  if(r.n!==exp)why.push('شرائح معروضة '+r.n+' ≠ في البيانات '+exp);
  if(r.empty)why.push(r.empty+' شريحة فارغة');
  if(r.n>MAXIMG)why.push('عدد الصور '+r.n+' > '+MAXIMG+' (حد النشر)');
  if(!isPost&&nCta!==1)why.push('شرائح cta = '+nCta+' (المطلوب 1)');
  if(!isPost&&exp-nCta>8)why.push('شرائح المحتوى '+(exp-nCta)+' > 8');
  if(!d.action)why.push('حقل action مفقود');
  if(!d.alt)why.push('حقل alt مفقود');
  if(!isPost){const kw=d.slides.find(s=>s.kind==='cta')?.keyword||'';if(kw&&!d.dm)why.push('كلمة تعليق بلا رسالة dm');}
  const sk=BR.seoKeywords||[];if(BR.configured&&sk.length&&!sk.some(k=>(d.caption||'').split('\n')[0].includes(k)||(d.alt||'').includes(k)))why.push('لا alt ولا أول سطر فيهما عبارة بحث من seoKeywords');
  if(why.length){bad++;console.log('BAD',id,'—',why.join(' ؛ '))}else console.log('ok ',id,'شرائح:',r.n)});
 console.log('فُحص',ids.length,'| أخطاء',bad);process.exit(bad?1:0);
},700);
