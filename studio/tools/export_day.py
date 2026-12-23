# -*- coding: utf-8 -*-
"""يصدّر يوماً كاملاً إلى مجلد «المحتوى» في جذر المشروع، مرتباً للمراجعة.

الاستعمال من مجلد studio:
    python3 tools/export_day.py                 # يصدّر day.js الحالي (التاريخ من label، وإلا تاريخ اليوم)
    python3 tools/export_day.py --date 2026-12-04   # يحدد تاريخ المجلد بنفسك
    python3 tools/export_day.py archive/day-2026-12-03.js --texts-only
    python3 tools/export_day.py --only d1204-b  # يعيد تصدير عنصر واحد

الناتج:
    المحتوى/2026-12-04 الجمعة/
        00 الأغلفة.jpg
        01 <العنوان> (d1204-a)/01.png ... 09.png
        ...
        04 منشور - <العنوان> (d1204-p)/01.png
        النصوص.md   (الكابشن، الرسالة الخاصة، الرد العلني، الكلمة وبدائلها، المنصات، المصدر)

يحتاج Google Chrome أو Chromium (أو مساره في المتغير CHROME) وPillow. الصور ثابتة (الإطار الأخير)، والفيديو يصدّره الاستوديو عند النشر.
"""
import sys, os, re, json, shutil, socket, subprocess, tempfile, time, datetime
from PIL import Image

STUDIO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ROOT = os.path.dirname(STUDIO)
OUTROOT = os.path.join(ROOT, 'المحتوى')


def find_chrome(required=True):
    """مسار كروم: المتغير CHROME أولاً، ثم الأماكن المعتادة على ماك ولينكس وويندوز، ثم PATH."""
    env = os.environ.get('CHROME')
    if env:
        if os.path.isfile(env):
            return env
        if required:
            raise SystemExit('❌ المتغير CHROME يشير إلى مسار غير موجود: ' + env)
        return None
    home = os.path.expanduser('~')
    cands = []
    if sys.platform == 'darwin':
        for a in ('Google Chrome.app/Contents/MacOS/Google Chrome', 'Chromium.app/Contents/MacOS/Chromium',
                  'Google Chrome Canary.app/Contents/MacOS/Google Chrome Canary', 'Microsoft Edge.app/Contents/MacOS/Microsoft Edge'):
            cands += [os.path.join('/Applications', a), os.path.join(home, 'Applications', a)]
    elif sys.platform.startswith('win'):
        for b in filter(None, (os.environ.get('PROGRAMFILES'), os.environ.get('PROGRAMFILES(X86)'), os.environ.get('LOCALAPPDATA'))):
            cands += [os.path.join(b, 'Google', 'Chrome', 'Application', 'chrome.exe'),
                      os.path.join(b, 'Chromium', 'Application', 'chrome.exe'),
                      os.path.join(b, 'Microsoft', 'Edge', 'Application', 'msedge.exe')]
    else:
        cands += ['/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser',
                  '/snap/bin/chromium', '/usr/local/bin/chromium', '/opt/google/chrome/chrome', '/usr/bin/microsoft-edge']
    for p in cands:
        if os.path.isfile(p):
            return p
    for n in ('google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser', 'chrome', 'msedge'):
        w = shutil.which(n)
        if w:
            return w
    if required:
        raise SystemExit('❌ لم أجد Google Chrome أو Chromium على هذا الجهاز.\n'
                         '   ثبّت Google Chrome، أو ضع مساره في المتغير CHROME، مثال:\n'
                         '   CHROME="/path/to/chrome" python3 tools/export_day.py')
    return None


MONTHS = {'يناير': 1, 'فبراير': 2, 'مارس': 3, 'أبريل': 4, 'ابريل': 4, 'مايو': 5, 'يونيو': 6, 'يوليو': 7,
          'أغسطس': 8, 'سبتمبر': 9, 'أكتوبر': 10, 'نوفمبر': 11, 'ديسمبر': 12}
DAYS = ['الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت', 'الأحد']
PLAT = {'carousel': 'إنستغرام وفيسبوك', 'single': 'إنستغرام وفيسبوك ولينكدإن وإكس'}

HARNESS = r'''<script>
window.addEventListener('load',function(){setTimeout(function(){
 var h=(location.hash||'#x,0').slice(1).split(','),want=decodeURIComponent(h[0]),si=+h[1],done=0;
 try{localStorage.clear();}catch(e){}
 document.body.classList.remove('edit');
 var draw=function(){tabFilter='all';buildLib();var k=LIB.findIndex(function(c){return c.id===want;});select(k);go(si);};
 draw();
 /* الرسم الأول يطلب خطوط الستايل، ثم يُعاد الترتيب بعد وصولها: قياس العنوان بخط بديل يدفع ما تحته ويترك فراغاً */
 var finish=function(){if(done)return;done=1;draw();
  var st=document.createElement('style');st.textContent='body{padding:0!important;margin:0!important;overflow:hidden}body>*:not(#__r){display:none!important}#__r{position:fixed;left:0;top:0;width:1080px;height:1350px;overflow:hidden;z-index:99999}#__r .stage-inner{transform:none!important;position:absolute}.hnd,.rsz{display:none!important}.tbox{border:0!important;background:none!important}';
  document.head.appendChild(st);
  var r=document.createElement('div');r.id='__r';var inner=document.getElementById('stageInner');r.appendChild(inner);document.body.appendChild(r);};
 setTimeout(function(){document.fonts.ready.then(finish);},300);setTimeout(finish,4000);
},1500);});
</script></body>'''


def load_day(path):
    s = open(path, encoding='utf-8').read()
    s = re.sub(r'^\s*var\s+DAY\s*=\s*', '', s.strip())
    return json.loads(s.rstrip(';').strip())


def day_date(D, path, forced=None, today=None):
    """تاريخ مجلد التصدير: --date، ثم اسم الملف، ثم label، وإلا تاريخ اليوم (مثل اليوم التجريبي بلا تاريخ)."""
    if forced:
        try:
            return datetime.date.fromisoformat(forced)
        except ValueError:
            raise SystemExit('❌ --date بصيغة YYYY-MM-DD، مثال: --date 2026-12-04')
    m = re.search(r'(\d{4})-(\d{2})-(\d{2})', os.path.basename(path))
    if m:
        return datetime.date(int(m[1]), int(m[2]), int(m[3]))
    label = str(D.get('label', ''))
    m = re.search(r'(\d{1,2})\s+(\S+)\s+(\d{4})', label)
    if m and m[2] in MONTHS:
        return datetime.date(int(m[3]), MONTHS[m[2]], int(m[1]))
    m = re.search(r'(\d{4})-(\d{2})-(\d{2})', label)
    if m:
        return datetime.date(int(m[1]), int(m[2]), int(m[3]))
    d = today or datetime.date.today()
    print('ℹ️ لا تاريخ في label ولا في اسم الملف: أستعمل تاريخ اليوم %s (أو حدّده بـ --date)' % d.isoformat())
    return d


def clean(t):
    t = re.sub(r'[\[\]]', '', str(t or ''))
    t = re.sub(r'[\\/:*?"<>|]', '', t)
    t = re.sub(r'\s+', ' ', t)
    return t.strip()[:40].strip()


def items_of(D):
    out = []
    for c in D.get('carousels', []):
        out.append(dict(c, _type='carousel', _n=len(c.get('slides', [])) + 1))
    for p in D.get('posts', []):
        out.append(dict(p, _type='single', _n=1))
    return out


def folder_name(i, it):
    t = it.get('title') or it.get('hook') or it['id']
    pre = 'منشور - ' if it['_type'] == 'single' else ''
    extra = ' - خط اليد' if any(s.get('kind') == 'note' for s in it.get('slides', [])) else ''
    return '%02d %s%s%s (%s)' % (i + 1, pre, clean(t), extra, it['id'])


def texts_md(D, date, items):
    L = ['# محتوى %s %s' % (DAYS[date.weekday()], date.isoformat()), '', D.get('label', ''), '']
    for i, it in enumerate(items):
        L += ['---', '', '## %s' % folder_name(i, it), '']
        L.append('- **المنصات:** %s' % PLAT[it['_type']])
        if it.get('angle'):
            L.append('- **الزاوية:** %s' % it['angle'])
        if it.get('kw'):
            L.append('- **كلمة التعليق:** «%s»، وبدائلها: %s' % (it['kw'], '، '.join(it.get('kwAlt', [])) or 'لا يوجد'))
        if it.get('source'):
            L.append('- **المصدر:** %s' % it['source'])
        L += ['', '### الكابشن', '', it.get('caption', ''), '']
        if it.get('dm'):
            L += ['### الرسالة الخاصة', '', it['dm'], '']
        if it.get('reply'):
            L += ['### الرد العلني تحت التعليق', '', it['reply'], '']
        if it['_type'] == 'carousel':
            L += ['### عناوين الشرائح', '']
            for k, s in enumerate(it.get('slides', [])):
                t = s.get('hero') or s.get('title') or s.get('text') or ' / '.join(s.get('lines', [])[:3]) or s.get('value', '')
                L.append('%d. %s' % (k + 1, re.sub(r'[\[\]]', '', str(t))))
            L.append('')
    for idea in D.get('ideas', []):
        L += ['---', '', '## فكرة %s: %s' % (idea.get('badge', ''), idea.get('title', '')), '']
        if idea.get('why'):
            L += [idea['why'], '']
        L += [idea.get('script', ''), '']
    yt = D.get('youtube') or {}
    if yt.get('title'):
        L += ['---', '', '## فكرة يوتيوب: %s' % yt['title'], '']
        if yt.get('titles'):
            L += ['عناوين بديلة: ' + ' | '.join(yt['titles']), '']
        if yt.get('why'):
            L += [yt['why'], '']
        if yt.get('hook'):
            L += ['الهوك: ' + str(yt['hook']), '']
    return '\n'.join(L)


def free_port():
    s = socket.socket(); s.bind(('127.0.0.1', 0)); p = s.getsockname()[1]; s.close(); return p


def render(items, dayjs, dest_dirs):
    chrome = find_chrome()
    tmp = tempfile.mkdtemp(prefix='cfs-export-')
    for f in ('brand.js', 'brand-photos.js', 'day-images.js', 'templates.js', 'user-styles.js', 'style-copy.js'):
        if os.path.exists(os.path.join(STUDIO, f)):
            shutil.copy(os.path.join(STUDIO, f), tmp)
    os.makedirs(os.path.join(tmp, 'motion', 'vendor'), exist_ok=True)
    for f in ('studio-motion.js', 'carousel-scenes.js', 'carousel-3d.js', 'my-scenes.js', 'vendor/three.bundle.js'):  # المشاهد المتحركة: صورتها الثابتة = آخر إطار
        if os.path.exists(os.path.join(STUDIO, 'motion', f)):
            shutil.copy(os.path.join(STUDIO, 'motion', f), os.path.join(tmp, 'motion', f))
    shutil.copy(dayjs, os.path.join(tmp, 'day.js'))
    html = open(os.path.join(STUDIO, 'cfs-studio.html'), encoding='utf-8').read()
    i = html.rindex('</body>')
    open(os.path.join(tmp, 'render.html'), 'w', encoding='utf-8').write(html[:i] + HARNESS + html[i + 7:])
    port = free_port()
    srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(port), '--bind', '127.0.0.1'], cwd=tmp,
                           stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(1)
    try:
        for it, d in zip(items, dest_dirs):
            for k in range(it['_n']):
                out = os.path.join(d, '%02d.png' % (k + 1))
                subprocess.run([chrome, '--headless=new', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--hide-scrollbars', '--window-size=1080,1350',
                                '--virtual-time-budget=8000', '--screenshot=' + out,
                                'http://127.0.0.1:%d/render.html#%s,%d' % (port, it['id'], k)],
                               stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=120)
            print('✓', os.path.basename(d), it['_n'], 'صورة')
    finally:
        srv.terminate(); shutil.rmtree(tmp, ignore_errors=True)


def covers(day_dir, dirs):
    W, H = 540, 675
    ims = [os.path.join(d, '01.png') for d in dirs if os.path.exists(os.path.join(d, '01.png'))]
    if not ims:
        return
    sh = Image.new('RGB', (W * len(ims) + 10 * (len(ims) + 1), H + 20), 'white')
    for i, f in enumerate(ims):
        sh.paste(Image.open(f).convert('RGB').resize((W, H)), (10 + i * (W + 10), 10))
    sh.save(os.path.join(day_dir, '00 الأغلفة.jpg'), quality=85)


def main():
    args = sys.argv[1:]
    texts_only = '--texts-only' in args
    only = args[args.index('--only') + 1] if '--only' in args else None
    forced = args[args.index('--date') + 1] if '--date' in args and args.index('--date') + 1 < len(args) else None
    pos = [a for a in args if not a.startswith('--') and a not in (only, forced)]
    dayjs = os.path.abspath(pos[0]) if pos else os.path.join(STUDIO, 'day.js')
    D = load_day(dayjs)
    date = day_date(D, dayjs, forced)
    day_dir = os.path.join(OUTROOT, '%s %s' % (date.isoformat(), DAYS[date.weekday()]))
    os.makedirs(day_dir, exist_ok=True)
    items = items_of(D)
    dirs = [os.path.join(day_dir, folder_name(i, it)) for i, it in enumerate(items)]
    open(os.path.join(day_dir, 'النصوص.md'), 'w', encoding='utf-8').write(texts_md(D, date, items))
    if not texts_only:
        todo = [(it, d) for it, d in zip(items, dirs) if not only or it['id'] == only]
        for it, d in todo:
            if os.path.isdir(d):
                for f in os.listdir(d):
                    if f.endswith('.png'):
                        os.remove(os.path.join(d, f))
            os.makedirs(d, exist_ok=True)
        render([t[0] for t in todo], dayjs, [t[1] for t in todo])
        covers(day_dir, dirs)
    print('OK:', day_dir)


if __name__ == '__main__':
    main()
