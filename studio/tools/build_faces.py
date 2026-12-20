"""يكتشف مكان الوجه في كل صورة من brand-photos.js ويحفظه فيه (BRAND_FACES)، حتى لا يغطي النص أو اللوح الوجه في الستايلات التي تضع الصورة بكامل الشريحة.

    python3 tools/build_faces.py

يعمل على ماك (إطار Vision عبر tools/faces.swift). لكل صورة: [عرضها، ارتفاعها، يسار الرأس، أعلاه، عرضه، ارتفاعه]، والأربعة الأخيرة نِسب من 0 إلى 1.
الرأس = الوجه موسّعاً للجانبين وللأعلى (الشعر) وللأسفل (الذقن). صورة بلا وجه واضح لا تُسجَّل.
"""
import base64, json, os, re, shutil, subprocess, sys, tempfile
HERE = os.path.dirname(os.path.abspath(__file__)); F = os.path.join(HERE, '..', 'brand-photos.js')
if not os.path.exists(F):
    sys.exit('❌ لا يوجد studio/brand-photos.js. ابنه أولاً: python3 tools/build_photos.py <مجلد صورك>')
src = open(F, encoding='utf-8').read()
m = re.search(r'var\s+BRAND_PHOTOS\s*=\s*(\{.*?\})\s*;\s*\n', src, re.S)
if not m:
    sys.exit('❌ لم أجد var BRAND_PHOTOS في brand-photos.js. أعد بناءه: python3 tools/build_photos.py <مجلد صورك>')
photos = json.loads(m.group(1))
mc = re.search(r'var\s+BRAND_COVER\s*=\s*"(data:[^"]+)"', src)
if mc: photos = dict(photos, __cover=mc.group(1))  # صورة الغلاف الافتراضية أيضاً


def write_faces(faces):
    out = re.sub(r'\nvar\s+BRAND_FACES\s*=.*?;[ \t]*(?=\n|$)', '', src, flags=re.S)
    open(F, 'w', encoding='utf-8').write(out.rstrip('\n') + '\nvar BRAND_FACES=%s;\n' % json.dumps(faces))


if not photos:
    write_faces({})
    print('ℹ️ بنك الصور فارغ: لا وجوه لكشفها. أضف صورك أولاً: python3 tools/build_photos.py <مجلد صورك>')
    sys.exit(0)
swift = shutil.which('swift')
if not swift:
    sys.exit('⚠️ كشف الوجوه يحتاج ماك مع swift (أدوات Xcode). لم يُكتب شيء، والستايلات تعمل بلا مواضع الوجوه.')
tmp = tempfile.mkdtemp(); paths = {}
for k, uri in photos.items():
    ext = 'png' if uri.startswith('data:image/png') else 'jpg'
    p = os.path.join(tmp, k + '.' + ext); open(p, 'wb').write(base64.b64decode(uri.split(',', 1)[1])); paths[p] = k
try:
    r = subprocess.run([swift, os.path.join(HERE, 'faces.swift')] + list(paths), capture_output=True, text=True, timeout=600)
    out = r.stdout
except Exception as e:
    sys.exit('⚠️ فشل كشف الوجوه عبر swift: %s' % e)
if r.returncode != 0 and not out.strip():
    sys.exit('⚠️ فشل كشف الوجوه عبر swift (رمز %d): %s' % (r.returncode, (r.stderr or '').strip()[:300]))
faces, miss = {}, []
for line in out.splitlines():
    c = line.split('\t'); k = paths.get(c[0])
    if not k: continue
    if len(c) < 7: miss.append(k); continue
    w, h, x, y, fw, fh = int(c[1]), int(c[2]), *map(float, c[3:7])
    X, Y, W, H = x - fw * 0.3, y - fh * 0.5, fw * 1.6, fh * 1.75
    faces[k] = [w, h] + [round(v, 4) for v in (max(0, X), max(0, Y), min(W, 1 - max(0, X)), min(H, 1 - max(0, Y)))]
write_faces(faces)
print('✅ وجوه: %d من %d صورة' % (len(faces), len(photos)))
if miss: print('بلا وجه واضح:', ' '.join(miss))
