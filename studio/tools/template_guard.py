# -*- coding: utf-8 -*-
"""فاحص التكرار (كان «فاحص القوالب»).

القاعدة: لا يبدو كاروسيل اليوم مثل كاروسيل من الأيام السابقة في الخلاصة.
والستايل نقطة انطلاق للإبداع لا قالب: التكوين يأتي من الفكرة (reference/idea-first.md).

لذلك لا يحكم الفاحص باسم الجلد وحده، بل ببصمة الكاروسيل كما يراها المتابع في الخلاصة:
  الجلد، ونوع الغلاف (وهل فيه صورة)، وتسلسل أنواع الشرائح الداخلية، والرسوم والمشاهد.
ويقارن كل كاروسيل اليوم بكاروسيلات آخر 7 أيام (نافذة متحركة) وبكاروسيلات اليوم نفسه:
  BAD  كاروسيل «توأم» لكاروسيل في آخر 7 أيام (تشابه 4 من 7 أو أكثر)
  BAD  جلدان متطابقان أو غلافان من الشكل نفسه في اليوم نفسه
  WARN كاروسيل قريب (تشابه 3) أو جلد استُعمل هذا الأسبوع، أو شكل البارحة نفسه
  WARN أغلب الشرائح الداخلية من نوع واحد
الجلد نفسه بتكوين مختلف مسموح: الستايل نقطة انطلاق، والتكوين يأتي من الفكرة.

الاستعمال:  python3 tools/template_guard.py                                  (يفحص day.js)
            python3 tools/template_guard.py --suggest --date YYYY-MM-DD       (قبل الكتابة)
            python3 tools/template_guard.py --day archive/day-2026-12-16.js  (يفحص يوماً من الأرشيف)
"""
import difflib, glob, json, os, re, sys, datetime as dt

HERE = os.path.dirname(os.path.abspath(__file__))
STUDIO = os.path.dirname(HERE)
WEEK_START = 6  # الأحد (Monday=0)
WINDOW = 7

# العائلة البصرية للجلود المحفوظة: تبدو متشابهة في الخلاصة ولو اختلف اسمها. الجلد غير المذكور عائلته اسمه
FAMILY = {
    'centerStory': 'صورة داكنة كاملة', 'photoStory': 'صورة داكنة كاملة',
    'guideChapters': 'صفحة فاتحة بعناوين كبيرة', 'stepCards': 'صفحة فاتحة بعناوين كبيرة',
    'neonSwitch': 'صفحة فاتحة ببطاقات داكنة', 'scanReport': 'تقرير بالأرقام',
    'notesPage': 'دفتر ملاحظات', 'scrapGuide': 'قصاصات ولقطات',
    'oldVsNew': 'عمودان قديم/جديد', 'twoBars': 'أعمدة المبتدئ والمحترف',
    'bigReport': 'برتقالي كامل',
}
# الأنواع التحريرية التي تأخذ ألوان أي جلد (للاقتراح: ما لم يُستعمل مؤخراً)
KINDS = ['edef', 'erows', 'estat', 'equote', 'eshot', 'etesti', 'estack', 'eoffer', 'ecompare', 'efunnel',
         'epipe', 'etree', 'eladder', 'ecode', 'ebridge', 'eflow', 'evs']
COVERS = ['ehero', 'ephoto', 'ecover', 'estairs', 'estat', 'edef']


def rd(rel):
    try:
        return open(os.path.join(STUDIO, rel), encoding='utf-8').read()
    except OSError:
        return ''


FIGS = sorted(set(re.findall(r"ty === '([a-z0-9]+)'", rd('style-copy.js'))) - {'compass', 'scene'})
SCENES = sorted((set(re.findall(r'scenes\.([A-Za-z0-9_]+)\s*=', rd('motion/carousel-scenes.js') + rd('motion/my-scenes.js')))
                 | set(re.findall(r"SC3\.def\('([A-Za-z0-9_]+)'", rd('motion/carousel-3d.js') + rd('motion/my-scenes.js')))) - {'example', 'example3d'})


def load(path):
    s = open(path, encoding='utf-8').read()
    try:
        return json.loads(s[s.index('{'):s.rindex('}') + 1])
    except Exception:
        return None


def day_date(j, path):
    m = re.search(r'day-(\d{4})-(\d{2})-(\d{2})', os.path.basename(path))
    if m:
        return dt.date(int(m[1]), int(m[2]), int(m[3]))
    lab = (j or {}).get('label', '')
    m = re.search(r'(\d{4})-(\d{2})-(\d{2})', lab)
    if m:
        return dt.date(int(m[1]), int(m[2]), int(m[3]))
    for i, names in enumerate(MONTHS, 1):
        m = re.search(r'(\d{1,2})\s+(?:' + '|'.join(names) + r')\s+(\d{4})', lab)
        if m:
            return dt.date(int(m[2]), i, int(m[1]))
    return None


MONTHS = [('يناير', 'جانفي', 'كانون الثاني'), ('فبراير', 'فيفري', 'شباط'), ('مارس', 'آذار'), ('أبريل', 'ابريل', 'أفريل', 'نيسان'),
          ('مايو', 'ماي', 'أيار'), ('يونيو', 'جوان', 'حزيران'), ('يوليو', 'جويلية', 'تموز'), ('أغسطس', 'اغسطس', 'أوت', 'آب'),
          ('سبتمبر', 'أيلول'), ('أكتوبر', 'اكتوبر', 'تشرين الأول'), ('نوفمبر', 'تشرين الثاني'), ('ديسمبر', 'كانون الأول')]


def print_(c):
    """بصمة الكاروسيل كما يراها المتابع."""
    S = [s for s in c.get('slides', []) if s.get('kind') != 'cta']
    cov = S[0] if S else {}
    inner = S[1:]
    figs = set()
    for s in S:
        f = s.get('fig') or {}
        if f.get('type') == 'scene':
            figs.add('scene:' + str(f.get('name')))
        elif f.get('type'):
            figs.add(f['type'] + ('@top' if f.get('place') == 'top' else ''))
    skin = c.get('skin') or c.get('look') or '—'
    return {
        'id': c.get('id'), 'skin': skin, 'family': FAMILY.get(skin, skin),
        'cover': (cov.get('kind'), bool(cov.get('photo'))),
        'seq': [s.get('kind') + ('/' + (s.get('fig') or {}).get('type', '') if s.get('fig') else '') for s in inner],
        'kinds': [s.get('kind') for s in inner], 'figs': figs, 'n': len(S),
    }


def sim(a, b):
    """تشابه من 0 إلى 7: الجلد 2، الغلاف 1، التسلسل 2، الرسوم 2."""
    sc, why = 0.0, []
    if a['skin'] == b['skin']:
        sc += 2; why.append('الجلد نفسه')
    if a['cover'] == b['cover']:
        sc += 1; why.append('الغلاف نفسه')
    r = difflib.SequenceMatcher(None, a['seq'], b['seq']).ratio()
    if a['kinds'] == b['kinds'] or r >= 0.85:
        sc += 2; why.append('تسلسل الشرائح نفسه')
    elif r >= 0.6:
        sc += 1; why.append('تسلسل قريب')
    if a['figs'] and b['figs']:
        jc = len(a['figs'] & b['figs']) / len(a['figs'] | b['figs'])
        if jc >= 0.25:
            sc += 2 * jc; why.append('رسوم مشتركة: ' + '، '.join(sorted(a['figs'] & b['figs'])))
    return round(sc, 1), why


def history(today):
    """تاريخ → بصمات كاروسيلاته، من الأرشيف (تُستبعد المسودات -v1)."""
    h = {}
    for p in sorted(glob.glob(os.path.join(STUDIO, 'archive', 'day-20*.js'))):
        if re.search(r'-v\d', os.path.basename(p)):
            continue
        j = load(p); d = day_date(j, p)
        if not d or d >= today:
            continue
        h.setdefault(d, []).extend(print_(c) for c in (j or {}).get('carousels', []))
    return h


def main():
    a = sys.argv
    dayf = os.path.join(STUDIO, a[a.index('--day') + 1]) if '--day' in a else os.path.join(STUDIO, 'day.js')
    cur = load(dayf)
    today = day_date(cur, dayf)
    if '--date' in a:
        today = dt.date.fromisoformat(a[a.index('--date') + 1])
    if not today:
        today = dt.date.today()
        print('تنبيه: لا تاريخ في DAY.label (مثل «20 ديسمبر 2026» أو 2026-12-20)، فأقارن بتاريخ اليوم ' + today.isoformat())
    h = history(today)
    week0 = today - dt.timedelta(days=(today.weekday() - WEEK_START) % 7)
    recent = [(d, p) for d, ps in h.items() if (today - d).days <= WINDOW for p in ps]
    yday = max([d for d in h if d < today], default=None)
    y_fams = {p['family'] for p in h.get(yday, [])}
    week_sk = {p['skin']: d for d, p in recent if d >= week0}
    print('اليوم %s · النافذة آخر %d أيام · البارحة %s: %s' % (
        today, WINDOW, yday, '، '.join(p['skin'] for p in h.get(yday, [])) or '—'))

    bad = 0
    if '--suggest' not in a:
        mine = [print_(c) for c in (cur or {}).get('carousels', [])]
        for i, p in enumerate(mine):
            msgs = []
            best = max(((sim(p, q), d, q) for d, q in recent), key=lambda x: x[0][0], default=None)
            if best:
                (sc, why), d, q = best
                if sc >= 4:
                    msgs.append('BAD توأم %s (%s) بتشابه %s من 7: %s. غيّر التكوين من الفكرة: الغلاف، أو ترتيب الشرائح، أو الرسوم' % (q['id'], d, sc, '، '.join(why))); bad += 1
                elif sc >= 3:
                    msgs.append('WARN قريب من %s (%s) بتشابه %s: %s' % (q['id'], d, sc, '، '.join(why)))
            if p['skin'] in week_sk and not any(m.startswith('BAD توأم') for m in msgs):
                msgs.append('WARN الجلد استُعمل هذا الأسبوع (%s): مسموح بتكوين مختلف' % week_sk[p['skin']])
            if p['family'] in y_fams:
                msgs.append('WARN شكل الجلد «%s» مثل البارحة' % p['family'])
            for o in mine[:i]:
                if p['skin'] in ('—', '', None):  # قالب غير تحريري: لا جلد، فالحكم على الغلاف فقط
                    if o['cover'] == p['cover']:
                        msgs.append('WARN الغلاف نفسه مثل %s اليوم' % o['id'])
                elif o['skin'] == p['skin']:
                    msgs.append('BAD الجلد نفسه في كاروسيل آخر اليوم (%s)' % o['id']); bad += 1
                elif o['cover'] == p['cover'] and o['family'] == p['family']:
                    msgs.append('BAD الغلاف والشكل مثل %s اليوم' % o['id']); bad += 1
            if len(p['kinds']) >= 4:
                top = max(set(p['kinds']), key=p['kinds'].count)
                if p['kinds'].count(top) / len(p['kinds']) > 0.7:
                    msgs.append('WARN %d من %d شرائح داخلية %s' % (p['kinds'].count(top), len(p['kinds']), top))
            ok = not any(m.startswith('BAD') for m in msgs)
            print('%s %s %s · غلاف %s · %s' % ('ok ' if ok else 'BAD', p['id'], p['skin'], p['cover'][0], ' ؛ '.join(msgs) or 'مختلف عن آخر 7 أيام'))

    # اقتراحات من الفكرة لا من القوالب: ما لم يُستعمل مؤخراً من الأنواع والرسوم والمشاهد والجلود
    used_k = {k for _, p in recent for k in p['kinds'] + [p['cover'][0]]}
    used_f = {f.split('@')[0] for _, p in recent for f in p['figs']}
    last = {}
    for d, ps in h.items():
        for p in ps:
            last[p['skin']] = max(last.get(p['skin'], d), d)
    sk = sorted((s for s in FAMILY if s not in week_sk), key=lambda s: last.get(s, dt.date(2000, 1, 1)))
    print('جلود لم تُستعمل هذا الأسبوع (الأقدم أولاً): ' + ('، '.join(sk) or '— (أعد استعمال جلد بتكوين مختلف)'))
    print('أنواع شرائح لم تُستعمل في آخر %d أيام: %s' % (WINDOW, '، '.join(k for k in dict.fromkeys(KINDS + COVERS) if k not in used_k)))
    print('رسوم لم تُستعمل: %s' % '، '.join(f for f in FIGS if f not in used_f))
    print('مشاهد لم تُستعمل: %s' % '، '.join(s for s in SCENES if 'scene:' + s not in used_f))
    print('الجلد نقطة انطلاق: اختر الشكل من الفكرة أولاً (reference/idea-first.md)، ثم الجلد الذي يناسب إحساسها.')
    print('كاروسيلات %s | أخطاء %d' % ('—' if '--suggest' in a else len((cur or {}).get('carousels', [])), bad))
    sys.exit(1 if bad else 0)


if __name__ == '__main__':
    main()
