# -*- coding: utf-8 -*-
"""🕵️ «انسخ هذا الستايل» للكاروسيل — reference/style-copy.md

الطريقة مأخوذة من «انسخ هالستايل» في بلقن الفيديو عند ماجد الزعابي، ومكيّفة لشرائح الكاروسيل:
مرجع ← قياس بالأرقام (الألوان، الداكن/الفاتح، الهوامش، الكثافة، الصور، المحاذاة) ← لوحة شرائح تراها عين Claude
← مسودة بمفردات الاستوديو فقط ← حفظ بعد فحص ← معاينة قبل/بعد على كاروسيل من عندنا ← رأي المستخدم.

الاستعمال من مجلد studio:
  python3 tools/steal_style.py <مجلد صور | صور… | urls.txt | رابط> [--cookies chrome]
      يقيس ويطبع ويكتب analysis.json وdraft.json وsheet.jpg في ~/.carousel-engine/steal/<slug>/
  python3 tools/steal_style.py --save <draft.json>      يفحص على المفردات ويحفظ studio/styles/<id>.json ويبني user-styles.js
  python3 tools/steal_style.py --preview <id> [--from <slug>] [--on <معرّف كاروسيل>] [--video]
      يرسم كاروسيلاً من day.js بالستايل، ويصنع لوحة مقارنة: المرجع فوق وكاروسيلنا تحت
  python3 tools/steal_style.py --flow <id>   موجز الكاتب: تسلسل الأفكار المحفوظ مع الستايل
  python3 tools/steal_style.py --list   ·   --rm <id>   ·   --vocab

القاعدة: الستايل المحفوظ مفردات + أرقام + بنية تسلسل الأفكار، لا نسخة. اللهجة والنبرة تبقى من writing-method.md. لا صور المرجع ولا كلامه ولا شعاره ولا اسم صاحبه في id أو name.
"""
import sys, os, re, json, glob, shutil, hashlib, subprocess, tempfile, urllib.request
from PIL import Image, ImageDraw, ImageOps

STUDIO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ROOT = os.path.dirname(STUDIO)
HOME = os.path.join(os.path.expanduser('~'), '.carousel-engine')
STEAL = os.path.join(HOME, 'steal')
STYLES = os.path.join(STUDIO, 'styles')
BUNDLE = os.path.join(STUDIO, 'user-styles.js')
IMG_EXT = ('.jpg', '.jpeg', '.png', '.webp')
VID_EXT = ('.mp4', '.mov', '.webm', '.m4v')
LEGACY = ('cream', 'sage', 'sand', 'news')

# تسلسل الأفكار (9 ديسمبر 2026): ننسخ طريقة طرح الفكرة وبناء القصة أو الاستراتيجية أو العرض، لا اللهجة ولا الكلام.
# اللهجة والنبرة تبقى من reference/writing-method.md دائماً.
FLOW = {
    'hook': ['question', 'myth', 'number', 'story', 'promise', 'contrast', 'warning', 'confession', 'list'],
    'arc': ['problem-solution', 'myth-bust', 'journey', 'listicle', 'case-study', 'before-after', 'framework', 'offer', 'story', 'comparison', 'mistakes'],
    'order': ['escalating', 'chronological', 'numbered', 'parallel', 'zoom-in'],
    'roles': ['hook', 'problem', 'stakes', 'myth', 'belief', 'case', 'proof', 'step', 'example', 'contrast', 'turn', 'objection', 'reveal', 'summary', 'offer', 'story', 'cta'],
    'cta': ['comment-keyword', 'save', 'share', 'follow', 'dm', 'question', 'none'],
}
FLOW_HELP = {
    'hook': 'سؤال القارئ · اعتقاد خاطئ · رقم · قصة · وعد · تناقض · تحذير · اعتراف · قائمة',
    'arc': 'مشكلة←حل · هدم اعتقاد · رحلة · قائمة · دراسة حالة · قبل/بعد · إطار عمل · عرض · قصة · مقارنة · أخطاء',
    'order': 'تصاعدي · زمني · مرقّم · متوازٍ (نفس الإطار) · من العام إلى الدقيق',
}

# يُلصق في كروم بعد فتح منشور الكاروسيل والمرور على كل شرائحه (زر التالي) ← يعطي روابط الصور سطراً سطراً
IG_SNIPPET = ("[...new Set([...document.querySelectorAll('article img, main img, div[role=dialog] img')]"
              ".filter(i=>i.naturalWidth>=500&&!/s150x150|profile/.test(i.src))"
              ".map(i=>{const s=(i.srcset||'').split(',').map(x=>x.trim().split(' ')).filter(x=>x[0])"
              ".sort((a,b)=>parseInt(b[1])-parseInt(a[1]));return s.length?s[0][0]:i.src}))].join('\\n')")

# كاروسيل عيّنة (محتوى توضيحي من عندنا) للمعاينة حين لا يوجد في day.js كاروسيل بأنواع الشرائح التحريرية
# رسوم داخلية تحت نص الشريحة ("fig" في الشريحة)، وعيّنة لكل رسم للمعاينة
SAMPLE_FIG = {
    # 9 ديسمبر 2026: المشاهد المتحركة (motion/carousel-scenes.js). الخطوة في الستايل تحمل "scene": "<الاسم>"
    'scene_road': {'title': 'ثلاثة أشياء تتسابق [على مكانك]', 'lines': ['والسؤال: أين تقف أنت؟'], 'fig': {'type': 'scene', 'name': 'road', 'goal': 'الهدف', 'you': 'أنت'}},
    'scene_neon': {'title': 'أطفئ ما [يشتّتك]', 'lines': ['وارجع إلى من تتابعهم فقط.'], 'fig': {'type': 'scene', 'name': 'neon', 'text': 'أطفئ', 'word': 'الاقتراحات'}},
    'scene_phone': {'title': 'زر واحد [يغيّر ما تراه]', 'lines': ['من اقتراحات الخوارزمية إلى ترتيب زمني.'], 'fig': {'type': 'scene', 'name': 'phone'}},
    'scene_scan': {'title': 'الرقم الذي [يكشف الثغرات]', 'lines': ['كل نقطة فيه سؤال لم تجب عنه بعد.'], 'fig': {'type': 'scene', 'name': 'scan', 'num': '38%'}},
    'scene_grid': {'title': 'مدرّب واحد غطّى [8 فرق]', 'lines': ['في 12 يوماً بدل شهور.'], 'fig': {'type': 'scene', 'name': 'grid', 'n': 8, 'days': 12}},
    'scene_iso': {'title': 'تراجع وتصلح [وتوافق]', 'lines': ['وأنت لا تلمس شيئاً.'], 'fig': {'type': 'scene', 'name': 'iso'}},
    'scene_conveyor': {'title': 'ثلاث أدوات [على خط واحد]', 'lines': ['كل ورقة تمر عليها بالترتيب.'], 'fig': {'type': 'scene', 'name': 'conveyor'}},
    'scene_sorter': {'title': 'ما للأداة [وما لك]', 'lines': ['المتكرر لها، والحساس لك.'], 'fig': {'type': 'scene', 'name': 'sorter'}},
    'tiles': {'title': 'كل ما تنشره [من نوع واحد]', 'lines': ['فيستفيد الناس منك ويبقون بعيدين عنك.'], 'fig': {'type': 'tiles', 'items': ['5 نصائح', 'طريقة', '3 خطوات', 'طريقة', '5 نصائح', '3 خطوات']}},
    'eq': {'title': 'أضف نفسك [إلى المعلومة]', 'lines': ['فيهتم الناس بك مع ما تقدّمه.'], 'fig': {'type': 'eq', 'items': ['المعلومة', 'أنت', 'منشورك']}},
    'check': {'title': 'النصيحة تجلب [المشاهدات]', 'lines': ['أما الثقة فلا تأتي معها وحدها.'], 'fig': {'type': 'check', 'box': 'كيف تفعل كذا', 'items': [{'t': 'مشاهدات'}, {'t': 'حفظ'}, {'t': 'متابعون'}, {'t': 'ثقة', 'on': False}]}},
    'fromto': {'title': 'مثلاً:', 'lines': ['«كنت أظن ___، واليوم أفعل ___.»'], 'fig': {'type': 'fromto', 'a': 'كنت أظن…', 'b': 'اليوم', 'mid': '6 أشهر'}},
    'ring': {'title': 'افتح لهم [ملاحظاتك]', 'lines': ['وقراراتك وأين أخطأت وماذا كانت النتيجة.'], 'fig': {'type': 'ring', 'value': '20', 'unit': 'دقيقة', 'items': ['ملاحظاتك', 'قراراتك', 'أين أخطأت', 'النتيجة']}},
    'stages': {'title': 'اعرض [كيف تشتغل]', 'lines': ['النتيجة وحدها لا تكفي.'], 'fig': {'type': 'stages', 'label': 'ما تعرضه الآن', 'items': ['مسودة', 'ملاحظات', 'تعديل'], 'result': 'النتيجة', 'note': 'ما يراه الناس عادة'}},
    'probsol': {'title': 'احكِ المشكلة [قبل الحل]', 'lines': ['صفها بالتفصيل حتى يقول القارئ: «هذا أنا».'], 'fig': {'type': 'probsol', 'items': ['المشكلة', 'الحل'], 'stamp': 'هذا أنا!'}},
    'phone': {'title': 'بدل اقتراحات الخوارزمية', 'pill': 'من تتابعهم فقط', 'lines': ['بالترتيب الزمني في الرئيسية'], 'fig': {'type': 'phone'}},
    'grid': {'title': 'مدرّب واحد غطّى 8 فرق', 'pill': '12 يوم', 'lines': ['بدل شهور مع فريق أكبر'], 'fig': {'type': 'grid', 'n': 8, 'days': 12}},
    'cards3': {'title': '3 أدوات [بين يديك]', 'fig': {'type': 'cards3', 'items': [{'t': 'الأولى', 'd': 'للكتابة'}, {'t': 'الثانية', 'd': 'للتصميم'}, {'t': 'الثالثة', 'd': 'للنشر'}]}},
    'line': {'title': 'طلبك يمرّ على ثلاث مراحل', 'pill': '3 مراحل', 'lines': ['مراجعة ثم إصلاح ثم موافقة'], 'fig': {'type': 'line'}},
    'sort': {'title': 'قاعدة واحدة تفرز العمل', 'pill': 'ملف القواعد', 'lines': ['الروتيني للأداة، والحساس لك'], 'fig': {'type': 'sort', 'items': ['لك', 'للأداة']}},
    'ui': {'no': '01', 'title': '[التحقق بخطوتين]: من الإعدادات فعّله، ثم فعّل تنبيه أي محاولة دخول', 'fig': {'type': 'ui', 'title': 'التحقق بخطوتين', 'rows': [{'t': 'طرق إضافية', 'd': 'رموز احتياطية', 'ic': 'lock', 'end': 'chev'}, {'t': 'تنبيهات الدخول', 'd': 'يصلك تنبيه عند أي محاولة', 'ic': 'bell', 'end': 'toggle'}], 'paper': 'grid'}},
    'bars2': {'title': 'تسليم [المحتوى]', 'ticon': 'laptop', 'fig': {'type': 'bars2', 'a': 'مجلد مشترك', 'b': 'منصة دورات', 'ia': 'notes', 'ib': 'layers'}},
    'oldnew': {'title': 'اترك الرد [السريع على كل سؤال]', 'fig': {'type': 'oldnew', 'a': 'تجيب كل سائل في الخاص، وتعيد الشرح نفسه عشرين مرة.', 'b': 'اجمع الأسئلة المتكررة، وأجب عنها في منشور واحد ترسله لكل من يسأل.', 'ia': 'note', 'ib': 'notes'}},
    'vsbar': {'title': 'التدريب القديم', 'fig': {'type': 'vsbar', 't': 'مقابل', 'b': 'التدريب الجديد', 'ia': 'cal', 'ib': 'layers'}},
    'kwbox': {'title': 'جهّزت لك قالب المقارنة كاملاً', 'lines': ['فيه الخطوات وأمثلة جاهزة من مجالك.'], 'fig': {'type': 'kwbox', 'kw': 'قالب', 'pre': 'اكتب', 'post': 'وأرسله لك في الخاص'}},
    'pillbtn': {'kicker': 'مثال توضيحي', 'hero': 'أول برنامج بنيته أخذ مني [ثلاثة أشهر]', 'sub': 'والمشكلة لم تكن في خبرتي', 'fig': {'type': 'pillbtn', 't': 'ولم يشترِه أحد'}},
    'choice': {'label': 'لكن انتبه', 'title': 'الأداة [لا تعرف خبرتك]', 'lines': ['من يعرف الخطوات الصحيحة يصل أسرع.'], 'fig': {'type': 'choice', 'a': 'أنت تقود', 'b': 'وهي تساعد'}},
    'chips': {'title': 'المنتج الرقمي [لا يعني دورة فقط]', 'lines': ['بل هو:'], 'fig': {'type': 'chips', 'items': ['دورة قصيرة', 'أداة', 'ملف عملي', 'قوالب جاهزة']}},
    'flowline': {'label': 'واليوم الطريق أسهل', 'title': 'الذكاء الاصطناعي [يساعدك]', 'lines': ['ما كان يأخذ أشهراً صار أقصر بكثير.'], 'fig': {'type': 'flowline', 'items': ['يستخرج ما في رأسك', 'يرتّبه', 'يجمعه في منتج']}},
    'compass': {'title': 'معك [«بوصلة»] لا تتركك أمام صفحة فارغة', 'lines': ['تفهم خبرتك، وتقترح الفكرة المناسبة،', 'وتبني معك الخطوة التالية.'], 'fig': {'type': 'compass'}},
    'sticker': {'title': 'حسابات كثيرة [تُقيَّد مؤخراً].. لحماية حسابك اتبع هذه الخطوات:', 'fig': {'type': 'sticker', 'stamp': 'مهم'}},
    'collage': {'title': 'سأنشر قريباً [كيف تحمي] حسابك كاملاً', 'fig': {'type': 'collage', 'title': 'مركز الحسابات', 'rows': [{'t': 'الحساب', 'd': 'كلمة المرور والأمان', 'ic': 'dotc', 'end': 'chev'}, {'t': 'الدخول والأمان', 'd': 'التحقق والدخول المحفوظ', 'ic': 'lock', 'end': 'chev'}]}},
    'branches': {'title': 'المنشور الذي [يصل بعيداً] فيه', 'fig': {'type': 'branches', 'items': ['مشكلة يعرفها القارئ', 'زاوية جديدة', 'هوك محدد', 'سبب ليكمل', 'خلاصة تستحق الحفظ', 'سبب ليرسله']}},
    'week': {'title': 'ابدأ [بالقصص]', 'lines': ['مرة في الأسبوع احكِ موقفاً واحداً.'], 'fig': {'type': 'week', 'on': 3, 'label': 'قصة', 'opts': ['خطأ وقعت فيه', 'درس فهمته متأخراً', 'رأي غيّرته']}},
}

SAMPLE = {'id': 'style-sample', 'look': 'ed', 'title': 'عيّنة الستايل', 'action': 'save', 'alt': 'عيّنة', 'caption': 'عيّنة', 'slides': [
    {'kind': 'ehero', 'kicker': 'مثال توضيحي', 'hero': 'منشور واحد واضح\n[أفضل من خمسة]', 'sub': 'ما يحدث حين تقول فكرة واحدة في كل شريحة', 'anim': True},
    {'kind': 'ephoto', 'opt': 1, 'hero': 'توقّف عن نشر\n[النصائح وحدها]', 'sub': 'مثال توضيحي'},
    {'kind': 'edef', 'label': 'المشكلة', 'title': 'كل شيء [في شريحة واحدة]', 'lines': ['تكتب الفكرة وأسبابها وأمثلتها معاً.', 'فيمرّ القارئ ولا يتذكر شيئاً.'], 'example': 'شريحة فيها سبعة أسطر وثلاث نقاط وصورة.', 'exLabel': 'مثال'},
    {'kind': 'estat', 'numStyle': 'depth', 'kicker': 'مثال توضيحي', 'value': '90%', 'unit': 'يتوقفون', 'title': 'عند [سطر واحد]', 'lines': ['من يقرأ الغلاف يقرّر في ثانية']},
    {'kind': 'estat', 'kicker': 'الحساب بسيط', 'value': '3', 'unit': 'ثوانٍ', 'title': 'قبل أن [يقرّر القارئ]', 'lines': ['إما يتوقف عند الشريحة', 'أو يكمل التمرير.'], 'anim': True},
    {'kind': 'erows', 'label': 'الطريقة', 'title': 'ثلاث خطوات [للوضوح]', 'sub': 'مثال توضيحي', 'items': [{'t': 'فكرة واحدة', 'd': 'جملة تقولها بصوت عالٍ'}, {'t': 'سطر يشرحها', 'd': 'لا أكثر من سطرين'}, {'t': 'مثال واحد', 'd': 'من مجالك أنت'}], 'anim': True},
    {'kind': 'evs', 'label': 'الفرق', 'title': 'المزدحمة [والواضحة]', 'a': {'label': 'المزدحمة', 'items': ['سبع أفكار', 'خط صغير', 'تُنسى']}, 'b': {'label': 'الواضحة', 'items': ['فكرة واحدة', 'عنوان كبير', 'تُحفظ']}, 'anim': True},
    {'kind': 'equote', 'label': 'الخلاصة', 'text': 'القارئ لا يحفظ [كل ما تقول]\nيحفظ فكرة واحدة', 'sub': 'فاختر الفكرة قبل أن تكتب'},
    {'kind': 'cta', 'title': 'احفظه [لمنشورك القادم]', 'lines': ['وجرّب فكرة واحدة في كل شريحة']},
]}


def log(*a):
    print(*a, flush=True)


# ───────────────────────── أدوات الألوان ─────────────────────────
def hx(c):
    return '#%02X%02X%02X' % tuple(int(round(v)) for v in c[:3])


def brand_colors():
    '''ألوان المدرب من studio/brand.js: الستايل المنسوخ يأخذ تصميم المرجع بألوان البراند (قاعدة 9 ديسمبر 2026)'''
    try:
        t = open(os.path.join(STUDIO, 'brand.js'), encoding='utf-8').read()
        return {k: v for k, v in (json.loads(t[t.index('{'):t.rindex('}') + 1]).get('colors') or {}).items() if re.match(r'^#[0-9A-Fa-f]{6}$', str(v))}
    except Exception:
        return {}


BRANDC = brand_colors()


def rgbof(h):
    if str(h).startswith('brand.'):
        h = BRANDC.get(h[6:], '#888888')
    h = h.lstrip('#')
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def lum(c):
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]


def sat(c):
    return (max(c[:3]) - min(c[:3])) / 255.0


def dist(a, b):
    return sum((x - y) ** 2 for x, y in zip(a[:3], b[:3])) ** 0.5


def mix(a, b, t):
    return tuple(a[i] + (b[i] - a[i]) * t for i in range(3))


def rel_lum(c):
    v = []
    for x in c[:3]:
        x = x / 255.0
        v.append(x / 12.92 if x <= 0.03928 else ((x + 0.055) / 1.055) ** 2.4)
    return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]


def contrast(a, b):
    la, lb = sorted([rel_lum(a), rel_lum(b)], reverse=True)
    return (la + 0.05) / (lb + 0.05)


# ───────────────────────── جلب المرجع ─────────────────────────
def slug_of(src):
    for pat in (r'instagram\.com/(?:p|reel|reels|tv)/([\w-]+)', r'tiktok\.com/.*/(?:photo|video)/(\d+)', r'linkedin\.com/.*?(\d{10,})'):
        m = re.search(pat, src)
        if m:
            return m.group(1)
    if os.path.exists(src):
        return re.sub(r'[^\w-]', '_', os.path.splitext(os.path.basename(os.path.normpath(src)))[0])[:40] or 'ref'
    return hashlib.sha1(src.encode()).hexdigest()[:10]


def download(url, dst):
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 (Macintosh) carousel-style-copy'})
    with urllib.request.urlopen(req, timeout=40) as r, open(dst, 'wb') as f:
        f.write(r.read())


def fetch(srcs, out, cookies=None):
    """يجمع صور الشرائح في out/src/01.jpg… بالترتيب. كل أداة تُجرَّب مرة واحدة، والفشل يوقف برسالة واضحة."""
    sd = os.path.join(out, 'src')
    if os.path.isdir(sd) and len(os.listdir(sd)) >= 2:
        return sorted(glob.glob(os.path.join(sd, '*')))
    shutil.rmtree(sd, ignore_errors=True)
    os.makedirs(sd)
    dl = os.path.join(out, 'dl')
    shutil.rmtree(dl, ignore_errors=True)
    os.makedirs(dl)
    files = []
    for s in srcs:
        if os.path.isdir(s):
            by = {}
            for f in sorted(glob.glob(os.path.join(s, '*'))):
                st, ext = os.path.splitext(os.path.basename(f))
                if ext.lower() in VID_EXT or (ext.lower() in IMG_EXT and st not in by):
                    by[st] = f
            files += [by[k] for k in sorted(by)]
        elif os.path.isfile(s) and s.lower().endswith(VID_EXT):
            files.append(s)
        elif os.path.isfile(s) and s.lower().endswith('.txt'):
            urls = [u.strip() for u in open(s, encoding='utf-8') if u.strip().startswith('http')]
            for u in urls:
                d = os.path.join(dl, '%03d.jpg' % (len(os.listdir(dl)) + 1))
                download(u, d)
                files.append(d)
        elif os.path.isfile(s) and s.lower().endswith(IMG_EXT):
            files.append(s)
        elif s.startswith('http') and re.search(r'\.(jpe?g|png|webp)(\?|$)', s, re.I):
            d = os.path.join(dl, '%03d.jpg' % (len(os.listdir(dl)) + 1))
            download(s, d)
            files.append(d)
        elif s.startswith('http'):
            errs = []
            for tool in (['gallery-dl', '-D', dl, '--filename', '{num:>03}.{extension}'], ['yt-dlp', '-o', os.path.join(dl, '%(autonumber)03d.%(ext)s')]):
                if not shutil.which(tool[0]):
                    errs.append('%s غير مثبت' % tool[0])
                    continue
                cmd = tool + (['--cookies-from-browser', cookies] if cookies else []) + [s]
                r = subprocess.run(cmd, capture_output=True, text=True)
                got = sorted(os.path.join(dl, f) for f in os.listdir(dl) if f.lower().endswith(IMG_EXT + VID_EXT))
                if len(got) >= 2:
                    files += got
                    break
                errs.append('%s: %s' % (tool[0], ((r.stderr or r.stdout).strip().splitlines() or ['?'])[-1][:200]))
            else:
                raise SystemExit('❌ ما قدرت أنزّل شرائح الكاروسيل:\n  ' + '\n  '.join(errs) +
                                 '\n  البديل (reference/style-copy.md §1): افتح المنشور في كروم المستخدم عبر Claude in Chrome، مرّ على كل الشرائح بزر التالي،'
                                 '\n  ثم شغّل هذا في الصفحة واحفظ الناتج في urls.txt وأعد الأمر به:\n  ' + IG_SNIPPET +
                                 '\n  أو صوّر الشرائح وضعها في مجلد وأعطني المجلد.')
    vd = os.path.join(out, 'video')
    shutil.rmtree(vd, ignore_errors=True)
    for i, f in enumerate(files, 1):
        ext = os.path.splitext(f)[1].lower()
        if ext in VID_EXT:
            # شريحة فيديو: تُحفظ كما هي لتحليل حركتها، وصورتها في src هي آخر إطار (غالباً = أول إطار، وهو الصورة المصغّرة)
            os.makedirs(vd, exist_ok=True)
            shutil.copyfile(f, os.path.join(vd, '%02d%s' % (i, ext)))
            subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-sseof', '-0.1', '-i', f, '-frames:v', '1', os.path.join(sd, '%02d.png' % i)], check=True)
        else:
            shutil.copyfile(f, os.path.join(sd, '%02d%s' % (i, ext)))
    got = sorted(f for f in glob.glob(os.path.join(sd, '*')) if f.lower().endswith(IMG_EXT))
    if not got:
        raise SystemExit('❌ لا صور في المرجع. أعطني مجلد صور الشرائح أو ملف urls.txt أو رابط المنشور.')
    return got


# ───────────────────────── القياس ─────────────────────────
def analyse_slide(path):
    import numpy as np
    im = Image.open(path).convert('RGB')
    W0, H0 = im.size
    w = 540
    h = int(w * H0 / W0)
    A = np.asarray(im.resize((w, h), Image.LANCZOS)).astype(np.int32)
    # الخلفية: الأكثر تكراراً على الحواف
    e = np.concatenate([A[:3].reshape(-1, 3), A[-3:].reshape(-1, 3), A[:, :3].reshape(-1, 3), A[:, -3:].reshape(-1, 3)])
    keys = (e[:, 0] >> 3) * 1024 + (e[:, 1] >> 3) * 32 + (e[:, 2] >> 3)
    u, c = np.unique(keys, return_counts=True)
    near = e[keys == u[c.argmax()]]
    bg = tuple(float(v) for v in near.mean(0))
    bg_noise = float(np.abs(near - near.mean(0)).sum(1).mean())
    D = np.sqrt(((A - np.array(bg)) ** 2).sum(2))
    M = D > 42
    rows, cols = M.sum(1), M.sum(0)
    cov = float(M.mean())
    rr, cc = np.where(rows > w * 0.006)[0], np.where(cols > h * 0.006)[0]
    margins = {'top': round(rr[0] / h, 3) if len(rr) else None, 'bottom': round(1 - rr[-1] / h, 3) if len(rr) else None,
               'left': round(cc[0] / w, 3) if len(cc) else None, 'right': round(1 - cc[-1] / w, 3) if len(cc) else None}
    blocks, gap = 0, h
    for y in range(h):
        if rows[y] > w * 0.02:
            if gap > h * 0.025:
                blocks += 1
            gap = 0
        else:
            gap += 1
    mass = float((np.arange(h) * rows).sum() / max(1, rows.sum()))
    xmass = float((np.arange(w) * cols).sum() / max(1, cols.sum()))
    rights, lefts = [], []
    for y in range(0, h, 3):
        xs = np.where(M[y])[0]
        if len(xs) > w * 0.04:
            rights.append(xs[-1])
            lefts.append(xs[0])
    sr = float(np.std(rights)) if len(rights) > 2 else 99
    sl = float(np.std(lefts)) if len(lefts) > 2 else 99
    align = 'right' if sr < sl * 0.6 else 'left' if sl < sr * 0.6 else 'center'
    # بكسلات «صلبة» (داخل الحرف أو الشكل، لا حوافه المنعّمة) لقراءة اللون الحقيقي
    nb = np.zeros((h, w), bool)
    nb[1:-1, 1:-1] = ((np.abs(A[1:-1, 1:-1] - A[:-2, 1:-1]).max(2) < 20) & (np.abs(A[1:-1, 1:-1] - A[2:, 1:-1]).max(2) < 20) &
                      (np.abs(A[1:-1, 1:-1] - A[1:-1, :-2]).max(2) < 20) & (np.abs(A[1:-1, 1:-1] - A[1:-1, 2:]).max(2) < 20))
    core = A[M & nb]
    colors = []
    if len(core):
        k2 = (core[:, 0] >> 4) * 256 + (core[:, 1] >> 4) * 16 + (core[:, 2] >> 4)
        u2, c2 = np.unique(k2, return_counts=True)
        order = np.argsort(-c2)
        used = set()
        tot = float(len(core))
        for i in order[:200]:
            kk = int(u2[i])
            if kk in used:
                continue
            kr, kg, kb_ = kk >> 8, (kk >> 4) & 15, kk & 15
            grp = [int(u2[j]) for j in order[:200] if int(u2[j]) not in used and
                   (kr - (int(u2[j]) >> 8)) ** 2 + (kg - ((int(u2[j]) >> 4) & 15)) ** 2 + (kb_ - (int(u2[j]) & 15)) ** 2 <= 3]
            used.update(grp)
            sel = np.isin(k2, grp)
            colors.append({'rgb': tuple(float(v) for v in core[sel].mean(0)), 'share': float(sel.sum()) / tot})
            if len(colors) >= 12:
                break
    big = [c for c in colors if c['share'] >= 0.06] or colors[:1]
    readable = [c for c in big if contrast(c['rgb'], bg) >= 4.5]
    # الحبر: أقرب لون مقروء إلى الأسود (على الفاتح) أو الأبيض (على الداكن)؛ اللون المشبع الكبير غالباً حبة أو تعبئة لا نص
    ink = (max(readable, key=lambda c: contrast(c['rgb'], bg) - 6 * sat(c['rgb'])) if readable else max(big, key=lambda c: contrast(c['rgb'], bg)))['rgb'] if big else ((20, 20, 20) if lum(bg) > 128 else (245, 245, 245))
    accents = [c for c in colors if c['share'] >= 0.01 and sat(c['rgb']) > 0.22 and dist(c['rgb'], ink) > 60 and dist(c['rgb'], bg) > 60]
    acc = max(accents, key=lambda c: sat(c['rgb']) * c['share'] ** 0.3)['rgb'] if accents else None
    # صور فوتوغرافية: خلايا كثيرة الألوان ومتدرجة
    gx, gy, ph = 6, 8, 0
    for j in range(gy):
        for i in range(gx):
            C = A[j * h // gy:(j + 1) * h // gy, i * w // gx:(i + 1) * w // gx]
            q = (C[..., 0] >> 3) * 1024 + (C[..., 1] >> 3) * 32 + (C[..., 2] >> 3)
            if len(np.unique(q)) > 400 and float(np.abs(np.diff(C, axis=1)).sum(2).mean()) > 6:
                ph += 1
    photo = ph / float(gx * gy)
    return {'file': os.path.basename(path), 'size': [W0, H0], 'bg': hx(bg), 'dark': lum(bg) < 110, 'bgNoise': round(bg_noise, 1),
            'ink': hx(ink), 'acc': hx(acc) if acc else None, 'coverage': round(cov, 3), 'margins': margins, 'blocks': blocks,
            'massY': round(mass / h, 2), 'massX': round(xmass / w, 2), 'align': align, 'photo': round(photo, 2),
            'colors': [{'hex': hx(c['rgb']), 'share': round(c['share'], 3)} for c in colors[:8]]}


def sheet(files, out, cols=5, W=300):
    ims = [ImageOps.contain(Image.open(f).convert('RGB'), (W, int(W * 1.4))) for f in files]
    H = max(i.size[1] for i in ims)
    rows = (len(ims) + cols - 1) // cols
    sh = Image.new('RGB', (cols * (W + 8) + 8, rows * (H + 34) + 8), 'white')
    d = ImageDraw.Draw(sh)
    for k, im in enumerate(ims):
        x, y = 8 + (k % cols) * (W + 8), 8 + (k // cols) * (H + 34)
        sh.paste(im, (x, y + 26))
        d.rectangle([x, y, x + 36, y + 22], fill='black')
        d.text((x + 8, y + 5), str(k + 1), fill='white')
    sh.save(out, quality=88)


def guess(slides):
    n = len(slides)
    darks = [s['dark'] for s in slides]
    dark_major = sum(darks) > n / 2.0
    major = [s for s in slides if s['dark'] == dark_major] or slides
    other = [s for s in slides if s['dark'] != dark_major]

    def common(key, ss):
        c = {}
        for s in ss:
            if s.get(key):
                c[s[key]] = c.get(s[key], 0) + 1
        return max(c, key=c.get) if c else None
    bg, ink = rgbof(common('bg', major)), rgbof(common('ink', major))
    acc_hex = common('acc', slides)
    acc = rgbof(acc_hex) if acc_hex else mix(ink, bg, 0.2)
    accs = sorted({s['acc'] for s in slides if s.get('acc') and dist(rgbof(s['acc']), acc) > 70})
    pal = {'bg': hx(bg), 'bg2': hx(mix(bg, ink, 0.06)), 'ink': hx(ink), 'mut': hx(mix(ink, bg, 0.38)), 'hair': hx(mix(ink, bg, 0.84)),
           'paper': hx(mix(bg, (255, 255, 255) if not dark_major else ink, 0.06 if dark_major else 0.5)), 'acc': hx(acc),
           'acc2': accs[0] if accs else '?', 'pillInk': '#FFFFFF' if lum(acc) < 150 else '#111111'}
    blue_pen = ink[2] > ink[0] + 60 and ink[2] > ink[1] + 40 and lum(bg) > 215
    base = 'hand' if blue_pen else 'cinematic' if dark_major else 'authority'
    tones, kind_tone = {}, {}
    if other:
        t = 'alt' if dark_major else 'dark'
        ob, oi = rgbof(common('bg', other)), rgbof(common('ink', other))
        oa = common('acc', other) or hx(acc)
        tones[t] = {'bg': hx(ob), 'bg2': hx(mix(ob, oi, 0.06)), 'ink': hx(oi), 'mut': hx(mix(oi, ob, 0.38)), 'hair': hx(mix(oi, ob, 0.84)),
                    'paper': hx(mix(ob, oi, 0.05)), 'acc': oa, 'dark': 0 if dark_major else 1}
        if slides[0]['dark'] != dark_major:
            kind_tone['ehero'] = t
        if n > 2 and slides[-1]['dark'] != dark_major:
            kind_tone['cta'] = t
    if not slides[0]['dark'] and not dark_major:
        kind_tone['ehero'] = 'light'  # authority وdiagram غلافهما داكن افتراضياً
    cov = sum(s['coverage'] for s in slides) / n
    noise = sum(s['bgNoise'] for s in slides) / n
    photo = sum(s['photo'] for s in slides) / n
    al = common('align', slides)
    return {
        'id': '?', 'name': '?', 'desc': '?', 'base': base, 'dark': 1 if dark_major else 0, 'palette': pal,
        'font': {'display': '?', 'body': '?'}, 'head': '?', 'mark': '?', 'radius': '?',
        'tones': tones, 'kindTone': kind_tone, 'glow': 0, 'glowCol': None, 'post': {'grain': 0.06 if noise > 4 else 0},
        'cover': '?', 'kinds': [], 'motion': '?', 'density': 'clean' if cov < 0.12 else 'light' if cov < 0.24 else 'heavy',
        'photo': 'every' if photo > 0.25 else 'some' if photo > 0.08 else 'none', 'layout': {'align': al, 'margin': round(sum((s['margins']['right'] or 0) for s in slides) / n, 3)},
        'rhythm': '?', 'notes': [],
        'flow': {'hook': '?', 'arc': '?', 'order': '?', 'frame': '?', 'turn': '?', 'proof': '?', 'cta': '?',
                 'perSlide': {'ideas': 1, 'titleWords': '?', 'lines': '?'},
                 'beats': [{'role': 'hook' if i == 0 else 'cta' if i == len(slides) - 1 else '?', 'idea': '?', 'kind': '?'} for i in range(len(slides))],
                 'notes': []},
    }


# ───────────────────────── المفردات والحفظ ─────────────────────────
def vocab():
    r = subprocess.run(['node', os.path.join(STUDIO, 'tools', 'style_check.js'), 'vocab'], capture_output=True, text=True, cwd=STUDIO)
    try:
        return json.loads(r.stdout)
    except Exception:
        raise SystemExit('❌ ما قدرت أقرأ مفردات الاستوديو (node + jsdom؟):\n' + (r.stderr or r.stdout)[-400:])


def bundle():
    out = {}
    for f in sorted(glob.glob(os.path.join(STYLES, '*.json'))):
        try:
            s = json.load(open(f, encoding='utf-8'))
            out[s['id']] = s
        except Exception:
            pass
    open(BUNDLE, 'w', encoding='utf-8').write('/* يولّده tools/steal_style.py --save من studio/styles/*.json — لا تعدّله يدوياً */\nvar USER_STYLES=' +
                                              json.dumps(out, ensure_ascii=False, indent=1) + ';\n')
    return out


def hexok(v):
    '''#RRGGBB أو brand.<اسم لون في brand.js> (يُحلّ وقت الرسم بألوان المدرب الذي يستعمل الستايل)'''
    return isinstance(v, str) and (re.match(r'^#[0-9A-Fa-f]{6}$', v) or (re.match(r'^brand\.\w+$', v) and (not BRANDC or v[6:] in BRANDC)))


def save(path):
    try:
        s = json.load(open(path, encoding='utf-8'))
    except Exception as e:
        raise SystemExit('❌ الملف ليس JSON سليماً: %s' % e)
    vb, err, warn = vocab(), [], []
    sid = str(s.get('id', ''))
    if not re.match(r'^[a-z][A-Za-z0-9]{1,30}$', sid):
        err.append('id: حروف إنجليزية بلا مسافات يبدأ بحرف صغير (مثل quietGold)')
    elif not os.path.exists(os.path.join(STYLES, sid + '.json')) and (sid in vb['bases'] or sid in LEGACY or sid in vb['motions']):
        err.append('id: «%s» اسم موجود في الاستوديو، اختر غيره' % sid)
    for k in ('name', 'desc'):
        if not isinstance(s.get(k), str) or not s[k].strip() or '?' in s[k]:
            err.append('%s: نص لازم' % k)
    if s.get('base') not in vb['bases']:
        err.append('base: واحد من %s' % ' · '.join(vb['bases']))
    pal = s.get('palette') or {}
    for k in ('bg', 'ink', 'acc', 'mut'):
        if not hexok(pal.get(k)):
            err.append('palette.%s: لون #RRGGBB أو brand.<لون> (%s)' % (k, ' · '.join(BRANDC)))
    if BRANDC and not s.get('refColors') and any(not str(pal.get(k, '')).startswith('brand.') for k in ('bg', 'ink', 'acc')):
        err.append('الألوان من البراند لا من المرجع: palette.bg/ink/acc تكون brand.<لون> (%s). للإبقاء على ألوان المرجع عمداً ضع "refColors": true' % ' · '.join(BRANDC))
    s['palette'] = {k: v for k, v in pal.items() if hexok(v)}
    s['dark'] = 1 if s.get('dark') else 0
    fo = s.get('font') or {}
    for k in ('display', 'body'):
        if fo.get(k) in (None, '?', '') and s.get('base') == 'hand':
            fo.pop(k, None)
        elif fo.get(k) not in vb['fonts']:
            err.append('font.%s: من الموجود فقط (%s)' % (k, ' · '.join(vb['fonts'])))
    s['font'] = fo
    if s.get('head') in (None, '?', ''):
        s.pop('head', None)
    elif s['head'] not in vb['heads']:
        err.append('head: %s' % ' · '.join(vb['heads']))
    if s.get('mark') not in vb['marks']:
        err.append('mark: %s (pill = حبة ملونة خلف الكلمة المهمة، text = الكلمة ملونة بلا حبة)' % ' / '.join(vb['marks']))
    if s.get('radius') in (None, '?', ''):
        s.pop('radius', None)
    else:
        try:
            s['radius'] = max(0, min(60, int(s['radius'])))
        except Exception:
            err.append('radius: رقم 0..60 (زوايا البطاقات)')
    tn = {}
    for t, v in (s.get('tones') or {}).items():
        if t not in vb['tones']:
            err.append('tones.%s: الأسماء %s' % (t, ' · '.join(vb['tones'])))
            continue
        v = {k: x for k, x in (v or {}).items() if hexok(x) or k == 'dark'}
        if not hexok(v.get('bg')) or not hexok(v.get('ink')):
            err.append('tones.%s: يلزم bg وink' % t)
        tn[t] = v
    s['tones'] = tn
    kt = {}
    for k, v in (s.get('kindTone') or {}).items():
        if k not in vb['kinds'] or v not in vb['tones'] + ['light']:
            err.append('kindTone.%s=%s: النوع من أنواع الشرائح، واللون من %s أو light' % (k, v, '/'.join(vb['tones'])))
        elif v != 'light' and v not in tn and v not in ('dark', 'cream'):
            err.append('kindTone.%s=%s: عرّف tones.%s أولاً' % (k, v, v))
        else:
            kt[k] = v
    s['kindTone'] = kt
    s['glow'] = 1 if s.get('glow') else 0
    if not hexok(s.get('glowCol')):
        s.pop('glowCol', None)
    g = (s.get('post') or {}).get('grain', 0) or 0
    po = s.get('post') or {}
    s['post'] = {'grain': max(0.0, min(0.3, float(g)))}
    if po.get('statNum') not in (None, 'outline', 'solid', 'depth', 'note'): err.append('post.statNum: outline | solid | depth | note')
    if po.get('quote') not in (None, 'mark', 'block'): err.append('post.quote: mark | block')
    if po.get('quote'): s['post']['quote'] = po['quote']
    if po.get('rows') not in (None, 'small', 'big', 'cards'): err.append('post.rows: small | big | cards')
    if po.get('titleMark') not in (None, 'under', 'marker'): err.append('post.titleMark: under | marker')
    if po.get('chrome') not in (None, 'notes'): err.append('post.chrome: notes')
    if po.get('chrome'): s['post']['chrome'] = po['chrome']
    if po.get('example') not in (None, 'line', 'fill'): err.append('post.example: line | fill')
    if po.get('example'): s['post']['example'] = po['example']
    if po.get('cover') not in (None, 'caption', 'sign', 'overlay'): err.append('post.cover: caption | sign | overlay')
    if po.get('head') not in (None, 'step'): err.append('post.head: step')
    if po.get('photoAll') not in (None, True, False): err.append('post.photoAll: true | false')
    if po.get('head'): s['post']['head'] = po['head']
    if po.get('photoAll'): s['post']['photoAll'] = True
    if po.get('photoWeight'): s['post']['photoWeight'] = int(po['photoWeight'])
    if po.get('photoPanel') not in (None, 'glass', 'solid'): err.append('post.photoPanel: glass | solid')
    if po.get('photoPanel'): s['post']['photoPanel'] = po['photoPanel']
    if po.get('photoDim') is not None: s['post']['photoDim'] = float(po['photoDim'])
    if po.get('photoAlign') not in (None, 'center', 'right'): err.append('post.photoAlign: center | right')
    for kk in ('photoAlign', 'kickerDash', 'photoScale', 'lightBg', 'plain', 'plainWeight', 'plainTitle', 'markCol', 'plainFit', 'chapter', 'coverLine'):
        if po.get(kk) is not None: s['post'][kk] = po[kk]
    if po.get('cta') not in (None, 'side', 'taped'): err.append('post.cta: side | taped')
    if po.get('cta'): s['post']['cta'] = po['cta']
    if po.get('cover'): s['post']['cover'] = po['cover']
    if po.get('titleMark'): s['post']['titleMark'] = po['titleMark']
    if po.get('statNum'): s['post']['statNum'] = po['statNum']
    if po.get('rows'): s['post']['rows'] = po['rows']
    if po.get('band'): s['post']['band'] = 1
    if po.get('frame') not in (None, 'double'): err.append('post.frame: double')
    if po.get('frame'):
        s['post']['frame'] = po['frame']
        if po.get('frameKinds'): s['post']['frameKinds'] = [k for k in po['frameKinds'] if k in vb['kinds']]
    ms = s.get('motionSlides')
    if ms is not None:
        if not isinstance(ms, list):
            err.append('motionSlides: قائمة، عنصر لكل شريحة متحركة')
        else:
            for m in ms:
                txt = json.dumps(m, ensure_ascii=False)
                if not isinstance(m, dict) or not isinstance(m.get('slide'), int) or not isinstance(m.get('timeline'), list) or not m['timeline']:
                    err.append('motionSlides: كل عنصر فيه slide (رقم) وtimeline [{t, what}]')
                elif '"?"' in txt:
                    err.append('motionSlides[شريحة %s]: املأ «?» (المشهد، الخط الزمني، ماذا يشرح، ما عندنا وما ينقص)' % m.get('slide'))
                elif any(not isinstance(x, dict) or not str(x.get('what', '')).strip() for x in m['timeline']):
                    err.append('motionSlides[شريحة %s].timeline: كل خطوة فيها t وwhat' % m.get('slide'))
    if s.get('motionNotes') is not None:
        if not isinstance(s['motionNotes'], list) or not all(isinstance(x, str) for x in s['motionNotes']): err.append('motionNotes: قائمة جمل')
    m = s.get('motion')
    if isinstance(m, dict):
        for k, ok in vb['motionFields'].items():
            if m.get(k) not in ok:
                err.append('motion.%s: %s' % (k, ' · '.join(str(x) for x in ok)))
        if m.get('col') not in (None,) and not hexok(m.get('col')):
            m['col'] = None
    elif m not in vb['motions']:
        err.append('motion: اسم ستايل حركة (%s) أو وصفة {cam, mark, rows, hero, air, cover, col}' % ' · '.join(vb['motions']))
    if s.get('cover') not in vb['covers']:
        err.append('cover: %s' % ' · '.join(vb['covers']))
    s['kinds'] = [k for k in s.get('kinds', []) if k in vb['kinds']]
    if s.get('density') not in ('clean', 'light', 'heavy'):
        err.append('density: clean / light / heavy')
    if not [n for n in s.get('notes', []) if isinstance(n, str) and n.strip() and n != '?']:
        err.append('notes: اكتب قواعد التكوين التي رأيتها (سطر لكل قاعدة) — هذه روح الستايل')
    if not isinstance(s.get('rhythm'), str) or '?' in s.get('rhythm', '?'):
        err.append('rhythm: جملة تصف إيقاع الشرائح (أي شريحة داكنة، أين الصورة، كيف يتصاعد)')
    if hexok(pal.get('bg')) and hexok(pal.get('ink')):
        c = contrast(rgbof(pal['ink']), rgbof(pal['bg']))
        if c < 4.5:
            err.append('التباين بين ink وbg = %.1f (< 4.5): النص لن يُقرأ' % c)
        if hexok(pal.get('acc')) and contrast(rgbof(pal['acc']), rgbof(pal['bg'])) < 2.2:
            warn.append('الأكسنت باهت على الخلفية (%.1f)' % contrast(rgbof(pal['acc']), rgbof(pal['bg'])))
    fl = s.get('flow')
    if fl is None:
        warn.append('لا تسلسل أفكار محفوظ (flow = null): سيُنسخ التصميم فقط')
    elif not isinstance(fl, dict):
        err.append('flow: كائن أو null')
    else:
        for k in ('hook', 'arc', 'order', 'cta'):
            if fl.get(k) not in FLOW[k]:
                err.append('flow.%s: %s' % (k, ' · '.join(FLOW[k])))
        for k in ('frame', 'proof'):
            v = fl.get(k, '')
            if not isinstance(v, str) or '?' in v:
                err.append('flow.%s: نص (أو "" إن لم يوجد) — بنية لا كلام المرجع، مثل «لو بدأت من الصفر: [الخطوة]»' % k)
        if fl.get('turn') not in (True, False):
            err.append('flow.turn: true إن التفت إلى القارئ قبل الختام')
        ps = fl.get('perSlide') or {}
        for k, lo, hi in (('ideas', 1, 3), ('titleWords', 2, 20), ('lines', 0, 8)):
            try:
                ps[k] = max(lo, min(hi, int(ps.get(k))))
            except Exception:
                err.append('flow.perSlide.%s: رقم %d..%d' % (k, lo, hi))
        fl['perSlide'] = ps
        bs = fl.get('beats') or []
        if not 3 <= len(bs) <= 10:
            err.append('flow.beats: من 3 إلى 10 شرائح')
        for i, b in enumerate(bs, 1):
            if b.get('role') not in FLOW['roles']:
                err.append('flow.beats[%d].role: %s' % (i, ' · '.join(FLOW['roles'])))
            if not isinstance(b.get('idea'), str) or not b['idea'].strip() or '?' in b['idea'] or len(b['idea']) > 140:
                err.append('flow.beats[%d].idea: سطر يصف كيف تُطرح الفكرة في الشريحة (بنية عامة لا جملة المرجع، 140 حرفاً على الأكثر)' % i)
            if b.get('kind') in (None, '?', ''):
                b.pop('kind', None)
            elif b['kind'] not in vb['kinds']:
                err.append('flow.beats[%d].kind: من أنواع الشرائح' % i)
            if b.get('figv') is not None and not isinstance(b['figv'], dict):
                err.append('flow.beats[%d].figv: كائن يغيّر خيارات الرسم (paper · deco · …)' % i)
            if b.get('fig') not in (None,) + tuple(SAMPLE_FIG):
                err.append('flow.beats[%d].fig: %s (رسم الشريحة الداخلي كما في المرجع)' % (i, ' · '.join(SAMPLE_FIG)))
        fl['notes'] = [x for x in fl.get('notes', []) if isinstance(x, str) and x.strip() and x != '?']
        s['flow'] = fl
    src = s.get('source') or {}
    s['source'] = {'url': src.get('url'), 'slides': src.get('slides')}
    if err:
        raise SystemExit('❌ الستايل لم يُحفظ:\n  - ' + '\n  - '.join(err))
    os.makedirs(STYLES, exist_ok=True)
    dst = os.path.join(STYLES, sid + '.json')
    json.dump(s, open(dst, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    bundle()
    r = subprocess.run(['node', os.path.join(STUDIO, 'tools', 'style_check.js'), 'test', BUNDLE, sid], capture_output=True, text=True, cwd=STUDIO)
    if not r.stdout.startswith('ok'):
        os.remove(dst)
        bundle()
        raise SystemExit('❌ الاستوديو لم يرسمه: ' + (r.stdout or r.stderr).strip()[-400:])
    log('✅ حُفظ «%s» (%s) ← %s' % (s['name'], sid, os.path.relpath(dst, STUDIO)))
    log('   الاختبار: ' + r.stdout.strip())
    motion_library()
    for w_ in warn:
        log('   ⚠️ ' + w_)
    log('   استعمله في day.js: "look": "ed", "skin": "%s"   · المعاينة: python3 tools/steal_style.py --preview %s --from <slug>' % (sid, sid))


# ───────────────────────── المعاينة قبل/بعد ─────────────────────────
def preview(sid, slug=None, on=None, video=False):
    sys.path.insert(0, os.path.join(STUDIO, 'tools'))
    import export_day as ex
    st = bundle()
    if sid not in st:
        raise SystemExit('❌ لا ستايل محفوظ باسم %s (--list)' % sid)
    base = st[sid]['base']
    D = ex.load_day(os.path.join(STUDIO, 'day.js'))
    cs = D.get('carousels', [])
    fit = [c for c in cs if (base == 'hand') == (c.get('skin') == 'hand')]
    edk = set(vocab()['kinds']) - {'note', 'cta'}
    has_ed = lambda x: any(sl.get('kind') in edk for sl in x.get('slides', []))
    c = SAMPLE if on == 'sample' else next((x for x in cs if x['id'] == on), None) if on else next((x for x in fit if has_ed(x)), None)
    if on and not c:
        raise SystemExit('❌ لا كاروسيل بهذا المعرّف في day.js')
    if base == 'hand' and not c:
        raise SystemExit('❌ ستايل خط اليد يحتاج كاروسيلاً من شرائح note في day.js (--on <id>)')
    if not c or not has_ed(c):
        log('ℹ️ لا كاروسيل بشرائح تحريرية في day.js، فالمعاينة على كاروسيل العيّنة')
        c = SAMPLE
    if c is SAMPLE and (st[sid].get('flow') or {}).get('beats'):
        # العيّنة بترتيب تسلسل الستايل: لكل خطوة شريحة من نوعها، والمعاينة تُظهر أنواعه المميزة
        pool, order = SAMPLE['slides'], []
        for b in st[sid]['flow']['beats']:
            first = not order
            ok = lambda x: x['kind'] == b.get('kind') and x not in order and (bool(x.get('numStyle')) == (first and b.get('numStyle') == 'depth'))
            fk = ('scene_' + b['scene']) if b.get('scene') else b.get('fig')
            if fk in SAMPLE_FIG and (b.get('kind') not in (None, 'cta', 'ehero', 'ephoto', 'ecover') or fk in ('pillbtn', 'vsbar', 'kwbox', 'oldnew', 'bars2') or fk.startswith('scene_')):
                base0 = next((x for x in pool if x['kind'] == b['kind']), {}) if b['kind'] in ('cta', 'ehero', 'ecover') else {}
                sf = dict(base0, **dict(SAMPLE_FIG[fk], kind=b['kind'], label='مثال توضيحي', anim=True))
                if isinstance(b.get('figv'), dict): sf['fig'] = dict(sf['fig'], **b['figv'])
                if b.get('no'): sf['no'] = b['no']
                if isinstance(b.get('sample'), dict): sf.update(b['sample'])
                if b.get('pos'): sf['pos'] = b['pos']
                order.append(sf)
                continue
            m = next((x for x in pool if ok(x)), None) or next((x for x in pool if x['kind'] == b.get('kind') and x not in order), None)
            if m is None and (b.get('sample') or b.get('pos')):  # نفدت عيّنات هذا النوع: تُعاد أول عيّنة منه بنصها الخاص
                m = next((x for x in pool if x['kind'] == b.get('kind')), None)
            if m and (m not in order or b.get('sample') or b.get('pos')):
                if b.get('pos') or isinstance(b.get('sample'), dict):
                    m = dict(m, **(b.get('sample') or {}))
                    if b.get('pos'): m['pos'] = b['pos']
                order.append(m)
        # البقية تُكمل المعاينة فقط إن كان التسلسل قصيراً، وبلا دعوة ثانية
        rest = [x for x in pool if x not in order and not x.get('numStyle') and not x.get('opt') and not (x['kind'] == 'cta' and any(o.get('kind') == 'cta' for o in order))]
        c = dict(SAMPLE, slides=order + (rest if len(order) < 5 else []))
    elif c is SAMPLE:
        c = dict(SAMPLE, slides=[x for x in SAMPLE['slides'] if not x.get('numStyle') and not x.get('opt')])
    c = dict(c, look='ed', skin=sid)
    c.pop('mstyle', None)
    D2 = dict(D, carousels=[c], posts=[])
    out = os.path.join(HOME, 'preview', sid)
    shutil.rmtree(out, ignore_errors=True)
    os.makedirs(out)
    dayjs = os.path.join(out, 'day.js')
    open(dayjs, 'w', encoding='utf-8').write('var DAY=' + json.dumps(D2, ensure_ascii=False) + ';\n')
    n = min(10, len(c.get('slides', [])) + 1, max(8, len((st.get(sid) or {}).get('flow', {}).get('beats', [])) + 1))
    ex.render([dict(c, _type='carousel', _n=n)], dayjs, [out])
    ours = sorted(glob.glob(os.path.join(out, '*.png')))
    ref = sorted(f for f in glob.glob(os.path.join(STEAL, slug, 'src', '*')) if f.lower().endswith(IMG_EXT))[:n] if slug else []
    W, H = 360, 450
    rows = [r for r in (ref, ours) if r]
    sh = Image.new('RGB', (n * (W + 10) + 10, len(rows) * (H + 40) + 10), 'white')
    d = ImageDraw.Draw(sh)
    for ri, row in enumerate(rows):
        y = 10 + ri * (H + 40)
        d.text((12, y + 6), ('REFERENCE' if (ref and ri == 0) else 'OURS · ' + sid), fill='black')
        for k, f in enumerate(row[:n]):
            im = ImageOps.fit(Image.open(f).convert('RGB'), (W, H))
            sh.paste(im, (10 + k * (W + 10), y + 30))
    dst_dir = os.path.join(ROOT, 'المحتوى', '_ستايلات')
    os.makedirs(dst_dir, exist_ok=True)
    cmp_ = os.path.join(dst_dir, '%s - مقارنة.jpg' % sid)
    sh.save(cmp_, quality=88)
    log('🖼️ المقارنة: ' + cmp_)
    log('   شرائحنا: ' + out)
    # مراقب الجودة: لا نص ولا لوح فوق الوجه (يعمل على ماك فقط، ويُتخطى بصمت في غيره)
    if sys.platform == 'darwin' and shutil.which('swift'):
        r = subprocess.run([sys.executable, os.path.join(STUDIO, 'tools', 'face_check.py'), out], capture_output=True, text=True)
        bad = [l for l in r.stdout.splitlines() if l.startswith('BAD')]
        log(('❌ الوجه مغطّى في %d شريحة:\n   ' % len(bad) + '\n   '.join(bad)) if bad else '✅ الوجوه: لا نص ولا لوح فوق أي وجه')
    if video:
        r = subprocess.run(['node', os.path.join(STUDIO, 'tools', 'motion_preview.js'), c['id'], os.path.join(out, 'motion'), dayjs], cwd=STUDIO, capture_output=True, text=True)
        log('🎬 الحركة: ' + os.path.join(out, 'motion') + ('' if r.returncode == 0 else '  (خطأ: ' + (r.stderr or r.stdout)[-300:] + ')'))
    return cmp_


# ───────────────────────── الأمر الرئيسي ─────────────────────────
def motion_scan(video, out, idx):
    """حركة شريحة فيديو: شريط إطارات + طاقة الحركة لكل ثلث (أعلى/وسط/أسفل) كل 0.2 ث.
    منه نعرف: ماذا يتحرك وأين ومتى يبدأ ومتى يثبت، وهل أول إطار = آخر إطار. والعين تكمل المعنى."""
    import numpy as np
    fd = os.path.join(out, 'video', 'f%02d' % idx)
    shutil.rmtree(fd, ignore_errors=True)
    os.makedirs(fd)
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', video, '-vf', 'fps=5,scale=270:-2', os.path.join(fd, '%03d.jpg')], check=True)
    fr = sorted(glob.glob(os.path.join(fd, '*.jpg')))
    dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', video], capture_output=True, text=True).stdout.strip() or 0)
    arr = [np.asarray(Image.open(f).convert('L'), dtype=float) for f in fr]
    H = arr[0].shape[0]
    zones = {'top': (0, H // 3), 'mid': (H // 3, 2 * H // 3), 'bot': (2 * H // 3, H)}
    tl = []
    for i in range(1, len(arr)):
        d = np.abs(arr[i] - arr[i - 1])
        tl.append({'t': round(i / 5.0, 1), **{z: round(float(d[a:b].mean()), 1) for z, (a, b) in zones.items()}})
    act = [x for x in tl if max(x['top'], x['mid'], x['bot']) > 2.5]
    still = round(act[-1]['t'], 1) if act else 0
    zsum = {z: round(sum(x[z] for x in tl), 1) for z in zones}
    loop = round(float(np.abs(arr[0] - arr[-1]).mean()), 1) if arr else 0
    sh = os.path.join(out, 'motion-%02d.jpg' % idx)
    cols = 8
    w, h = Image.open(fr[0]).size
    rows = (len(fr) + cols - 1) // cols
    im = Image.new('RGB', (cols * (w + 4), rows * (h + 18)), 'white')
    dr = ImageDraw.Draw(im)
    for i, f in enumerate(fr):
        x, y = (i % cols) * (w + 4), (i // cols) * (h + 18)
        im.paste(Image.open(f).convert('RGB'), (x, y + 16))
        dr.text((x + 4, y + 2), '%.1fs' % (i / 5.0), fill=(200, 30, 30))
    im.save(sh, quality=85)
    return {'slide': idx, 'duration': round(dur, 2), 'movesIn': [z for z in zones if zsum[z] > 0.15 * max(zsum.values() or [1])],
            'activeFrom': act[0]['t'] if act else 0, 'stillFrom': still, 'loop': loop < 3, 'energy': tl, 'sheet': sh}


def steal(srcs, cookies=None):
    slug = slug_of(srcs[0])
    out = os.path.join(STEAL, slug)
    os.makedirs(out, exist_ok=True)
    files = fetch(srcs, out, cookies)
    slides = [analyse_slide(f) for f in files]
    sheet(files, os.path.join(out, 'sheet.jpg'))
    details = []
    for k in sorted({0, len(files) // 2, len(files) - 1}):
        p = os.path.join(out, 'detail-%02d.jpg' % (k + 1))
        ImageOps.contain(Image.open(files[k]).convert('RGB'), (900, 1200)).save(p, quality=90)
        details.append(p)
    src_url = next((s for s in srcs if s.startswith('http')), None)
    vids = []
    for v in sorted(glob.glob(os.path.join(out, 'video', '*'))):
        if v.lower().endswith(VID_EXT):
            vids.append(motion_scan(v, out, int(os.path.splitext(os.path.basename(v))[0])))
    a = {'source': {'url': src_url, 'slides': len(files)}, 'slides': slides, 'video': vids}
    json.dump(a, open(os.path.join(out, 'analysis.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    dr = guess(slides)
    dr['source'] = a['source']
    if vids:
        dr['motionSlides'] = [{'slide': v['slide'], 'kind': '?', 'duration': v['duration'], 'loop': v['loop'], 'stillFrom': v['stillFrom'],
                               'scene': '?', 'timeline': [{'t': '%.1f-%.1f' % (v['activeFrom'], v['stillFrom']), 'what': '?'}],
                               'explains': '?', 'have': '?', 'missing': '?'} for v in vids]
    dp = os.path.join(out, 'draft.json')
    json.dump(dr, open(dp, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    vb = vocab()
    n = len(slides)
    log('🕵️ %s — %d شريحة · %s' % (slug, n, '×'.join(map(str, slides[0]['size']))))
    log('🌓 الإيقاع: ' + ' '.join(('■' if s['dark'] else '□') for s in slides) + '   (■ داكنة  □ فاتحة)')
    log('🎨 الخلفيات: ' + ' '.join(s['bg'] for s in slides))
    log('   الحبر: %s · الأكسنت: %s' % (dr['palette']['ink'], ' '.join(sorted({s['acc'] for s in slides if s['acc']})) or 'لا يوجد'))
    log('📐 الكثافة: %s (تغطية %s) · الهوامش يميناً %s · المحاذاة %s · كتل في الشريحة: %s' % (
        dr['density'], ' '.join('%d%%' % round(s['coverage'] * 100) for s in slides), dr['layout']['margin'], dr['layout']['align'], ' '.join(str(s['blocks']) for s in slides)))
    log('📷 الصور: ' + ' '.join('%d%%' % round(s['photo'] * 100) for s in slides) + '  → ' + dr['photo'])
    for v in vids:
        log('🎬 شريحة %02d فيديو %.1f ث: تتحرك في %s · من %.1f ث وتثبت من %.1f ث · أول إطار %s آخر إطار · الإطارات: %s' % (
            v['slide'], v['duration'], '+'.join(v['movesIn']) or '—', v['activeFrom'], v['stillFrom'], '=' if v['loop'] else '≠', v['sheet']))
    if vids:
        log('   ⚠️ افتح كل شريط إطارات واملأ motionSlides لكل شريحة متحركة (لا الغلاف وحده): المشهد، والخط الزمني بالثواني، وماذا يشرح، وما عندنا وما ينقصنا')
    log('🖼️ شوف بعينك: ' + os.path.join(out, 'sheet.jpg') + ' ' + ' '.join(details))
    log('📝 المسودة: %s — املأ «?» مما تراه، بمفردات الاستوديو فقط:' % dp)
    log('   base        ' + ' · '.join(vb['bases']) + '  (القالب الأقرب: الهيكل والأنواع)')
    log('   font        ' + ' · '.join(vb['fonts']))
    log('   head        ' + ' · '.join(vb['heads']) + '   mark  pill / text   radius 0..60   glow 0/1   post.grain 0..0.3   post.statNum outline/solid/depth/note (+numStyle في الشريحة)   post.quote mark/block   post.rows small/big/cards   post.titleMark under   post.chrome notes   post.example line/fill   post.cover caption/sign/overlay   post.head step   post.cta side/taped   post.rows small/big   post.band 0/1   post.frame double (+frameKinds)   motionNotes [..]')
    log('   cover       ' + ' · '.join(vb['covers']) + '   kinds  ' + ' '.join(vb['kinds']))
    log('   tones       dark · cream · alt   kindTone {نوع الشريحة: لونها}')
    log('   motion      ' + ' · '.join(vb['motions']) + '  أو وصفة: ' + ' · '.join('%s=%s' % (k, '/'.join(str(x) for x in v)) for k, v in vb['motionFields'].items()))
    log('   density     clean / light / heavy   rhythm جملة   notes قواعد التكوين')
    log('✍️ تسلسل الأفكار (flow) — اقرأ نصوص الشرائح وسجّل البنية لا الكلام، واللهجة تبقى لهجتنا:')
    for k in ('hook', 'arc', 'order'):
        log('   %-11s %s   (%s)' % (k, ' · '.join(FLOW[k]), FLOW_HELP[k]))
    log('   beats       دور كل شريحة: ' + ' · '.join(FLOW['roles']) + '  + idea (كيف تُطرح الفكرة) + kind (نوع شريحتنا الأقرب)')
    log('   frame       الإطار المتكرر بصيغة عامة · turn التفات للقارئ · proof شكل الدليل · cta ' + ' · '.join(FLOW['cta']))
    log('بعدها: python3 tools/steal_style.py --save %s   ثم   --preview <id> --from %s' % (dp, slug))


def flow_brief(sid):
    """موجز الكاتب: كيف يُبنى الكاروسيل بتسلسل الستايل، بلهجتنا وطريقة كتابتنا."""
    st = bundle().get(sid)
    if not st:
        raise SystemExit('❌ لا ستايل بهذا الاسم (--list)')
    fl = st.get('flow')
    if not fl:
        raise SystemExit('ℹ️ الستايل %s بلا تسلسل أفكار محفوظ' % sid)
    ps = fl.get('perSlide', {})
    log('✍️ تسلسل «%s» — البنية من المرجع، واللهجة والنبرة من reference/writing-method.md' % st.get('name', sid))
    log('   الهوك: %s · القوس: %s · الترتيب: %s · الدعوة: %s · التفات للقارئ: %s' % (fl['hook'], fl['arc'], fl['order'], fl['cta'], 'نعم' if fl.get('turn') else 'لا'))
    if fl.get('frame'):
        log('   الإطار المتكرر: ' + fl['frame'])
    if fl.get('proof'):
        log('   الدليل: ' + fl['proof'])
    log('   في كل شريحة: %s فكرة · العنوان نحو %s كلمات · %s أسطر على الأكثر' % (ps.get('ideas'), ps.get('titleWords'), ps.get('lines')))
    for i, b in enumerate(fl.get('beats', []), 1):
        log('   %d. [%s]%s%s %s' % (i, b['role'], (' (' + b['kind'] + ')') if b.get('kind') else '', (' {fig: ' + b['fig'] + '}') if b.get('fig') else '', b['idea']))
    for nt in fl.get('notes', []):
        log('   • ' + nt)
    ms = st.get('motionSlides') or []
    if ms:
        log('🎬 خطة الحركة (الحركات المسجلة، طبّقها): ضع "anim": true على هذه الشرائح، والباقي ثابت')
        for m in ms:
            log('   الشريحة %d (%s): %s' % (m['slide'], m.get('kind', ''), m.get('explains', '')))
            log('      نطبّق: %s%s' % (m.get('have', ''), ('   · ينقصنا: ' + m['missing']) if m.get('missing') else ''))


def motion_library():
    '''مكتبة الحركات المسجلة من كل الستايلات المنسوخة ← reference/motion-library.md (يولّدها هذا الأمر، لا تعدّلها يدوياً)'''
    st = bundle()
    L = ['# مكتبة الحركات المسجلة', '', 'يولّدها `python3 tools/steal_style.py --motions` من `studio/styles/*.json`. لا تعدّلها يدوياً.',
         'كل حركة سُجّلت من مرجع بالثواني: ماذا يتحرك، وماذا يشرح، وما يطبّقه محركنا الآن، وما ينقصه.',
         '**القاعدة:** عند الكتابة بأي ستايل، الشرائح المتحركة فيه تأخذ `anim: true` ووصفة حركته، وما ينقص يُبنى في المحرك بالترتيب الأكثر تكراراً هنا.', '']
    miss = {}
    for sid, x in sorted(st.items()):
        for m in x.get('motionSlides') or []:
            L.append('## %s (`%s`) · الشريحة %d (%s) · %.1f ث%s' % (x.get('name', sid), sid, m['slide'], m.get('kind', ''), m.get('duration', 0), ' · أول إطار = آخر إطار' if m.get('loop') else ''))
            L.append('- **المشهد:** ' + m.get('scene', ''))
            L.append('- **يشرح:** ' + m.get('explains', ''))
            for t in m.get('timeline', []):
                L.append('  - `%s ث` %s' % (t.get('t', ''), t.get('what', '')))
            L.append('- **نطبّق الآن:** ' + m.get('have', ''))
            if m.get('missing'):
                L.append('- **ينقصنا:** ' + m['missing'])
                miss.setdefault(m['missing'], []).append(sid)
            L.append('')
    if miss:
        L += ['## ما ينقص المحرك (للبناء)', ''] + ['- %s ← %s' % (k, ' · '.join(v)) for k, v in miss.items()]
    p = os.path.join(ROOT, 'reference', 'motion-library.md')
    os.makedirs(os.path.dirname(p), exist_ok=True)
    open(p, 'w', encoding='utf-8').write('\n'.join(L) + '\n')
    log('🎬 %d حركة مسجلة من %d ستايل ← %s' % (sum(len(x.get('motionSlides') or []) for x in st.values()), len(st), p))


def main():
    a = sys.argv[1:]
    opt = lambda k: a[a.index(k) + 1] if k in a and a.index(k) + 1 < len(a) else None
    if not a or a[0] in ('-h', '--help'):
        log(__doc__)
        return
    if '--vocab' in a:
        log(json.dumps(vocab(), ensure_ascii=False, indent=1))
        return
    if '--motions' in a:
        return motion_library()
    if '--flow' in a:
        return flow_brief(opt('--flow'))
    if '--list' in a:
        for sid, s in bundle().items():
            log('%-16s %s — %s (قالب %s، حركة %s)' % (sid, s.get('name'), s.get('desc'), s.get('base'), s['motion'] if isinstance(s.get('motion'), str) else 'خاصة'))
        return
    if '--rm' in a:
        f = os.path.join(STYLES, (opt('--rm') or '') + '.json')
        if not os.path.exists(f):
            raise SystemExit('لا ستايل بهذا الاسم')
        os.remove(f)
        bundle()
        motion_library()
        log('🗑️ حُذف ' + os.path.basename(f))
        return
    if '--save' in a:
        return save(opt('--save'))
    if '--preview' in a:
        return preview(opt('--preview'), opt('--from'), opt('--on'), '--video' in a)
    skip = {opt('--cookies')}
    srcs = [x for x in a if not x.startswith('--') and x not in skip]
    steal(srcs, opt('--cookies'))


if __name__ == '__main__':
    main()
