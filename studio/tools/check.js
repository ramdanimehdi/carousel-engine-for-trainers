// فحص المحرر ومحتوى day.js قبل النشر.  من مجلد studio:
//   npm i jsdom   (مرة واحدة)   ثم   node tools/check.js
const fs=require('fs'),path=require('path');
const JS=require('jsdom');const {JSDOM,VirtualConsole}=JS;
const DIR=path.resolve(__dirname,'..');
const rd=f=>{try{return fs.readFileSync(path.join(DIR,f),'utf8')}catch(e){return ''}};
let html=rd('cfs-studio.html');
const inl=n=>'<script>'+rd(n)+'</script>';
// يوم آخر للفحص (اختياري):  node tools/check.js path/to/day.js
const DAYF=process.argv[2]?path.resolve(process.argv[2]):null;
const inlDay=()=>'<script>'+(DAYF?fs.readFileSync(DAYF,'utf8'):rd('day.js'))+'</script>';
html=html.replace(/<script src="brand.js"[^>]*><\/script>/,inl('brand.js')).replace(/<script src="day.js"[^>]*><\/script>/,inlDay())
  .replace(/<script src="templates.js"[^>]*><\/script>/,()=>inl('templates.js'))
  .replace(/<script src="user-styles.js"[^>]*><\/script>/,()=>inl('user-styles.js')).replace(/<script src="style-copy.js"[^>]*><\/script>/,()=>inl('style-copy.js'))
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
  const exp=isPost?1:d.slides.length+1,/* شرائح البيانات مع شريحة الدعوة (ظاهرة افتراضياً منذ 2 ديسمبر 2026) + الشريحة التعريفية */nCta=isPost?0:d.slides.filter(s=>s.kind==='cta').length;
  if(th)why.push('select: '+th);if(errs.length)why.push(errs[0]);
  if(r.n>10)why.push('شرائح معروضة '+r.n+' > 10، حد النشر في GHL');
  if(r.n!==exp)why.push('شرائح معروضة '+r.n+' ≠ في البيانات '+exp);
  if(r.empty)why.push(r.empty+' شريحة فارغة');
  if(r.n>MAXIMG)why.push('عدد الصور '+r.n+' > '+MAXIMG+' (حد النشر)');
  if(!isPost&&nCta!==1)why.push('شرائح cta = '+nCta+' (المطلوب 1)');
  if(!isPost&&exp-nCta>8)why.push('شرائح المحتوى '+(exp-nCta)+' > 8');
  if(!isPost&&!d.action)why.push('حقل action مفقود');
  // منشور الصورة الواحدة (قرار مهدي 4 ديسمبر 2026): بلا دعوة لفعل ولا كلمة تعليق، ويُنشر على إنستغرام وفيسبوك ولينكدإن وإكس
  const pw=[];
  if(isPost){
   if(d.kw||d.dm||d.reply)why.push('منشور مفرد فيه kw أو dm أو reply: المنشور المفرد بلا كلمة تعليق');
   const CTA=/في التعليقات|الرابط|في البايو|(?:^|[\s«"(])(?:علّق|علق|اكتب|شارك|شاركه|احفظ|احفظه|تابع|تابعني|اضغط|راسلني)(?=[\s،.!:»"]|$)/;
   ['hook','sub','caption'].forEach(f=>{const m=String(d[f]||'').match(CTA);if(m)pw.push('دعوة لفعل في '+f+' («'+m[0]+'»): المنشور المفرد بلا CTA');});
   const cl=[...String(d.caption||'').trim()].length;
   if(cl>280)why.push('كابشن المنشور '+cl+' حرفاً > 280: يُنشر حرفياً على المنصات الأربع وإكس لا يقبل أكثر، والناس لا تقرأ الطويل');
   if(d.x&&[...d.x].length>280)why.push('نص إكس '+[...d.x].length+' حرفاً > 280');
   if(((d.caption||'').match(/#/g)||[]).length>3)pw.push('أكثر من 3 وسوم في كابشن المنشور');
  }
  if(!d.alt)why.push('حقل alt مفقود');
  if(!isPost){const kw=d.slides.find(s=>s.kind==='cta')?.keyword||'';if(kw&&!d.dm)why.push('كلمة تعليق بلا رسالة dm');}
  const sk=BR.seoKeywords||[];if(BR.configured&&sk.length&&!sk.some(k=>(d.caption||'').split('\n')[0].includes(k)||(d.alt||'').includes(k)))why.push('لا alt ولا أول سطر فيهما عبارة بحث من seoKeywords');
  // ===== فحوص إضافية (1 ديسمبر 2026، مستلهمة من مدير الجودة في majed-plugins) =====
  const warn=[...pw];
  if(!isPost){
   const S=d.slides,cta=S.find(s=>s.kind==='cta')||{},cov=S[0]||{};
   // 0) القوالب المعتمدة (8 ديسمبر 2026، reference/carousel-templates.md)
   if(d.look==='ed'&&['cream','sage','sand','news'].includes(d.skin||'cream'))warn.push('الجلد «'+(d.skin||'cream')+'» متقاعد منذ 8 ديسمبر 2026: استعمل authority أو cinematic أو diagram أو hand');
   const skB=w.eval('window.STYLE_COPY?STYLE_COPY.base('+JSON.stringify(d.skin||'')+'):'+JSON.stringify(d.skin||''));
   if(d.look==='ed'&&d.skin&&!['authority','cinematic','diagram','hand','cream','sage','sand','news'].includes(d.skin)&&skB===d.skin)why.push('الجلد «'+d.skin+'» غير موجود: لا قالب ولا ستايل منسوخ بهذا الاسم (python3 tools/steal_style.py --list)');
   // تسلسل الأفكار المنسوخ (9 ديسمبر 2026): "flow":"<id>" أو تسلسل الستايل نفسه
   const FL=w.eval('(function(){var u=window.USER_STYLES||{},k='+JSON.stringify(d.flow||d.skin||'')+';return u[k]&&u[k].flow||null})()');
   if(d.flow&&!FL)why.push('flow «'+d.flow+'» غير موجود أو بلا تسلسل (python3 tools/steal_style.py --list)');
   if(FL&&FL.beats){const nb=FL.beats.filter(b=>b.role!=='cta').length,ns=S.filter(s=>s.kind!=='cta').length;
    if(Math.abs(nb-ns)>1)warn.push('تسلسل «'+(d.flow||d.skin)+'» فيه '+nb+' شرائح قبل الدعوة، والكاروسيل '+ns+': راجع python3 tools/steal_style.py --flow '+(d.flow||d.skin));
    if(FL.cta==='comment-keyword'&&!d.kw)warn.push('تسلسل «'+(d.flow||d.skin)+'» يختم بكلمة تعليق، والكاروسيل بلا kw');}
   // الحركات المسجلة في الستايل (9 ديسمبر 2026): الشرائح المتحركة في المرجع تتحرك عندنا أيضاً
   const MS=w.eval('(function(){var u=window.USER_STYLES||{},k='+JSON.stringify(d.skin||'')+';return u[k]&&u[k].motionSlides||null})()');
   if(MS)MS.forEach(m=>{const s=S[m.slide-1];if(s&&!s.anim)warn.push('الشريحة '+m.slide+' متحركة في ستايل «'+d.skin+'» ('+(m.explains||m.kind||'')+'): ضع "anim": true (python3 tools/steal_style.py --flow '+d.skin+')');});
   if(skB==='hand')S.forEach((s,k)=>{if(s.kind==='cta')return;
    if(s.kind!=='note'){warn.push('الشريحة '+(k+1)+' في قالب خط اليد ليست note');return;}
    if(s.mode==='flow')warn.push('الشريحة '+(k+1)+': mode flow فيه أيقونات، وقالب خط اليد بلا أيقونات: استعمل sketch');
    const L=x=>[].concat(x||[]),st=L(s.steps).map(x=>typeof x==='string'?x:(x.label||x.t||''));
    const txt=[...L(s.lines),s.title,s.text,...L(s.sub),...L(s.kicker),s.value,...st,...L((s.left||{}).items),...L((s.right||{}).items),(s.left||{}).label,(s.right||{}).label,s.note].filter(Boolean).join(' ');
    const n=txt.split(/\s+/).filter(w=>/[\u0600-\u06FFA-Za-z0-9]/.test(w)).length;
    if(n>15)warn.push('الشريحة '+(k+1)+' فيها '+n+' كلمة: قالب خط اليد 5 إلى 15 كلمة');});
   // 1) كلمة التعليق تطابق الـ cta ومسجلة في السجل
   if((d.kw||'')!==(cta.keyword||''))why.push('kw «'+(d.kw||'')+'» ≠ keyword في cta «'+(cta.keyword||'')+'»');
   if(d.kw&&!/^demo-/.test(id)&&!rd('keywords-log.md').includes(d.kw))warn.push('كلمة «'+d.kw+'» غير مسجلة في keywords-log.md');
   // 1ب) الرد على التعليق رسالة نصية فقط: بلا روابط ولا ملفات، وتشرح البنود وتنتهي بسؤال
   if(d.kw){
    const dm=d.dm||cta.dm||'',inv=[cta.title,...(cta.lines||[])].join(' ');
    if(/https?:|www\.|\.(com|online|net|org|io|me|ly)\b|bit\.ly|wa\.me/i.test(dm))why.push('رسالة dm فيها رابط (الرد نص فقط)');
    const FILE=/رابط|ملف|PDF|بي دي اف|حمّل|حمل الدليل|تحميل|اضغط هنا|ورقة|دليل مجاني/i;
    if(FILE.test(dm))why.push('رسالة dm تذكر ملفاً أو رابطاً أو تحميلاً: الرد رسالة نصية تشرح البنود');
    if(FILE.test(inv))why.push('دعوة الـ cta تَعِد بملف أو رابط: اجعلها تَعِد بما في الرسالة النصية');
    const items=(dm.match(/^\s*\d+[)\.\-]/gm)||[]).length;
    if(items<3)warn.push('رسالة dm فيها '+items+' بنود مرقمة: اشرح 3 خطوات أو عناصر على الأقل');
    if(!/[؟?]\s*$/.test(dm.trim()))warn.push('رسالة dm لا تنتهي بسؤال يفتح المحادثة');
    // الرد العلني تحت التعليق: إلزامي، بلا روابط، ويطلب متابعة الحساب
    if(!Array.isArray(d.kwAlt)||!d.kwAlt.length)warn.push('لا بدائل للكلمة (kwAlt): أضف المقابل الإنجليزي والفرنسي والإملاءات الأخرى');
    const rp=d.reply||'';
    if(!rp)why.push('لا رد علني (reply) لكلمة التعليق: يخبره أن الرسالة في الخاص ويطلب متابعة الحساب');
    else{
     if(/https?:|www\.|\.(com|online|net|org|io|me|ly)\b/i.test(rp))why.push('الرد العلني فيه رابط');
     if(!/الخاص|رسالة/.test(rp))warn.push('الرد العلني لا يذكر أن الرسالة أُرسلت في الخاص');
     if(!/تتابع|متابع|تابع/.test(rp))warn.push('الرد العلني لا يطلب متابعة الحساب لضمان وصول الرسالة');
     if(rp.length>160)warn.push('الرد العلني طويل ('+rp.length+' حرفاً)');
    }
   }
   // 2) عنوان الغلاف: سطران على الأكثر بالحجم المعروض، وكلمة جوهر بين [ ]
   const hero=cov.hero||cov.title||'';
   if(/cover|ehero/.test(cov.kind||'')&&hero){
    const g=w.eval("(function(){var b=[].slice.call(document.querySelectorAll('#stageInner .slide')[0].querySelectorAll('.tbox')).filter(function(x){return x.dataset.pill}).sort(function(a,b){return b.dataset.oF-a.dataset.oF})[0];return b?{t:b.dataset.oT,f:+b.dataset.oF,w:parseFloat(b.style.width)}:null})()");
    if(g){const L=w.eval('est('+JSON.stringify(g.t.replace(/[\[\]]/g,''))+','+g.f+','+g.w+')');
     if(L>2)why.push('عنوان الغلاف '+L+' أسطر بخط '+g.f+'px (المطلوب سطران على الأكثر)');}
    const plain=hero.replace(/[\[\]ـ]/g,'');
    if(plain.length>22)warn.push('عنوان الغلاف '+plain.length+' حرفاً: أقل من 22 يجعل خطه أكبر على الجوال');
    if(!/\[[^\]]+\]/.test(hero))warn.push('لا كلمة جوهر بين [ ] في الغلاف');
   }
   // 3) الرقم في العنوان يطابق عدد البنود
   const NW={'ثلاث':3,'أربع':4,'خمس':5,'ست':6,'سبع':7,'ثمان':8,'تسع':9,'عشر':10};
   const CNT='أخطاء|خطوات|طرق|أسرار|أسئلة|قواعد|أدوات|علامات|نصائح|أشياء|مراحل|عناصر|أسباب|صيغ|رسائل|عادات|دروس|مفاتيح|قوالب|أفكار';
   const src=(hero+' '+(d.title||'')).replace(/[٠-٩]/g,c=>c.charCodeAt(0)-0x0660);
   const m=src.match(new RegExp('(\\d{1,2})\\s+(?:'+CNT+')'))||src.match(new RegExp('(ثلاث|أربع|خمس|ست|سبع|ثمان|تسع|عشر)[ةي]{0,2}\\s+(?:'+CNT+')'));
   if(m){const N=/\d/.test(m[1])?+m[1]:NW[m[1]];
    const nl=S.filter(s=>s.kind==='numlist'),numd=S.filter(s=>s.num&&s.kind!=='cta');
    const have=nl.length===1?(nl[0].items||[]).length:numd.length;
    if(have&&have!==N)why.push('العنوان يعد '+N+' والبنود المرقمة في المتن '+have);}
   // 4) لا تتكرر صورة داخل الكاروسيل
   const ph=S.map(s=>s.photo).filter(Boolean),dup=ph.filter((p,k)=>ph.indexOf(p)!==k);
   if(dup.length)why.push('صورة مكررة: '+[...new Set(dup)].join('، '));
   // 5) قصة/إثبات من بنك القصص: لا أكثر من واحدة، وتنبيه للمراجعة
   const all=JSON.stringify(d),ids2=(all.match(/(?:STORY|PROOF)-\d+/g)||[]);
   if(new Set(ids2).size>1)why.push('أكثر من قصة من البنك: '+[...new Set(ids2)].join('، '));
   if(/125|30\s*بيعة|28[,.]?000|50[,.]?000/.test(all))warn.push('فيه رقم من بنك القصص: تحقق من «الصيغة الأمينة» ومن غياب الأسماء');
  }
  if(why.length){bad++;console.log('BAD',id,'—',why.join(' ؛ '))}else console.log('ok ',id,'شرائح:',r.n);
  if(warn.length)console.log('   تنبيه',id,'—',warn.join(' ؛ '))});
 // التوزيع اليومي (4 ديسمبر 2026): 3 كاروسيلات ومنشور مفرد قصير واحد
 const nC=(DAY.carousels||[]).length,nP=(DAY.posts||[]).length;
 if(!/^demo|تجريبي/.test(DAY.label||'')&&(nC!==3||nP!==1))console.log('   تنبيه اليوم — كاروسيلات '+nC+' ومنشورات مفردة '+nP+': المطلوب 3 كاروسيلات ومنشور مفرد قصير واحد');
 console.log('فُحص',ids.length,'| أخطاء',bad);process.exit(bad?1:0);
},700);
