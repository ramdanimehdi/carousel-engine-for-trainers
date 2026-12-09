"""يكتشف مكان الوجه في كل صورة من brand-photos.js ويحفظه فيه (BRAND_FACES)، حتى لا يغطي النص أو اللوح الوجه في الستايلات التي تضع الصورة بكامل الشريحة.

    python3 tools/build_faces.py

يعمل على ماك (إطار Vision عبر tools/faces.swift). لكل صورة: [عرضها، ارتفاعها، يسار الرأس، أعلاه، عرضه، ارتفاعه]، والأربعة الأخيرة نِسب من 0 إلى 1.
الرأس = الوجه موسّعاً للجانبين وللأعلى (الشعر) وللأسفل (الذقن). صورة بلا وجه واضح لا تُسجَّل.
"""
import base64, json, os, re, subprocess, sys, tempfile
HERE = os.path.dirname(os.path.abspath(__file__)); F = os.path.join(HERE, '..', 'brand-photos.js')
src = open(F, encoding='utf-8').read()
photos = json.loads(re.search(r'var BRAND_PHOTOS=(\{.*?\});\n', src, re.S).group(1))
mc = re.search(r'var BRAND_COVER="(data:[^"]+)"', src)
if mc: photos = dict(photos, __cover=mc.group(1))  # صورة الغلاف الافتراضية أيضاً
tmp = tempfile.mkdtemp(); paths = {}
for k, uri in photos.items():
    ext = 'png' if uri.startswith('data:image/png') else 'jpg'
    p = os.path.join(tmp, k + '.' + ext); open(p, 'wb').write(base64.b64decode(uri.split(',', 1)[1])); paths[p] = k
try:
    out = subprocess.run(['swift', os.path.join(HERE, 'faces.swift')] + list(paths), capture_output=True, text=True, timeout=600).stdout
except Exception as e:
    sys.exit('كشف الوجوه يحتاج ماك مع swift: %s' % e)
faces, miss = {}, []
for line in out.splitlines():
    c = line.split('\t'); k = paths.get(c[0])
    if not k: continue
    if len(c) < 7: miss.append(k); continue
    w, h, x, y, fw, fh = int(c[1]), int(c[2]), *map(float, c[3:7])
    X, Y, W, H = x - fw * 0.3, y - fh * 0.5, fw * 1.6, fh * 1.75
    faces[k] = [w, h] + [round(v, 4) for v in (max(0, X), max(0, Y), min(W, 1 - max(0, X)), min(H, 1 - max(0, Y)))]
src = re.sub(r'\nvar BRAND_FACES=.*?;\n', '\n', src, flags=re.S)
open(F, 'w', encoding='utf-8').write(src.rstrip('\n') + '\nvar BRAND_FACES=%s;\n' % json.dumps(faces))
print('✅ وجوه: %d من %d صورة' % (len(faces), len(photos)))
if miss: print('بلا وجه واضح:', ' '.join(miss))
