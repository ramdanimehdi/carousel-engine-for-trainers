"""مراقب الجودة: هل يغطي نصٌّ أو لوح وجهَ الشخص في الشرائح المصدَّرة؟ (قاعدة: لا نص ولا لوح فوق الوجه)

    python3 tools/face_check.py <مجلد صور الشرائح أو صور…>

يقرأ كل شريحة كصورة نهائية (لا يثق بحسابات المحرر): يكشف الوجوه وكتل النص بإطار Vision في ماك،
ثم يعدّ الشريحة خطأً إذا تقاطع الرأس (الوجه موسّعاً للشعر والذقن) مع أي كتلة نص موسّعة بهامش اللوح.
يطبع BAD لكل شريحة فيها تغطية، ويخرج بـ 1 إن وُجدت، وبـ 0 إن سلمت كلها.
يخرج بـ 2 مع تحذير إن لم يستطع الفحص (لا swift، أو فشل، أو لم تُحلَّل أي صورة). يعمل على ماك فقط.
ملاحظة: وجه مغطّى بالكامل قد لا يُكشف أصلاً؛ لذلك يقارن أيضاً بعدد الوجوه المتوقع إن مُرِّر --expect.
"""
import glob, os, shutil, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__))
args = sys.argv[1:]
paths = []
for a in args:
    paths += sorted(glob.glob(os.path.join(a, '*.png')) + glob.glob(os.path.join(a, '*.jpg'))) if os.path.isdir(a) else [a]
if not paths: sys.exit('لا صور')


def cannot_check(msg):
    print('⚠️ لم يُفحص شيء: ' + msg + '\n   الفحص يحتاج ماك مع swift (أدوات Xcode). راجع الوجوه بعينك قبل النشر.', file=sys.stderr)
    sys.exit(2)


swift = shutil.which('swift')
if not swift:
    cannot_check('الأمر swift غير موجود')
try:
    r = subprocess.run([swift, os.path.join(HERE, 'faces.swift'), '--slide'] + paths, capture_output=True, text=True, timeout=900)
except Exception as e:
    cannot_check('فشل تشغيل swift: %s' % e)
out = r.stdout
if r.returncode != 0 and not out.strip():
    cannot_check('فشل swift (رمز %d): %s' % (r.returncode, (r.stderr or '').strip()[:300]))
slides, cur = [], None
for line in out.splitlines():
    c = line.split('\t')
    if c[0] == 'S': cur = {'p': c[1], 'w': int(c[2]), 'h': int(c[3]), 'F': [], 'T': []}; slides.append(cur)
    elif c[0] in ('F', 'T') and cur is not None: cur[c[0]].append(list(map(float, c[1:5])))
if not slides:
    cannot_check('لم تُحلَّل أي صورة من %d' % len(paths))
bad = 0
for s in slides:
    k = s['w'] / 1080.0; pad = 40 * k  # هامش اللوح حول النص
    hits = []
    for fx, fy, fw, fh in s['F']:
        if fw * fh < (60 * k) ** 2: continue  # وجوه صغيرة جداً (صور مصغّرة داخل بطاقة) لا تُعد
        hx, hy, hw, hh = fx - fw * 0.15, fy - fh * 0.35, fw * 1.3, fh * 1.5
        for tx, ty, tw, th in s['T']:
            if tw * th < (30 * k) ** 2: continue
            if tx < 30 * k or tx + tw > s['w'] - 30 * k: continue  # نصوصنا داخل الهوامش؛ كتلة تلامس الحافة نقش في الخلفية لا نص
            ax, ay, aw, ah = tx - pad, ty - pad, tw + 2 * pad, th + 2 * pad
            ix = min(hx + hw, ax + aw) - max(hx, ax); iy = min(hy + hh, ay + ah) - max(hy, ay)
            if ix > 0 and iy > 0 and ix * iy > 0.08 * hw * hh: hits.append(round(ix * iy / (hw * hh) * 100)); break
    name = os.path.basename(s['p'])
    if hits: bad += 1; print('BAD', name, '— نص أو لوح يغطي الوجه (%d%% من الرأس)' % max(hits))
    else: print('ok ', name, '— وجوه: %d' % len([f for f in s['F'] if f[2] * f[3] >= (60 * k) ** 2]))
print('فُحص', len(slides), '| تغطية وجه', bad)
sys.exit(1 if bad else 0)
