# -*- coding: utf-8 -*-
"""يحوّل صور اليوم (لقطات الشاشة، رسائل المتدربين، شعارات الأدوات) إلى day-images.js ليستعملها المحرر
في شرائح eshot وetesti وiconImg. المفتاح = اسم الملف بلا امتداد.
تُضغط إلى JPEG (أو PNG إن كانت شفافة) بعرض أقصى 1600.

الاستعمال من مجلد studio:
    python3 tools/build_media.py                 # يقرأ studio/media/
    python3 tools/build_media.py <مجلد الصور>    # يقرأ مجلداً آخر

يحتاج Pillow:  pip3 install pillow
"""
import os, io, sys, json, base64
try:
    from PIL import Image
except ImportError:
    sys.exit('❌ يحتاج Pillow: pip3 install pillow')

STUDIO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
args = [a for a in sys.argv[1:] if not a.startswith('-')]
if '-h' in sys.argv or '--help' in sys.argv:
    print(__doc__); sys.exit(0)
SRC = os.path.abspath(os.path.expanduser(args[0])) if args else os.path.join(STUDIO, 'media')
if not os.path.isdir(SRC):
    sys.exit('❌ لا يوجد مجلد الصور: %s\n   أنشئه وضع فيه الصور، أو مرّر مجلداً آخر: python3 tools/build_media.py <مجلد>' % SRC)

img, dim, skipped = {}, {}, []
for f in sorted(os.listdir(SRC)):
    k, ext = os.path.splitext(f)
    if ext.lower() not in ('.png', '.jpg', '.jpeg', '.webp'):
        continue
    try:
        im = Image.open(os.path.join(SRC, f))
        im.load()
    except Exception as e:
        skipped.append('%s (%s)' % (f, e)); continue
    alpha = im.mode in ('RGBA', 'LA') or (im.mode == 'P' and 'transparency' in im.info)
    if im.width > 1600:
        im = im.resize((1600, round(im.height * 1600 / im.width)), Image.LANCZOS)
    b = io.BytesIO()
    if alpha:
        im.convert('RGBA').save(b, 'PNG', optimize=True); mime = 'png'
    else:
        im.convert('RGB').save(b, 'JPEG', quality=90); mime = 'jpeg'
    img[k] = 'data:image/%s;base64,%s' % (mime, base64.b64encode(b.getvalue()).decode())
    dim[k] = [im.width, im.height]

if not img:
    sys.exit('❌ لا صور png أو jpg أو webp في %s' % SRC)
out = os.path.join(STUDIO, 'day-images.js')
with open(out, 'w', encoding='utf-8') as fh:
    fh.write('var DAY_IMG=' + json.dumps(img) + ';\nvar DAY_IMG_DIM=' + json.dumps(dim) + ';\n')
print('✅ day-images.js:', len(img), 'صورة', round(os.path.getsize(out) / 1024), 'KB')
for k in dim:
    print('  ', k, dim[k])
if skipped:
    print('⚠️ لم تُقرأ:', '، '.join(skipped))
