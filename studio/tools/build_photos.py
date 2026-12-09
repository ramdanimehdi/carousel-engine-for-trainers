# -*- coding: utf-8 -*-
"""يحوّل مجلد صورك إلى brand-photos.js (يقرؤه المحرر).
الاستعمال من مجلد studio:   python3 tools/build_photos.py مجلد-صورك
- اسم كل ملف يصبح مفتاح الصورة (مثل explain.jpg ← "explain").
- cover.jpg = خلفية الغلاف الافتراضية، avatar.jpg = الصورة الدائرية الصغيرة (اختياريتان).
- labels.json اختياري: {"explain":"أشرح أمام الكاميرا"} ليظهر وصف الصورة في المحرر.
يتطلب: pip install pillow"""
import sys, os, io, json, base64
from PIL import Image, ImageOps
if len(sys.argv) < 2: print(__doc__); sys.exit(1)
src = sys.argv[1]; out = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'brand-photos.js')
labels = {}
lp = os.path.join(src, 'labels.json')
if os.path.exists(lp): labels = json.load(io.open(lp, encoding='utf-8'))
def enc(path, w, h):
    im = ImageOps.exif_transpose(Image.open(path)).convert('RGB')
    im = ImageOps.fit(im, (w, h), Image.LANCZOS, centering=(0.5, 0.25))
    b = io.BytesIO(); im.save(b, 'JPEG', quality=82, optimize=True)
    return 'data:image/jpeg;base64,' + base64.b64encode(b.getvalue()).decode()
photos, cover, avatar = {}, '', ''
for f in sorted(os.listdir(src)):
    stem, ext = os.path.splitext(f)
    if ext.lower() not in ('.jpg', '.jpeg', '.png', '.webp'): continue
    p = os.path.join(src, f)
    if stem == 'cover': cover = enc(p, 1080, 1350)
    elif stem == 'avatar': avatar = enc(p, 400, 400)
    else: photos[stem] = enc(p, 1080, 1350)
js = 'var BRAND_PHOTOS=%s;\nvar BRAND_PHOTO_LABELS=%s;\n' % (json.dumps(photos), json.dumps({k: labels.get(k, k) for k in photos}, ensure_ascii=False))
if cover: js += 'var BRAND_COVER=%s;\n' % json.dumps(cover)
if avatar: js += 'var BRAND_AVATAR=%s;\n' % json.dumps(avatar)
io.open(out, 'w', encoding='utf-8').write(js)
print('OK: %d صورة، الحجم %.1f MB ← %s' % (len(photos), len(js) / 1e6, out))
# أماكن الوجوه (حتى لا يغطي النص الوجه في ستايلات الصورة الكاملة): ماك فقط
if sys.platform == 'darwin' and os.path.basename(out) == 'brand-photos.js':
    import subprocess
    subprocess.run([sys.executable, os.path.join(os.path.dirname(os.path.abspath(__file__)), 'build_faces.py')])
