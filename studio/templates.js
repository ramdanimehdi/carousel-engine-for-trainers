/* ===== القوالب المعتمدة (8 ديسمبر 2026) — reference/carousel-templates.md =====
   يُحمَّل بعد السكربت الرئيسي في cfs-studio.html، ويضيف:
   - جلوداً جديدة في ED_SKINS: authority (Clean Authority)، cinematic (Cinematic Poster)، diagram (System Map)، hand (خط اليد).
   - الحقل tone في الشريحة: "dark" (Hook وتشخيص بخلفية navy)، "cream" (شريحة الحل في cinematic)، "light" (يلغي الداكن الافتراضي).
   - أنواعاً جديدة في ED_KINDS: ehero (غلاف)، ecode (Code Block)، ebridge (صورة 40% ونص 60%)، eflow (شارات مرقمة وأسهم ذهبية)، evs (✖ يساراً و✔ يميناً).
   - تخطيطين لخط اليد note: compare بعمودين (left/right)، وsketch (مربعات مرسومة باليد وأسهم يدوية)، ودعوة cta بخط اليد.
   - شريحة Signature الثابتة حسب المواصفات في كل القوالب.
   القديم (cream/sage/sand/news) لم يُحذف من الكود حتى تُعرض الأيام المؤرشفة كما هي، لكنه متقاعد. */
/* ===== ألوان القوالب من هوية المدرب: BRAND.colors في brand.js =====
   كل لون هنا يأتي من مفتاح في brand.js (navy وteal وgold وorange وbgLight وbgDark). القيمة الثابتة احتياط فقط:
   إن غاب المفتاح أو ساوى اللون الأصلي تُستعمل الدرجة الأصلية كما هي، وإلا تُشتق الدرجة (أفتح أو أغمق) من لون الهوية.
   الألوان الوظيفية ثابتة: صندوق الكود، والأحمر للسلبي، والرماديات، وحبر القلم في خط اليد. */
var _tplBC=(typeof BR!=='undefined'&&BR&&BR.colors)||{};
function tplHex6(c){var m=String(c||'').trim().match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);if(!m)return '';var h=m[1];if(h.length===3)h=h.replace(/./g,'$&$&');return '#'+h.toUpperCase();}
function tplMix(a,b,t){a=tplHex6(a);b=tplHex6(b);if(!a||!b)return a||b;var o='#';
  for(var i=1;i<7;i+=2){var x=parseInt(a.substr(i,2),16),y=parseInt(b.substr(i,2),16);o+=('0'+Math.round(x+(y-x)*t).toString(16)).slice(-2);}return o.toUpperCase();}
function tplRGB(c){c=tplHex6(c)||'#000000';return [1,3,5].map(function(i){return parseInt(c.substr(i,2),16);}).join(',');}
/* tplBC(مفتاح، اللون الأصلي، الدرجة الأصلية، نحو، نسبة): لون الهوية ممزوجاً نحو الأبيض أو الأسود، أو الدرجة الأصلية إن لم يتغير اللون */
function tplBC(key,base,exact,to,t){var c=tplHex6(_tplBC[key]);if(!c||c===tplHex6(base))return exact;return to?tplMix(c,to,t):c;}
var TPC={
  gold:tplBC('gold','#D4A574','#D4A574'),goldM:tplBC('gold','#D4A574','#C9965A','#000000',0.09),
  goldA:tplBC('gold','#D4A574','#B8843F','#000000',0.2),goldW:tplBC('gold','#D4A574','#A8742F','#000000',0.29),
  goldT:tplBC('gold','#D4A574','#94672A','#000000',0.37),goldTw:tplBC('gold','#D4A574','#8A5F24','#000000',0.42),
  cream:tplBC('gold','#D4A574','#F4EFE0','#FFFFFF',0.78),cream2:tplBC('gold','#D4A574','#ECE4CF','#FFFFFF',0.66),
  creamP:tplBC('gold','#D4A574','#FBF8EF','#FFFFFF',0.89),creamH:tplBC('gold','#D4A574','#DCD1B8','#FFFFFF',0.49),
  teal:tplBC('teal','#1B5E5C','#1B5E5C'),tealL:tplBC('teal','#1B5E5C','#2E8C86','#FFFFFF',0.26),tealP:tplBC('teal','#1B5E5C','#6CC3B8','#FFFFFF',0.56),
  orange:tplBC('orange','#E07A2E','#E07A2E'),orangeT:tplBC('orange','#E07A2E','#C2611C','#000000',0.14),
  dark:tplBC('bgDark','#0D1B2A','#0D1B2A'),dark2:tplBC('bgDark','#0D1B2A','#0A1622','#000000',0.19),
  darkP:tplBC('bgDark','#0D1B2A','#13253A','#FFFFFF',0.05),darkP2:tplBC('bgDark','#0D1B2A','#14263B','#FFFFFF',0.05),
  darkH:tplBC('bgDark','#0D1B2A','#2A3B52','#FFFFFF',0.14),darkH2:tplBC('bgDark','#0D1B2A','#2B3B52','#FFFFFF',0.14),
  darkM:tplBC('bgDark','#0D1B2A','#B9C2CE','#FFFFFF',0.73),darkM2:tplBC('bgDark','#0D1B2A','#AEB8C6','#FFFFFF',0.69),
  light:tplBC('bgLight','#F8F7F4','#F8F7F4'),light2:tplBC('bgLight','#F8F7F4','#EFECE5','#000000',0.04),lightH:tplBC('bgLight','#F8F7F4','#DCD8CF','#000000',0.13),
  navy:tplBC('navy','#14213D','#14213D'),navyLift:tplBC('navy','#14213D','#2A4A70','#FFFFFF',0.18)
};
var TPL={skin:'',gold:TPC.gold,goldT:TPC.goldT,teal:TPC.teal,tealL:TPC.tealL,red:'#A63333',navy:TPC.dark,cream:TPC.cream,off:TPC.light,
  codeBg:'#1E1E2E',codeFg:'#4EC9B0',codeBd:'#34374F',font:'Tajawal'};
var TPL_SKINS=['authority','cinematic','diagram','hand'];
ED_SKINS.authority={bg:TPC.light,bg2:TPC.light2,ink:'#22252A',mut:'#5A5F67',hair:TPC.lightH,paper:'#FFFFFF',acc:TPC.teal,acc2:TPC.gold,head:'auth',mono:'Tajawal',font:'Tajawal',
  pos:TPC.teal,neg:'#A63333',goldT:TPC.goldT,badge:TPC.teal,arrow:TPC.goldA,pillInk:'#FFFFFF',dark:0};
ED_SKINS.cinematic={bg:TPC.dark,bg2:TPC.dark2,ink:'#FFFFFF',mut:TPC.darkM,hair:TPC.darkH,paper:TPC.darkP,acc:TPC.gold,acc2:TPC.gold,head:'cine',mono:'Tajawal',font:'Tajawal',
  pos:TPC.tealP,neg:'#E39191',goldT:TPC.gold,badge:TPC.gold,badgeInk:TPC.dark,arrow:TPC.gold,pillInk:TPC.dark,dark:1,glow:1};
ED_SKINS.diagram={bg:TPC.light,bg2:TPC.light2,ink:'#1F2A37',mut:'#56606C',hair:'#D9DDE1',paper:'#FFFFFF',acc:TPC.teal,acc2:TPC.goldA,head:'map',mono:'Tajawal',font:'Tajawal',
  pos:TPC.teal,neg:'#A63333',goldT:TPC.goldT,badge:TPC.teal,arrow:TPC.goldA,pillInk:'#FFFFFF',dark:0};
ED_SKINS.hand={bg:PAPER,bg2:PAPER,ink:PEN,mut:PEN,hair:PEN_F,paper:PAPER,acc:PEN,acc2:PEN,head:'hand',mono:HAND,font:HAND,
  pos:PEN,neg:PEN,goldT:PEN,badge:PEN,arrow:PEN,pillInk:'#FFFFFF',dark:0};
/* tone: تبديل شريحة واحدة. dark = Hook وتشخيص (bgDark)، cream = شريحة الحل الدافئة في cinematic */
var TPL_TONES={
  dark:{bg:TPC.dark,bg2:TPC.dark2,ink:'#F5F3EE',mut:TPC.darkM2,hair:TPC.darkH2,paper:TPC.darkP2,acc:TPC.gold,pillInk:TPC.dark,
    pos:TPC.tealP,neg:'#E39191',goldT:TPC.gold,badge:TPC.tealL,badgeInk:'#FFFFFF',arrow:TPC.gold,dark:1},
  cream:{bg:TPC.cream,bg2:TPC.cream2,ink:TPC.dark,mut:'#5C5647',hair:TPC.creamH,paper:TPC.creamP,acc:TPC.goldW,pillInk:'#FFFFFF',
    pos:TPC.teal,neg:'#A63333',goldT:TPC.goldTw,badge:TPC.goldW,badgeInk:'#FFFFFF',arrow:TPC.goldW,dark:0}
};
/* الغلاف ehero في authority وdiagram داكن افتراضياً (Hook)، و"tone":"light" يلغيه */
var TPL_DEF_TONE={authority:{ehero:'dark'},diagram:{ehero:'dark'}};

/* ===== أدوات ===== */
function tplR(v,M){return Math.round(v*M*FSC);}
function tplMine(){return TPL_SKINS.indexOf(TPL.skin)>=0;}
function tplBadge(n,top,left,D,fill,ink){
  var NS=Math.round(D*0.5);
  return [svgc(top,left,D,D,'<circle cx="'+D/2+'" cy="'+D/2+'" r="'+(D/2-1)+'" fill="'+fill+'" stroke="none"/>','none',0),
    {t:'t',text:fixD(String(n)),top:top+(D-NS*1.32)/2+2,left:left,width:D,size:NS,weight:900,color:ink||'#ffffff',dir:'ltr',align:'center',font:'Tajawal'}];
}
function tplArrowL(top,left,w,c,sw){return svgc(top,left,w,30,'<path d="M'+(w-3)+',15 H5 M19,4 L5,15 L19,26"/>',c,sw||5);}
function tplArrowD(top,left,h,c,sw){return svgc(top,left,30,h,'<path d="M15,3 V'+(h-5)+' M4,'+(h-19)+' L15,'+(h-5)+' L26,'+(h-19)+'"/>',c,sw||5);}
function tplClean(t){return String(t==null?'':t);}
/* عرض آمن لسطر واحد: mw يقيس بخط Cairo 600، والوسوم بوزن 800، فنترك هامشاً حتى لا ينكسر السطر */
function tplW(t,s){return Math.round(mw(String(t||''),s)*1.15)+28;}
/* خانات الأمر: [مجالك] تظهر ذهبية بين «» حتى يراها القارئ وينسخها */
function tplSlots(code){return String(code||'').replace(/\[([^\]]+)\]/g,function(m,x){return /^«/.test(x)?m:'[«'+x+'»]';});}

/* ===== الرأس والتذييل للجلود الجديدة (لا لوغو ولا اسم قالب) ===== */
var _tplHead0=edHead;
edHead=function(label,dark){
  var hs=ED.head,out=[];
  if(hs==='auth'){
    if(label){var w=Math.min(760,tplW(label,30));out.push({t:'r',top:82,left:984,width:6,height:38,bg:ED.acc},edT(label,80,30,800,ED.acc,990-22-w,w));}
    out.push({t:'r',top:142,left:90,width:900,height:2,bg:ED.hair});return out;}
  if(hs==='cine'){
    if(label){var w2=Math.min(700,tplW(label,30));out.push(edT(label,78,30,700,ED.acc,990-w2,w2),{t:'r',top:98,left:990-w2-24-90,width:90,height:2,bg:ED.acc});}
    return out;}
  if(hs==='map'){
    if(label){var w3=Math.min(560,tplW(label,30));out.push(edT(label,80,30,800,ED.acc,990-w3,w3));}
    var pr=String(_edPage||'').split('/'),pi=parseInt(pr[0],10)||0,pt=parseInt(pr[1],10)||0;
    if(pt>1&&pt<=12){var sp=30,W=(pt-1)*sp+24,s='<path d="M12,12 H'+(W-12)+'" stroke="'+ED.hair+'" stroke-width="2"/>';
      for(var k=0;k<pt;k++){var cx=12+k*sp,cur=(pt-k)===pi,done=(pt-k)<pi;/* من اليمين إلى اليسار */
        s+='<circle cx="'+cx+'" cy="12" r="'+(cur?10:7)+'" fill="'+(cur||done?ED.badge:ED.bg)+'" stroke="'+(cur||done?ED.badge:ED.hair)+'" stroke-width="2.5"/>';}
      out.push(svgc(88,90,W,24,s,'none',0));}
    out.push({t:'r',top:142,left:90,width:900,height:2,bg:ED.hair});return out;}
  if(hs==='hand'){
    if(label){var o=ht(label,74,40,PEN,'right',490,500,600);out.push(o);}
    out.push(hline(130,90,900,PEN_F));return out;}
  return _tplHead0(label,dark);
};

function tplPage(page,top,color){var p=tx('\u2066'+String(page)+'\u2069',top,28,600,color,'rtl','right');p.left=690;p.width=300;p.font=ED.mono;return p;}
var _tplFoot0=edFoot;
edFoot=function(page,dark){
  if(['auth','cine','map'].indexOf(ED.head)<0)return _tplFoot0(page,dark);
  var h=tx(HANDLE,1238,28,500,ED.mut,'ltr');h.left=90;h.width=460;h.font=ED.mono;
  return [{t:'r',top:1218,left:90,width:900,height:1.5,bg:ED.hair},h,tplPage(page,1238,ED.mut)];
};

/* ===== تطبيق الجلد والـ tone والتصحيحات بعد الرسم ===== */
var _tplSkin0=edSkin;
edSkin=function(k,d){_tplSkin0(k,d);TPL.skin=k||'';};
function tplTone(sp){
  if(!sp)return '';
  if(sp.tone==='light')return '';
  var t=sp.tone||((TPL_DEF_TONE[TPL.skin]||{})[sp.kind])||'';
  return TPL_TONES[t]?t:'';
}
function tplAccent(sp){
  if(!tplMine()||TPL.skin==='hand')return null;
  var g=sp.accent==='gold'||(sp.kind==='equote'&&TPL.skin!=='cinematic'&&!sp.accent);
  if(g)return {acc:ED.dark?TPC.gold:TPC.goldM,pillInk:TPC.dark};
  if(sp.accent==='red')return {acc:ED.dark?'#C25454':'#A63333',pillInk:'#FFFFFF'};
  if(sp.accent==='teal')return {acc:ED.dark?TPC.tealL:TPC.teal,pillInk:'#FFFFFF'};
  return null;
}
function tplHex(c){return String(c||'').toLowerCase();}
/* إضاءة اللون (0 داكن … 1 فاتح) لقرار التباين */
function tplLum(c){var m=String(c||'').trim().match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);if(!m)return -1;var h=m[1];if(h.length===3)h=h.replace(/./g,'$&$&');
  var v=[0,2,4].map(function(i){var x=parseInt(h.substr(i,2),16)/255;return x<=0.03928?x/12.92:Math.pow((x+0.055)/1.055,2.4);});return 0.2126*v[0]+0.7152*v[1]+0.0722*v[2];}
function tplInside(o,b){return o.top>=b.top-6&&o.top<b.top+b.height&&o.left>=b.left-6&&o.left<b.left+b.width;}
function tplPost(r,sp,toned){
  if(!r||(!tplMine()&&!toned))return r;
  var it=r.items||[],GOLD=[tplHex(TPC.gold),tplHex(TPC.goldM)],NV=tplHex(NAVY);
  if(ED.pillInk&&tplLum(ED.pillInk)<0.2&&GOLD.indexOf(tplHex(ED.acc))<0)GOLD.push(tplHex(ED.acc));
  /* نص أبيض فوق مساحة ذهبية (حبة، شريحة فانل، ختم سعر): يصير داكناً */
  var golds=it.filter(function(o){return (o.t==='b'&&GOLD.indexOf(tplHex(o.bg))>=0)||(o.t==='v'&&GOLD.some(function(g){return o.svg&&o.svg.toLowerCase().indexOf('fill="'+g+'"')>=0;}));});
  it.forEach(function(o){if(o.t==='t'&&tplLum(o.color)>0.6&&golds.some(function(b){return tplInside(o,b);}))o.color=TPC.dark;});
  if(ED.dark){
    /* في الشريحة الداكنة: نص فاتح داخل صندوق فاتح يصير داكناً */
    var lightBoxes=it.filter(function(o){return o.t==='b'&&tplLum(o.bg)>0.6;});
    it.forEach(function(o){
      if(o.t==='t'&&tplLum(o.color)>0.45&&lightBoxes.some(function(b){return tplInside(o,b);}))o.color=ED.bg;
      /* لون navy من الهوية لا يُرى على الخلفية الداكنة: يصير درجة أفتح منه */
      if((o.t==='b'||o.t==='r'||o.t==='c')&&tplHex(o.bg)===NV){o.bg=TPC.navyLift;if(o.bd&&tplHex(o.bd)===NV)o.bd=TPC.navyLift;}
      if(o.t==='v'&&o.svg)o.svg=o.svg.replace(new RegExp(NV,'gi'),TPC.navyLift);
      if(o.t==='t'&&tplHex(o.color)===NV)o.color=ED.ink;
      if(o.t==='t'&&tplHex(o.color)===tplHex(PEN))o.color='#B9C6FF';/* حبر القلم الأزرق لا يُقرأ على navy */
    });
  }
  if(tplMine()){
    it.forEach(function(o){
      if(o.t==='t'&&!o.font)o.font=ED.font||TPL.font;
      if(o.t==='t'&&o.pill&&ED.pillInk&&!/^#fff(fff)?$/i.test(ED.pillInk))o.pillc=ED.pillInk;
    });
  }
  if(ED.glow){
    var GR=tplRGB(TPC.gold);
    var gl=ED.dark?'radial-gradient(ellipse 70% 45% at 88% 0%,rgba('+GR+',.16),rgba('+GR+',0) 70%),radial-gradient(ellipse 80% 50% at 0% 100%,rgba(0,0,0,.32),rgba(0,0,0,0) 70%)'
      :'radial-gradient(ellipse 70% 45% at 88% 0%,rgba('+GR+',.22),rgba('+GR+',0) 70%)';
    it.unshift({t:'g',top:0,left:0,width:1080,height:1350,bg:gl});
  }
  r.items=it;return r;
}
function tplRun(sp,fn){
  var t=tplTone(sp),saved=Object.assign({},ED);
  if(t&&!(t==='dark'&&ED.dark))Object.assign(ED,TPL_TONES[t]);
  var ac=tplAccent(sp||{});if(ac)Object.assign(ED,ac);
  try{return tplPost(fn(),sp,!!t);}
  finally{for(var x in ED)delete ED[x];Object.assign(ED,saved);}
}

/* ===== الحبة: لون نص قابل للضبط (pillc) — الذهبي يحتاج نصاً داكناً ليُقرأ ===== */
var _tplEl0=el;
el=function(o){var d=_tplEl0(o);if(o&&o.t==='t'&&o.pillc){d.dataset.pillc=o.pillc;[].forEach.call(d.querySelectorAll('.hl.pill'),function(s){s.style.color=o.pillc;});}return d;};
var _tplSBT0=setBoxText;
setBoxText=function(n,t){_tplSBT0(n,t);if(n&&n.dataset&&n.dataset.pillc)[].forEach.call(n.querySelectorAll('.hl.pill'),function(s){s.style.color=n.dataset.pillc;});};

/* ===================== الأنواع الجديدة ===================== */

/* ehero — غلاف يتكيّف مع الجلد.
   cinematic + photo: ملصق سينمائي بصورة كاملة وتدرّج navy والعنوان أسفل.
   authority / diagram: داكن افتراضياً. أسفله واحد مما يلي: code (معاينة أمر جاهز)، أو steps (خريطة مصغّرة)، أو photo.
   الحقول: kicker، lead، hero بـ [ ]، sub، photo، pos، code، codeLabel، steps[]، hint */
function tplHero(sp,idx,total,page){
  var a=edA(sp),items=[],pk=sp.photo&&PHOTOS[sp.photo]?sp.photo:'';
  if(pk&&ED.dark&&TPL.skin==='cinematic'){
    items.push({t:'m',top:0,left:0,width:1080,height:1350,src:PHOTOS[pk],rad:0,pos:sp.pos||'center 18%'});
    items.push({t:'g',top:0,left:0,width:1080,height:1350,bg:(function(D){return 'linear-gradient(to bottom,rgba('+D+',.25) 0%,rgba('+D+',.10) 30%,rgba('+D+',.78) 56%,rgba('+D+',.97) 72%,'+TPC.dark+' 100%)';})(tplRGB(TPC.dark))});
    var HS=pfit(sp.hero,Math.min(heroSize(sp.hero),112)),S=40,K=30;
    var kh=sp.kicker?K*1.32+26:0,hh=th(sp.hero,HS,900)+16,sh=sp.sub?th(sp.sub,S,900):0,y=1180-(kh+hh+(sh?22+sh:0));
    if(sp.kicker){var kw=Math.min(800,tplW(sp.kicker,K));items.push(edT(sp.kicker,y,K,800,ED.acc,990-kw,kw),{t:'r',top:y+20,left:990-kw-24-90,width:90,height:2,bg:ED.acc});y+=kh;}
    var o=tx(sp.hero,y,HS,900,'#FFFFFF');o.hlc=ED.acc;o.pill=1;items.push(o);y+=hh+22;
    if(sp.sub)items.push(tx(sp.sub,y,S,600,'#D5DBE3'));
    return {bg:ED.bg,items:items.concat(edCovFoot(sp,ED.acc,'#C9D1DC'))};
  }
  if(sp.kicker)items=items.concat(edChip(sp.kicker,70,990,a,false).items);
  var steps=(sp.steps||[]).slice(0,5),code=sp.code?tplSlots(fixD(String(sp.code))):'',bTop=1150,cl=code.split('\n'),cut=cl.length>5,c5=cl.slice(0,5).join('\n'),CH5=code?Math.round(64+26+th(c5,34,804)+30):0;
  if(code)bTop=Math.max(700,1170-CH5);else if(steps.length)bTop=900;else if(pk)bTop=740;
  items=items.concat(fitStack(function(M){
    var bl=[],HS=pfit(sp.hero,Math.min(heroSize(sp.hero),118)),LS=Math.min(tplR(64,M),80),S=Math.min(tplR(38,M),50);
    if(sp.lead)bl.push({h:th(sp.lead,LS,900),g:tplR(14,M),make:function(y){return [tx(sp.lead,y,LS,800,ED.mut)];}});
    bl.push({h:th(sp.hero,HS,900)+16,g:tplR(24,M),make:function(y){var o=tx(sp.hero,y,HS,900,ED.ink);o.hlc=a;o.pill=1;return [o];}});
    if(sp.sub)bl.push({h:th(sp.sub,S,900),make:function(y){return [tx(sp.sub,y,S,600,ED.mut)];}});
    return bl;
  },170,bTop-40,0.45));
  if(code){
    var H=1170-bTop,cb=box(bTop,90,900,H,TPL.codeBg,TPL.codeBd);cb.bw=2;cb.rad=24;items.push(cb);
    items=items.concat(tplCodeBar(bTop,90,900,sp.codeLabel||'انسخه كما هو'));
    var ar=/[؀-ۿ]/.test(code),ct={t:'t',text:c5,top:bTop+64+26,left:138,width:804,size:34,weight:500,color:TPL.codeFg,dir:ar?'rtl':'ltr',align:ar?'right':'left',font:ar?'Tajawal':'Menlo',hlc:TPL.gold};
    items.push(ct);if(cut)items.push({t:'g',top:bTop+H-90,left:94,width:892,height:84,bg:'linear-gradient(to bottom,rgba(30,30,46,0),'+TPL.codeBg+' 80%)'});
  }else if(steps.length){
    var n=steps.length,cw=900/n,D=72,y0=bTop+10;
    steps.forEach(function(s,i){
      var t=typeof s==='string'?s:(s.t||''),cx=990-cw*i-cw/2;
      items=items.concat(tplBadge(i+1,y0,cx-D/2,D,ED.badge,ED.badgeInk||'#ffffff'));
      var NS=32;while(NS>22&&th(t,NS,cw-12)>NS*1.32*2+2)NS-=2;
      items.push(edT(t,y0+D+18,NS,800,ED.ink,cx-cw/2+6,cw-12,'center'));
      if(i<n-1){var aw=cw-D-28;items.push(tplArrowL(y0+D/2-15,cx-cw+D/2+14,aw,ED.arrow,5));}
    });
  }else if(pk){
    items.push({t:'m',top:bTop,left:90,width:900,height:1170-bTop,src:PHOTOS[pk],rad:28,pos:sp.pos||'center 22%'});
  }
  return {bg:ED.bg,items:items.concat(edCovFoot(sp,a))};
}

/* شريط أعلى الـ Code Block: ثلاث نقاط يساراً، وlabel ذهبي صغير يميناً مع رمز النسخ */
function tplCodeBar(top,left,W,label){
  var out=[svgc(top+22,left+28,80,20,'<circle cx="10" cy="10" r="7" fill="#FF5F57" stroke="none"/><circle cx="34" cy="10" r="7" fill="#FEBC2E" stroke="none"/><circle cx="58" cy="10" r="7" fill="#28C840" stroke="none"/>','none',0)];
  var LS=26,lw=Math.min(W-200,tplW(label,LS)),lx=left+W-32-lw;
  out.push({t:'t',text:fixD(label),top:top+14,left:lx,width:lw,size:LS,weight:800,color:TPL.gold,dir:'rtl',align:'right',font:'Tajawal'});
  out.push(svgc(top+19,lx-44,30,30,'<rect x="9" y="3" width="17" height="20" rx="4"/><path d="M5,9 V25 C5,26.5 6,27 7.5,27 H19"/>',TPL.gold,2.6));
  out.push({t:'r',top:top+64,left:left+2,width:W-4,height:1.5,bg:TPL.codeBd});
  return out;
}

/* ecode — أمر أو قالب جاهز للنسخ: صندوق داكن #1E1E2E ونص أخضر #4EC9B0 وlabel ذهبي.
   الحقول: label، title بـ [ ]، sub، code (أسطر بـ \n؛ ما بين [ ] يظهر ذهبياً: خانة يملؤها القارئ)، codeLabel، lines[] تحت الصندوق، csize */
function tplCode(sp,idx,total,page){
  var a=edA(sp),hd=edTitle(sp,196,sp.tsize||80,a),items=hd.items,y=hd.bottom+40;
  var code=tplSlots(fixD(String(sp.code||''))),ar=/[؀-ۿ]/.test(code),notes=[].concat(sp.lines||[]).join('\n'),NS=36,nh=notes?th(notes,NS,900)+30:0;
  var bot=1186-nh,BAR=64,PX=48,PY=30,W=900,tw=W-2*PX,CS=sp.csize||44;
  function ch(s){return ar?th(code,s,tw):th(code,Math.round(s*1.18),tw);}
  while(CS>24&&ch(CS)+BAR+2*PY>bot-y)CS-=2;
  var H=Math.round(ch(CS)+BAR+2*PY),free=Math.max(0,bot-y-H);y+=Math.round(free*0.3);
  var b=box(y,90,W,H,TPL.codeBg,ED.dark?'#3A3D57':TPL.codeBd);b.bw=2;b.rad=24;b._sub=1;b._fx='pop';items.push(b);
  tplCodeBar(y,90,W,sp.codeLabel||'انسخه كما هو').forEach(function(o){o._sub=1;o._fx='pop';items.push(o);});
  items.push({t:'t',text:code,top:y+BAR+PY,left:90+PX,width:tw,size:CS,weight:500,color:TPL.codeFg,dir:ar?'rtl':'ltr',align:ar?'right':'left',font:ar?'Tajawal':'Menlo',hlc:TPL.gold,_sub:2,_fx:'fade'});
  if(notes){var no=tx(notes,y+H+30,NS,700,ED.ink);no._sub=3;items.push(no);}
  return {bg:ED.bg,items:items.concat(edHead(sp.label),edFoot(page))};
}

/* ebridge — شريحة الجسر في cinematic: صورة المدرب يساراً 40%، والنص يميناً 60%.
   الحقول: photo، pos، kicker، title بـ [ ]، lines[]، quote (جملة بارزة بخط ذهبي جانبي) */
function tplBridge(sp,idx,total,page){
  var a=edA(sp),pk=sp.photo&&PHOTOS[sp.photo]?sp.photo:photoKey(_bid,sp,idx),PW=432,X=PW+58,W=990-X;
  var items=[{t:'m',top:0,left:0,width:PW,height:1350,src:PHOTOS[pk]||COVER_IMG,rad:0,pos:sp.pos||'center 20%'},
    {t:'g',top:0,left:0,width:PW,height:1350,bg:'linear-gradient(to bottom,rgba(13,27,42,0) 60%,rgba(13,27,42,.55) 100%)'},
    {t:'r',top:0,left:PW,width:4,height:1350,bg:ED.acc}];
  items=items.concat(fitStack(function(M){
    var bl=[],K=Math.min(tplR(27,M),34),T=pfit(sp.title,Math.min(tplR(62,M),84),W),B=Math.min(tplR(36,M),46),Q=Math.min(tplR(40,M),52);
    if(sp.kicker)bl.push({h:K*1.32+16,g:tplR(18,M),make:function(y){return [edT(sp.kicker,y,K,800,ED.acc,X,W),{t:'r',top:y+K*1.32+10,left:990-70,width:70,height:3,bg:ED.acc}];}});
    bl.push({h:th(sp.title,T,W)+12,g:tplR(26,M),make:function(y){var o=edT(sp.title,y,T,900,ED.ink,X,W);o.hlc=a;o.pill=1;return [o];}});
    var ln=[].concat(sp.lines||[]).join('\n');
    if(ln)bl.push({h:th(ln,B,W),g:tplR(28,M),make:function(y){return [edT(ln,y,B,600,ED.mut,X,W)];}});
    if(sp.quote)bl.push({h:th(sp.quote,Q,W-30),make:function(y){var h=th(sp.quote,Q,W-30);return [{t:'r',top:y+4,left:986,width:4,height:h-8,bg:ED.acc},edT(sp.quote,y,Q,800,ED.ink,X,W-30)];}});
    return bl;
  },150,1180,0.42));
  var hd=tx(HANDLE,1238,28,500,ED.mut,'ltr');hd.left=X;hd.width=300;hd.align='left';hd.font=ED.mono;
  return {bg:ED.bg,items:items.concat([{t:'r',top:1218,left:X,width:W,height:1.5,bg:ED.hair},hd,tplPage(page,1238,ED.mut)])};
}

/* eflow — خريطة نظام: شارات مرقمة تركوازية وأسهم ذهبية. بنية واحدة في كل الشرائح.
   الحقول: label، title بـ [ ]، sub، steps[] = نص أو {t,d}، dir: "down" (↓ تدفق، الافتراضي) أو "row" (← أفقي، حتى 4) أو "loop" (↻ حلقة مغلقة، 3 إلى 6)،
   center (نص وسط الحلقة)، active (رقم الخطوة المميزة، من 1)، note (سطر خلاصة ذهبي) */
function tplFlow(sp,idx,total,page){
  var a=edA(sp),hd=edTitle(sp,196,sp.tsize||78,a),items=hd.items,st=(sp.steps||[]).map(function(s){return typeof s==='string'?{t:s}:s;}).slice(0,6),n=Math.max(1,st.length);
  var dir=sp.dir||'down';if(dir==='row'&&n>4)dir='down';if(dir==='loop'&&n<3)dir='down';
  var y0=hd.bottom+(dir==='row'?60:44),y1=sp.note?1080:1186,act=(sp.active||0)-1,bi=ED.badgeInk||'#ffffff';
  function card(top,left,w,h,on){var b=box(top,left,w,h,on?(a+'1A'):ED.paper,on?a:ED.hair);b.bw=on?3:2;b.rad=18;return b;}
  if(dir==='down'){
    var D=76,GAP=44,CL=90,CR=990-D-26,CW=CR-CL,PAD=24,TS=44,DS=32,tw=CW-2*PAD-8;
    function need(s){return th(s.t,TS,tw)+(s.d?8+th(s.d,DS,tw):0)+2*PAD;}
    function tot(){var t=0;st.forEach(function(s){t+=Math.max(need(s),D+16);});return t+GAP*(n-1);}
    while(TS>28&&tot()>y1-y0){TS-=2;if(DS>24)DS-=2;}
    var extra=Math.max(0,(y1-y0-tot())/n),add=Math.min(extra,30),y=y0;
    var blk=tot()+add*n;y=y0+Math.max(0,(y1-y0-blk)*0.3);
    st.forEach(function(s,i){
      var h=Math.max(need(s),D+16)+add,on=i===act,sub=i+1;
      var c=card(y,CL,CW,h,on);c._sub=sub;c._fx='left';items.push(c);
      var h1=th(s.t,TS,tw),h2=s.d?8+th(s.d,DS,tw):0,ty=y+(h-h1-h2)/2;
      items.push({t:'t',text:applyDict(fixD(s.t)),top:ty,left:CL+PAD,width:tw,size:TS,weight:800,color:ED.ink,dir:'rtl',align:'right',_sub:sub,_fx:'left'});
      if(s.d)items.push({t:'t',text:applyDict(fixD(s.d)),top:ty+h1+8,left:CL+PAD,width:tw,size:DS,weight:500,color:ED.mut,dir:'rtl',align:'right',_sub:sub,_fx:'left'});
      var bt=y+(h-D)/2;tplBadge(i+1,bt,990-D,D,ED.badge,bi).forEach(function(o){o._sub=sub;o._fx='pop';items.push(o);});
      if(i<n-1){var nh=Math.max(need(st[i+1]),D+16)+add,nb=y+h+GAP+(nh-D)/2,al=nb-(bt+D)-16;
        if(al>=22){var ar=tplArrowD(bt+D+8,990-D/2-15,al,ED.arrow,5);ar._sub=sub;ar._fx='fade';items.push(ar);}}
      y+=h+GAP;
    });
  }else if(dir==='row'){
    var D2=78,AG=n>3?50:64,colW=(900-(n-1)*AG)/n,PAD2=18,TS2=n>3?40:46,DS2=n>3?30:34,tw2=colW-2*PAD2;
    function need2(){var m=0;st.forEach(function(s){m=Math.max(m,th(s.t,TS2,tw2)+(s.d?8+th(s.d,DS2,tw2):0)+2*PAD2);});return m;}
    while(TS2>26&&need2()+D2+28>y1-y0){TS2-=2;if(DS2>22)DS2-=2;}
    var cH=Math.min(Math.max(need2()+30,240),y1-y0-D2-28),blk2=D2+28+cH,top=y0+(y1-y0-blk2)*0.4;
    st.forEach(function(s,i){
      var x=990-(i+1)*colW-i*AG,cx=x+colW/2,on=i===act,sub=i+1;
      tplBadge(i+1,top,cx-D2/2,D2,ED.badge,bi).forEach(function(o){o._sub=sub;o._fx='pop';items.push(o);});
      var c=card(top+D2+28,x,colW,cH,on);c._sub=sub;c._fx='pop';items.push(c);
      var h1=th(s.t,TS2,tw2),h2=s.d?8+th(s.d,DS2,tw2):0,ty=top+D2+28+(cH-h1-h2)/2;
      items.push({t:'t',text:applyDict(fixD(s.t)),top:ty,left:x+PAD2,width:tw2,size:TS2,weight:800,color:ED.ink,dir:'rtl',align:'center',_sub:sub,_fx:'pop'});
      if(s.d)items.push({t:'t',text:applyDict(fixD(s.d)),top:ty+h1+8,left:x+PAD2,width:tw2,size:DS2,weight:500,color:ED.mut,dir:'rtl',align:'center',_sub:sub,_fx:'pop'});
      if(i<n-1){var aw=colW+AG-D2-24,ar2=tplArrowL(top+D2/2-15,cx-colW-AG+D2/2+12,aw,ED.arrow,5);ar2._sub=sub;ar2._fx='fade';items.push(ar2);}
    });
  }else{/* loop ↻ */
    var cy=(y0+y1)/2,ccx=540,CWl=n>4?260:300,TS3=n>4?36:42,DS3=n>4?28:31;
    function nh3(s){return th(s.t,TS3,CWl-36)+(s.d?6+th(s.d,DS3,CWl-36):0)+44;}
    var CH=0;st.forEach(function(s){CH=Math.max(CH,nh3(s));});
    while(TS3>26&&CH>(n>4?160:190)){TS3-=2;if(DS3>22)DS3-=2;CH=0;st.forEach(function(s){CH=Math.max(CH,nh3(s));});}
    var RY=Math.min((y1-y0)/2-CH/2-10,330),RX=Math.min(450-CWl/2,340),pts=[];
    st.forEach(function(s,i){var an=-Math.PI/2+i*2*Math.PI/n;pts.push({x:ccx+RX*Math.cos(an),y:cy+RY*Math.sin(an),an:an});});
    /* أسهم الحلقة: قوس على الإهليلج من حافة البطاقة إلى حافة التالية */
    function inCard(px,py,p){return Math.abs(px-p.x)<CWl/2+18&&Math.abs(py-p.y)<CH/2+18;}
    var arcs='';
    pts.forEach(function(p,i){
      var q=pts[(i+1)%n],a0=p.an,a1=q.an+(i===n-1?2*Math.PI:0),s0=a0,s1=a1,k;
      for(k=0;k<200;k++){s0=a0+(a1-a0)*k/200;if(!inCard(ccx+RX*Math.cos(s0),cy+RY*Math.sin(s0),p))break;}
      for(k=0;k<200;k++){s1=a1-(a1-a0)*k/200;if(!inCard(ccx+RX*Math.cos(s1),cy+RY*Math.sin(s1),q))break;}
      if(s1-s0<0.05)return;
      var d='',m=24;for(k=0;k<=m;k++){var u=s0+(s1-s0)*k/m;d+=(k?' L':'M')+(ccx+RX*Math.cos(u)-90).toFixed(1)+','+(cy+RY*Math.sin(u)-y0+20).toFixed(1);}
      var ex=ccx+RX*Math.cos(s1),ey=cy+RY*Math.sin(s1),tx_=-RX*Math.sin(s1),ty_=RY*Math.cos(s1),L=Math.sqrt(tx_*tx_+ty_*ty_)||1;tx_/=L;ty_/=L;
      function hd2(sg){var c=Math.cos(sg*0.5),s=Math.sin(sg*0.5),vx=-(tx_*c-ty_*s),vy=-(tx_*s+ty_*c);return ' M'+(ex-90).toFixed(1)+','+(ey-y0+20).toFixed(1)+' L'+(ex-90+vx*22).toFixed(1)+','+(ey-y0+20+vy*22).toFixed(1);}
      arcs+='<path d="'+d+hd2(1)+hd2(-1)+'"/>';
    });
    var av=svgc(y0-20,90,900,(y1-y0)+40,arcs,ED.arrow,5);av._sub=n+1;av._fx='fade';items.push(av);
    /* ↻ في الوسط: مرسوم (Tajawal لا يحوي الرمز) */
    var ctr=String(sp.center||'').replace(/[↻⟳]/g,'').trim(),IC=78,CS3=38,cw3=Math.max(200,RX*2-CWl-40),chh=ctr?th(ctr,CS3,cw3):0,icy=cy-(IC+(ctr?14+chh:0))/2;
    var ic=svgc(icy,ccx-IC/2,IC,IC,'<path d="M'+(IC*0.82).toFixed(1)+','+(IC*0.34).toFixed(1)+' A'+(IC*0.36).toFixed(1)+','+(IC*0.36).toFixed(1)+' 0 1 0 '+(IC*0.86).toFixed(1)+','+(IC*0.56).toFixed(1)+'"/><path d="M'+(IC*0.84).toFixed(1)+','+(IC*0.12).toFixed(1)+' L'+(IC*0.83).toFixed(1)+','+(IC*0.36).toFixed(1)+' L'+(IC*0.6).toFixed(1)+','+(IC*0.33).toFixed(1)+'"/>',ED.arrow,6);ic._sub=n+1;items.push(ic);
    if(ctr){var ct=edT(ctr,icy+IC+14,CS3,800,a,ccx-cw3/2,cw3,'center');ct._sub=n+1;items.push(ct);}
    pts.forEach(function(p,i){
      var s=st[i],on=i===act,sub=i+1,L2=p.x-CWl/2,T2=p.y-CH/2;
      var c=card(T2,L2,CWl,CH,on);c._sub=sub;c._fx='pop';items.push(c);
      var D3=54;tplBadge(i+1,T2-D3/2,L2+CWl-D3+10,D3,ED.badge,bi).forEach(function(o){o._sub=sub;o._fx='pop';items.push(o);});
      var h1=th(s.t,TS3,CWl-36),h2=s.d?6+th(s.d,DS3,CWl-36):0,ty=T2+(CH-h1-h2)/2+6;
      items.push({t:'t',text:applyDict(fixD(s.t)),top:ty,left:L2+18,width:CWl-36,size:TS3,weight:800,color:ED.ink,dir:'rtl',align:'center',_sub:sub,_fx:'pop'});
      if(s.d)items.push({t:'t',text:applyDict(fixD(s.d)),top:ty+h1+6,left:L2+18,width:CWl-36,size:DS3,weight:500,color:ED.mut,dir:'rtl',align:'center',_sub:sub,_fx:'pop'});
    });
  }
  if(sp.note){var NS=36,no=tx(sp.note,1112,NS,800,ED.goldT||a,'rtl','center');no._sub=n+2;no._fx='up';items.push(no);}
  return {bg:ED.bg,items:items.concat(edHead(sp.label),edFoot(page))};
}

/* evs — مقارنة نصية: ✖ يساراً (الشائع/الخطأ بالأحمر الهادئ)، و✔ يميناً (الصحيح بالتركوازي). الصفوف متقابلة.
   الحقول: label، title بـ [ ]، sub، a:{label,items[]} (اليسار، السلبي)، b:{label,items[]} (اليمين، الإيجابي)، note (خلاصة في إطار ذهبي) */
function tplVs(sp,idx,total,page){
  var a=edA(sp),hd=edTitle(sp,196,sp.tsize||78,a),items=hd.items,y0=hd.bottom+52,y1=sp.note?1060:1186;
  var A=sp.a||{},B=sp.b||{},LA=[].concat(A.items||[]).slice(0,5),LB=[].concat(B.items||[]).slice(0,5),n=Math.max(LA.length,LB.length,1);
  var CW=420,XR=990-CW,XL=90,neg=ED.neg||TPL.red,pos=ED.pos||TPL.teal,HS=40,S=40,MK=32,G=30,tw=CW-MK-20;
  function rowH(i,s){return Math.max(LA[i]?th(LA[i],s,tw):0,LB[i]?th(LB[i],s,tw):0);}
  function tot(s){var t=HS*1.32+34;for(var i=0;i<n;i++)t+=rowH(i,s)+(i?G:0);return t;}
  while(S>28&&tot(S)>y1-y0)S-=2;
  var y=y0+Math.max(0,(y1-y0-tot(S))*0.3);
  items.push({t:'r',top:y,left:539,width:2,height:tot(S),bg:ED.hair,_sub:1});
  [[B,XR,pos,true,LB],[A,XL,neg,false,LA]].forEach(function(c){
    var C=c[0],x=c[1],col=c[2],ok=c[3],L=c[4],lab=C.label||(ok?'الصحيح':'الشائع');
    items.push(mark(ok,y+6,x+CW-40,40,col));
    items.push({t:'t',text:applyDict(fixD(lab)),top:y,left:x,width:CW-56,size:HS,weight:900,color:col,dir:'rtl',align:'right',_sub:ok?2:1});
    items.push({t:'r',top:y+HS*1.32+14,left:x,width:CW,height:4,bg:col,_sub:ok?2:1});
  });
  var ry=y+HS*1.32+34;
  for(var i=0;i<n;i++){
    var h=rowH(i,S);
    if(LB[i]){items.push(mark(true,ry+6,XR+CW-MK,MK,pos));items.push({t:'t',text:applyDict(fixD(LB[i])),top:ry,left:XR,width:tw,size:S,weight:800,color:ED.ink,dir:'rtl',align:'right',_sub:3+i*2,_fx:'left'});}
    if(LA[i]){items.push(mark(false,ry+6,XL+CW-MK,MK,neg));items.push({t:'t',text:applyDict(fixD(LA[i])),top:ry,left:XL,width:tw,size:S,weight:600,color:ED.mut,dir:'rtl',align:'right',_sub:3+i*2,_fx:'left'});}
    ry+=h+G;
  }
  if(sp.note){var NS=36,nh=th(sp.note,NS,820)+40,nb=box(1186-nh,90,900,nh,'transparent',ED.goldT||TPL.gold);nb.bw=3;nb.rad=20;
    items.push(nb,edT(sp.note,1186-nh+20,NS,800,ED.ink,130,820,'center'));}
  return {bg:ED.bg,items:items.concat(edHead(sp.label),edFoot(page))};
}

ED_KINDS.ehero=tplHero;ED_KINDS.ecode=tplCode;ED_KINDS.ebridge=tplBridge;ED_KINDS.eflow=tplFlow;ED_KINDS.evs=tplVs;
/* كل أنواع e* (القديمة والجديدة) تمر عبر tone والتصحيحات */
Object.keys(ED_KINDS).forEach(function(k){var f=ED_KINDS[k];ED_KINDS[k]=function(sp,idx,total,page){return tplRun(sp,function(){return f(sp,idx,total,page);});};});

/* ===================== خط اليد (hand) ===================== */
/* مربع مرسوم باليد: أضلاع غير مستقيمة وتجاوز خفيف في الزاوية */
function hbox(top,left,w,h,seed){
  function j(k){return hrand(seed+'|'+k,5);}
  var p='M'+(6+j(1)).toFixed(1)+','+(7+j(2)).toFixed(1)+' Q'+(w/2).toFixed(1)+','+(3+j(3)).toFixed(1)+' '+(w-6+j(4)).toFixed(1)+','+(6+j(5)).toFixed(1)+
    ' Q'+(w-2+j(6)).toFixed(1)+','+(h/2).toFixed(1)+' '+(w-7+j(7)).toFixed(1)+','+(h-6+j(8)).toFixed(1)+
    ' Q'+(w/2).toFixed(1)+','+(h-2+j(9)).toFixed(1)+' '+(7+j(10)).toFixed(1)+','+(h-7+j(11)).toFixed(1)+
    ' Q'+(3+j(12)).toFixed(1)+','+(h/2).toFixed(1)+' '+(4+j(13)).toFixed(1)+','+(14+j(14)).toFixed(1);
  return svgc(top,left,w,h,'<path d="'+p+'"/>',PEN,4);
}
/* سهم يدوي منحنٍ من (x0,y0) إلى (x1,y1)، رأسه عند النهاية */
function harc(x0,y0,x1,y1,bend){
  var mx=(x0+x1)/2,my=(y0+y1)/2,dx=x1-x0,dy=y1-y0,L=Math.sqrt(dx*dx+dy*dy)||1,px=-dy/L,py=dx/L,cx=mx+px*bend,cy=my+py*bend;
  var tx_=x1-cx,ty_=y1-cy,tl=Math.sqrt(tx_*tx_+ty_*ty_)||1;tx_/=tl;ty_/=tl;
  var minX=Math.min(x0,x1,cx)-34,minY=Math.min(y0,y1,cy)-34,W=Math.max(x0,x1,cx)-minX+34,H=Math.max(y0,y1,cy)-minY+34;
  function P(x,y){return (x-minX).toFixed(1)+','+(y-minY).toFixed(1);}
  function head(sg){var c=Math.cos(0.5*sg),s=Math.sin(0.5*sg),vx=-(tx_*c-ty_*s),vy=-(tx_*s+ty_*c);return ' M'+P(x1,y1)+' L'+P(x1+vx*24,y1+vy*24);}
  return svgc(minY,minX,Math.ceil(W),Math.ceil(H),'<path d="M'+P(x0,y0)+' Q'+P(cx,cy)+' '+P(x1,y1)+head(1)+head(-1.15)+'"/>',PEN,4);
}
/* مقارنة بعمودين: ✖ يساراً للوهم، و✔ يميناً للحقيقة، وخط فاصل مرسوم باليد */
function handVs(sp,page){
  var Lf=sp.left||{},Rt=sp.right||{},li=[].concat(Lf.items||[]),ri=[].concat(Rt.items||[]),n=Math.max(li.length,ri.length,1);
  var CW=400,XR=590,XL=90,items=[];
  var out=fitStack(function(M){
    var bl=[],TS=Math.min(tplR(60,M),76),LS=Math.min(tplR(52,M),66),S=Math.min(tplR(46,M),60);
    if(sp.title)bl.push({h:hth(sp.title,TS,880),g:tplR(46,M),make:function(y){return [ht(sp.title,y,TS,PEN,'center',100,880,700)];}});
    var lh=Math.max(hth(Rt.label||'الحقيقة',LS,CW-70),hth(Lf.label||'الوهم',LS,CW-70));
    bl.push({h:lh+30,g:tplR(30,M),make:function(y){
      return [mark(true,y+6,XR+CW-52,48,PEN),ht(Rt.label||'الحقيقة',y,LS,PEN,'right',XR,CW-66,700),hline(y+lh+4,XR+20,CW-40),
              mark(false,y+6,XL+CW-52,48,PEN),ht(Lf.label||'الوهم',y,LS,PEN,'right',XL,CW-66,700),hline(y+lh+4,XL+20,CW-40)];}});
    for(var i=0;i<n;i++)(function(i){
      var h=Math.max(ri[i]?hth(ri[i],S,CW-20):0,li[i]?hth(li[i],S,CW-20):0);
      bl.push({h:h,g:tplR(30,M),make:function(y){var o=[];
        if(ri[i])o.push(ht(ri[i],y,S,PEN,'right',XR,CW-20,600));
        if(li[i])o.push(ht(li[i],y,S,PEN,'right',XL,CW-20,500));return o;}});
    })(i);
    return bl;
  },TOP+30,BOT,0.36);
  /* الخط الفاصل الرأسي من أول العنوانين إلى آخر سطر */
  var ys=out.filter(function(o){return o.t==='t'&&o.left!==100;}).map(function(o){return o.top;}),top=Math.min.apply(null,ys)-10,bot=Math.max.apply(null,ys)+90,vh=Math.max(60,bot-top);
  items.push(svgc(top,520,40,vh,'<path d="M20,2 C'+(26+hrand('v1',4))+','+(vh*0.3).toFixed(0)+' '+(13+hrand('v2',4))+','+(vh*0.62).toFixed(0)+' 21,'+(vh-2)+'"/>',PEN,4));
  return items.concat(out);
}
/* رسم تخطيطي: مربعات مرسومة باليد وأسهم يدوية. dir: row (من اليمين إلى اليسار، الافتراضي حتى 3) أو down */
function handSketch(sp,page){
  var st=(sp.steps||[]).map(function(s){return typeof s==='string'?s:(s.label||s.t||'');}).slice(0,4),n=st.length,L=[].concat(sp.lines||[]),dir=sp.dir||(n<=3?'row':'down');
  return fitStack(function(M){
    var bl=[],TS=Math.min(tplR(58,M),76),BS=Math.min(tplR(42,M),50);
    L.forEach(function(t,i){var S=(sp.sizes&&sp.sizes[i])||TS;bl.push({h:hth(t,S,880),g:tplR(18,M),make:function(y){return [ht(t,y,S,PEN,'center',100,880,i===0?700:500)];}});});
    if(n&&dir==='row'){
      var AG=90,bw=(900-(n-1)*AG)/n,bh=0;st.forEach(function(t){bh=Math.max(bh,hth(t,BS,bw-36)+64);});bh=Math.max(bh,150);
      bl.push({h:bh+40,g:tplR(40,M),make:function(y){var o=[];
        st.forEach(function(t,i){var x=990-(i+1)*bw-i*AG;o.push(hbox(y+20,x,bw,bh,'s'+i+t));
          o.push(ht(t,y+20+(bh-hth(t,BS,bw-36))/2,BS,PEN,'center',x+18,bw-36,600));
          if(i<n-1)o.push(harc(x-8,y+20+bh*0.42,x-AG+8,y+20+bh*0.42+hrand('a'+i,10),-26));});
        return o;}});
    }else if(n){
      var bw2=560,bh2=0,AG2=96;st.forEach(function(t){bh2=Math.max(bh2,hth(t,BS,bw2-40)+54);});bh2=Math.max(bh2,112);
      bl.push({h:n*bh2+(n-1)*AG2,g:tplR(40,M),make:function(y){var o=[],x=540-bw2/2;
        st.forEach(function(t,i){var yy=y+i*(bh2+AG2);o.push(hbox(yy,x,bw2,bh2,'d'+i+t),ht(t,yy+(bh2-hth(t,BS,bw2-40))/2,BS,PEN,'center',x+20,bw2-40,600));
          if(i<n-1)o.push(harc(540+hrand('x'+i,12),yy+bh2+10,540+hrand('y'+i,12),yy+bh2+AG2-10,22));});
        return o;}});
    }
    if(sp.note)bl.push({h:hth(sp.note,BS,880)+30,make:function(y){return [ht(sp.note,y,BS,PEN,'center',100,880,700),hline(y+hth(sp.note,BS,880)+6,300,480)];}});
    return bl;
  },TOP+20,BOT,0.38);
}
var _tplNote0=noteItems;
noteItems=function(sp,idx,total,page){
  var r;
  if(sp.mode==='compare'&&(sp.left||sp.right))r=handVs(sp,page).concat([foot(PEN_F),ptag(page,PEN_F)]);
  else if(sp.mode==='sketch')r=handSketch(sp,page).concat([foot(PEN_F),ptag(page,PEN_F)]);
  else r=_tplNote0(sp,idx,total,page);
  r.forEach(function(o){if(o.t==='t'&&!o.hlc)o.hlc=PEN;});/* ما بين [ ] يبقى بالقلم الأزرق، لا برتقالياً */
  return r;
};
/* شريحة الدعوة بخط اليد (الجلد hand): عنوان، «اكتب في التعليقات»، الكلمة داخل دائرة يدوية، وسهم */
function handCta(sp,idx,total,page){
  var T=tplClean(sp.title).replace(/[\[\]]/g,''),kw=sp.keyword||'',big=kw?'«'+kw+'»':(sp.big||'احفظها');
  var items=fitStack(function(M){
    var bl=[],TS=Math.min(tplR(62,M),80),S=Math.min(tplR(44,M),54),KS=Math.min(tplR(104,M),140);
    while(KS>60&&mw(big,KS)>620)KS-=6;
    if(T)bl.push({h:hth(T,TS,880),g:tplR(40,M),make:function(y){return [ht(T,y,TS,PEN,'center',100,880,700)];}});
    var top=kw?'اكتب في التعليقات':(sp.top||'');
    if(top)bl.push({h:hth(top,S,880),g:tplR(10,M),make:function(y){return [ht(top,y,S,PEN,'center',100,880,500)];}});
    var eh=Math.round(KS*1.32+110);
    bl.push({h:eh,g:tplR(16,M),make:function(y){var ew=Math.min(860,Math.round(mw(big,KS))+200);
      return [svgc(y,540-ew/2,ew,eh,'<ellipse cx="'+ew/2+'" cy="'+eh/2+'" rx="'+(ew/2-8)+'" ry="'+(eh/2-8)+'" transform="rotate(-2 '+ew/2+' '+eh/2+')"/><ellipse cx="'+ew/2+'" cy="'+(eh/2+3)+'" rx="'+(ew/2-16)+'" ry="'+(eh/2-12)+'" transform="rotate(1.5 '+ew/2+' '+eh/2+')"/>',PEN,4),
        Object.assign(ht(big,y+(eh-KS*1.32)/2,KS,PEN,'center',100,880,700),{_fx:'pop',_sub:1})];}});
    var aft=kw?(sp.after||'وتصلك رسالة خاصة مكتوبة'):(sp.after||'');
    if(aft){bl.push({h:90,g:tplR(10,M),make:function(y){return [harc(540,y+6,540+hrand('cta',14),y+84,18)];}});
      bl.push({h:hth(aft,S,880),g:tplR(24,M),make:function(y){return [ht(aft,y,S,PEN,'center',100,880,500)];}});}
    [].concat(sp.lines||[]).slice(0,2).forEach(function(t){var S2=Math.min(tplR(36,M),44);bl.push({h:hth(t,S2,860),g:tplR(10,M),make:function(y){return [ht(t,y,S2,PEN_F,'center',110,860,500)];}});});
    return bl;
  },TOP+10,BOT+20,0.36);
  items.forEach(function(o){if(o.t==='t')o.hlc=PEN;});
  return {bg:PAPER,items:items.concat([foot(PEN_F),ptag(page,PEN_F)])};
}
var _tplCta0=edCta;
edCta=function(sp,idx,total,page){
  if(TPL.skin==='hand')return handCta(sp,idx,total,page);
  return tplRun(sp,function(){return _tplCta0(sp,idx,total,page);});
};

/* ===================== Signature: الشريحة الثابتة الإلزامية =====================
   خلفية bgLight، وصورة المدرب (BRAND_AVATAR) في دائرة أعلى اليمين (180px بإطار navy رفيع)، والعنوان، والاسم والمعرّف، ثم المنتجات (offers) بألوانها.
   كل ذلك من brand.js. الروابط يساراً (LTR). تُرسم هكذا في كل القوالب (حتى خط اليد). */
/* عنوان الشريحة: signatureTitle من brand.js، وإن كان فارغاً (أو نص المثال القديم) فمجال المدرب، ثم اسم علامته، ثم اسمه */
var TPL_SIG_PLACEHOLDERS=['عنوان شريحة التعريف الختامية','مجالك','اسم علامتك'];
function tplSigClean(t){t=String(t==null?'':t).trim();if(!t)return '';
  for(var i=0;i<TPL_SIG_PLACEHOLDERS.length;i++)if(t===TPL_SIG_PLACEHOLDERS[i]||t.indexOf(TPL_SIG_PLACEHOLDERS[i]+' (')===0)return '';
  return t;}
function tplSigTitle(){return tplSigClean(BR.signatureTitle)||tplSigClean(BR.field)||tplSigClean(BR.brandName)||String(BR.name||'').trim()||'اسمك هنا';}
var _tplSig0=sig;
sig=function(){
  var BGs=TPC.light,INKs='#1F2328',MUTs='#5A5F67',HAIRs=TPC.lightH,NV=TPC.navy;
  var nm=BR.name||'اسمك هنا',ttl=tplSigTitle(),items=[];
  var P=180,PT=90,PL=990-P;
  items.push(pho(PT,PL,P),svgc(PT,PL,P,P,'<circle cx="'+P/2+'" cy="'+P/2+'" r="'+(P/2-1.5)+'"/>',NV,3));
  var TW=PL-40-90,TS=58;while(TS>44&&est(ttl,TS,TW)>2)TS-=2;
  var t1=th(ttl,TS,TW),NS=30,blk=t1+14+NS*1.32,ty=PT+Math.max(0,(P-blk)/2);
  var o1=tx(ttl,ty,TS,900,NV);o1.left=90;o1.width=TW;o1.font='Tajawal';items.push(o1);
  var o2=tx(nm+' — ⁦'+HANDLE+'⁩',ty+t1+14,NS,700,MUTs);o2.left=90;o2.width=TW;o2.font='Tajawal';items.push(o2);
  var offs=(BR.offers||[]).slice(0,3),cols=[{c:TPC.orange,t:TPC.orangeT},{c:TPC.teal,t:TPC.teal},{c:TPC.gold,t:TPC.goldT}],AC={orange:0,teal:1,gold:2};
  var y=PT+P+50,GAPc=24,CH=Math.floor((1230-y-GAPc*(offs.length-1))/Math.max(1,offs.length));
  offs.forEach(function(o,k){
    var C=cols[AC[o.accent]!=null?AC[o.accent]:k],nmF=String(o.name||'').replace(/"([^"]+)"/g,'«$1»'),parts=nmF.split(/\s+[—–-]\s+/),main=parts[0],meta=parts.slice(1).join(' — ');
    var cd=box(y,90,900,CH,'#FFFFFF',HAIRs);cd.bw=2;cd.rad=22;items.push(cd);
    items.push({t:'r',top:y+26,left:990-28,width:8,height:CH-52,bg:C.c});
    var IX=130,IW=990-44-IX,LS=30,MS=46;while(MS>34&&est(main,MS,IW)>1)MS-=2;
    var yy=y+Math.max(22,(CH-(LS*1.32+8+MS*1.32+14+34*1.32))/2);
    var l=tx(o.label||'',yy,LS,600,MUTs);l.left=IX;l.width=IW;l.font='Tajawal';items.push(l);yy+=LS*1.32+8;
    var m=tx(main,yy,MS,900,C.t);m.left=IX;m.width=IW;m.font='Tajawal';items.push(m);yy+=MS*1.32+14;
    if(meta){var ms=30,mwid=Math.round(mw(meta,ms)+ms*1.4),mh=Math.round(ms*1.75),mb=box(yy,990-44-mwid,mwid,mh,'transparent',C.c);mb.bw=2.5;mb.rad=mh/2;
      var mt=tx(meta,yy+(mh-ms*1.32)/2,ms,800,C.t,'rtl','center');mt.left=990-44-mwid;mt.width=mwid;mt.font='Tajawal';items.push(mb,mt);}
    var u=tx(o.url||'',yy+6,32,700,INKs,'ltr','left');u.left=IX;u.width=520;u.font='Tajawal';items.push(u);
    y+=CH+GAPc;
  });
  return {bg:BGs,items:items};
};
