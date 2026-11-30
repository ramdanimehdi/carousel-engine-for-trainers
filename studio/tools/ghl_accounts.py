# -*- coding: utf-8 -*-
"""يجلب حسابات التواصل المربوطة في Social Planner داخل حساب HighLevel الفرعي الخاص بك.
التوكن لا يُكتب في أي ملف: ضعه في متغير بيئة لهذه الجلسة فقط.
  macOS/Linux:  GHL_TOKEN=pit-xxxx GHL_LOCATION_ID=xxxx python3 tools/ghl_accounts.py
  Windows PS :  $env:GHL_TOKEN='pit-xxxx'; $env:GHL_LOCATION_ID='xxxx'; python3 tools/ghl_accounts.py
أضف --write ليكتب الحسابات في brand.js (قسم ghl) دون التوكن.
الصلاحية المطلوبة للتوكن: socialplanner/account.readonly"""
import os, sys, io, re, json, urllib.request
tok, loc = os.environ.get('GHL_TOKEN', ''), os.environ.get('GHL_LOCATION_ID', '')
if not tok or not loc: print(__doc__); sys.exit(1)
req = urllib.request.Request('https://services.leadconnectorhq.com/social-media-posting/%s/accounts' % loc,
                             headers={'Authorization': 'Bearer ' + tok, 'Version': '2021-07-28', 'Accept': 'application/json'})
try: data = json.load(urllib.request.urlopen(req, timeout=30))
except Exception as e: print('فشل الطلب:', e); sys.exit(2)
res = data.get('results', data)
accs = res.get('accounts', []) if isinstance(res, dict) else []
names = {'instagram': 'انستقرام', 'facebook': 'فيسبوك', 'linkedin': 'لينكدإن', 'tiktok': 'تيكتوك', 'youtube': 'يوتيوب', 'google': 'جوجل بزنس', 'pinterest': 'بنترست', 'twitter': 'إكس', 'threads': 'ثريدز'}
out = []
for a in accs:
    plat = str(a.get('platform', '')).lower()
    nm = next((v for k, v in names.items() if k in plat), a.get('platform', '')) or a.get('name', '')
    out.append({'id': a.get('id'), 'name': nm, 'on': plat.startswith(('instagram', 'facebook'))})
    print('-', plat, '|', a.get('name'), '|', a.get('id'))
if '--write' in sys.argv:
    p = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'brand.js')
    t = io.open(p, encoding='utf-8').read()
    b = json.loads(re.search(r'var BRAND\s*=\s*(\{.*\})\s*;?\s*$', t, re.S).group(1))
    b.setdefault('ghl', {}).update({'locationId': loc, 'accounts': out})
    io.open(p, 'w', encoding='utf-8').write('var BRAND = ' + json.dumps(b, ensure_ascii=False, indent=2) + ';\n')
    print('كُتبت %d حسابات في brand.js (بلا توكن).' % len(out))
