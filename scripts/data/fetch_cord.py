"""Fetch + normalize CORD v2 receipts for caseId 'receipts'.
Source: https://huggingface.co/datasets/naver-clova-ix/cord-v2 (CC BY 4.0)
The datasets-server /rows endpoint fails on the train split (parquet scan limit), so we
sample from the validation (100) + test (100) splits.
Usage: python -E -P scripts/data/fetch_cord.py <projectRoot>
"""
import json, os, sys, io, re, time, random, urllib.request
from PIL import Image

ROOT = sys.argv[1]
CACHE = os.path.join(ROOT, 'data', 'cache', 'cord')
OUT_IMG = os.path.join(ROOT, 'public', 'cases', 'receipts', 'img')
os.makedirs(CACHE, exist_ok=True); os.makedirs(OUT_IMG, exist_ok=True)
API = 'https://datasets-server.huggingface.co/rows?dataset=naver-clova-ix/cord-v2&config=default&split={s}&offset={o}&length=25'
SEED = 20261221; N = 120
UA = {'User-Agent': 'EvalsLab-dataprep/0.1'}

def get(url):
    for a in range(4):
        try:
            return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60).read()
        except Exception as e:
            print('retry', e); time.sleep(3 * (a + 1))
    raise RuntimeError(url)

rows = []
for split in ('validation', 'test'):
    for off in range(0, 100, 25):  # length>~50 trips the server's parquet scan limit
        p = os.path.join(CACHE, f'{split}_{off}.json')
        if not os.path.exists(p):
            b = get(API.format(s=split, o=off))
            with open(p, 'wb') as f: f.write(b)
            time.sleep(1)
        d = json.load(open(p, encoding='utf-8'))
        for r in d['rows']:
            rows.append((split, r['row_idx'], r['row']))
print('rows', len(rows))

def num(s):
    if s is None: return None
    if isinstance(s, list): s = s[0] if s else None
    if isinstance(s, dict): return None
    s = str(s).strip()
    neg = s.startswith('-') or s.startswith('(')
    m = re.search(r'[.,](\d{1,2})\s*$', s)  # trailing 1-2 digit group = decimal cents, not thousands
    frac = 0.0
    if m:
        frac = float('0.' + m.group(1)); s = s[:m.start()]
    digits = re.sub(r'[^0-9]', '', s)
    if not digits: return None
    v = int(round(int(digits) + frac))
    return -v if neg else v

def as_list(x):
    if x is None: return []
    return x if isinstance(x, list) else [x]

rng = random.Random(SEED)
rng.shuffle(rows)
records = []
for split, idx, row in rows:
    if len(records) >= N: break
    gt = json.loads(row['ground_truth'])
    gp = gt.get('gt_parse', {})
    menu = as_list(gp.get('menu'))
    items = []
    for m in menu:
        if not isinstance(m, dict): continue
        nm = m.get('nm'); nm = ' '.join(nm) if isinstance(nm, list) else nm
        items.append({'name': nm, 'qty': m.get('cnt') if not isinstance(m.get('cnt'), list) else m['cnt'][0],
                      'price': num(m.get('price')), 'priceText': m.get('price') if isinstance(m.get('price'), str) else None})
    if not items: continue
    sub = gp.get('sub_total') or {}; tot = gp.get('total') or {}
    if isinstance(sub, list): sub = sub[0] if sub else {}
    if isinstance(tot, list): tot = tot[0] if tot else {}
    total = num(tot.get('total_price'))
    if total is None: continue
    rid = f'cord-{"val" if split == "validation" else "test"}-{idx:03d}'
    out = os.path.join(OUT_IMG, rid + '.jpg')
    if not os.path.exists(out):
        img = Image.open(io.BytesIO(get(row['image']['src']))).convert('RGB')
        img.thumbnail((640, 640)); img.save(out, 'JPEG', quality=80, optimize=True)
        time.sleep(0.2)
    with Image.open(out) as im: w, h = im.size
    records.append({'id': rid, 'img': f'/cases/receipts/img/{rid}.jpg', 'imageW': w, 'imageH': h,
                    'lineItems': items, 'subtotal': num(sub.get('subtotal_price')),
                    'tax': num(sub.get('tax_price')), 'service': num(sub.get('service_price')),
                    'discount': num(sub.get('discount_price')), 'total': total, 'currency': 'IDR',
                    'raw': gp, 'sourceUrl': f'https://huggingface.co/datasets/naver-clova-ix/cord-v2/viewer/default/{split}?row={idx}'})
print('records', len(records))
doc = {'caseId': 'receipts', 'source': {
    'name': 'CORD v2 (Consolidated Receipt Dataset)', 'url': 'https://huggingface.co/datasets/naver-clova-ix/cord-v2',
    'license': 'CC BY 4.0', 'licenseUrl': 'https://creativecommons.org/licenses/by/4.0/',
    'citation': 'Park, S. et al. "CORD: A Consolidated Receipt Dataset for Post-OCR Parsing." Document Intelligence Workshop @ NeurIPS 2019.',
    'retrieved': '2026-12-21',
    'notes': f'{len(records)} receipts sampled (seed {SEED}) from the validation+test splits (train split not served by datasets-server rows API: parquet scan limit). Indonesian receipts; amounts parsed to integer IDR by stripping thousands separators ("16,500"/"16.500" -> 16500); original strings kept in raw (gt_parse) and lineItems[].priceText. Receipts with no menu items or no total excluded. Images resized to max 640px.'},
    'records': records}
json.dump(doc, open(os.path.join(ROOT, 'data', 'raw', 'receipts.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
