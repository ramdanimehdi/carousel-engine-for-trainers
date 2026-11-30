# -*- coding: utf-8 -*-
"""اختياري: يضمّن محتوى day.js داخل cfs-studio.html نفسه (ملف واحد قابل للحفظ والمشاركة).
بدونه يكفي أن يبقى day.js بجانب cfs-studio.html فيقرأه المحرر تلقائياً.
الاستعمال من مجلد studio:   python3 tools/inject.py day.js
يضيف توقيع اسمك (من brand.js) إلى كل كابشن إن لم يكن موجوداً."""
import sys, os, io, re, json, shutil, datetime
BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TARGET = os.path.join(BASE, 'cfs-studio.html')
START, END = '/*__CFS_DATA_START__*/', '/*__CFS_DATA_END__*/'

def fail(m): print('FAIL: ' + m); sys.exit(1)

def load_brand():
    p = os.path.join(BASE, 'brand.js')
    try:
        t = io.open(p, encoding='utf-8').read()
        return json.loads(re.search(r'var BRAND\s*=\s*(\{.*\})\s*;?\s*$', t, re.S).group(1))
    except Exception:
        return {}

def signature(b):
    nm = b.get('name', '')
    if not nm or nm == 'اسمك الكامل': return '', ''
    full = nm + (' | ' + b['nameEn'] if b.get('nameEn') and b['nameEn'] != 'Your Name' else '')
    sig = '\n\n' + full
    if b.get('bioLine') and not b['bioLine'].startswith('سطر تعريف'): sig += '\n' + b['bioLine']
    tags = [h for h in b.get('hashtags', []) if 'اسمك' not in h and 'YourName' not in h]
    if tags: sig += '\n' + ' '.join(tags)
    return full, sig

def main():
    if len(sys.argv) < 2: fail('مرّر مسار day.js')
    src = sys.argv[1]
    if not os.path.exists(src): fail('غير موجود: ' + src)
    block = io.open(src, encoding='utf-8').read().strip()
    m = re.match(r'var DAY\s*=\s*(.*?);?\s*$', block, re.S)
    if not m: fail('day.js يجب أن يبدأ بـ var DAY=')
    try: d = json.loads(m.group(1))
    except Exception as e: fail('day.js ليس JSON صالحاً: %s' % e)
    for k in ('carousels', 'ideas', 'news'):
        if k not in d: fail('المفتاح مفقود: ' + k)
    full, sig = signature(load_brand())
    n = 0
    if full:
        for x in d.get('carousels', []) + d.get('posts', []):
            cap = x.get('caption', '')
            if full not in cap: x['caption'] = cap.rstrip() + sig; n += 1
    out = 'var DAY=' + json.dumps(d, ensure_ascii=False) + ';'
    html = io.open(TARGET, encoding='utf-8').read()
    if html.count(START) != 1 or html.count(END) != 1: fail('علامات الحقن غير موجودة مرة واحدة')
    a, b = html.index(START) + len(START), html.index(END)
    bak = os.path.join(BASE, '_backup'); os.makedirs(bak, exist_ok=True)
    shutil.copy2(TARGET, os.path.join(bak, 'cfs-studio-' + datetime.datetime.now().strftime('%Y%m%d-%H%M%S') + '.html'))
    io.open(TARGET, 'w', encoding='utf-8').write(html[:a] + '\n' + out + '\n' + html[b:])
    if n: io.open(src, 'w', encoding='utf-8').write(out + '\n')
    print('OK: تم الحقن. توقيع أُضيف في %d كابشن.' % n)

if __name__ == '__main__': main()
