"""Prune unreferenced images, verify images open, print field coverage, merge data/raw/manifest.json.
Usage: python -E -P scripts/data/finalize.py <projectRoot>
"""
import json, os, sys
from PIL import Image
ROOT = sys.argv[1]
CASES = ['listing', 'foodlabel', 'receipts']
KEYS = {'listing': ['title', 'brand', 'productType', 'color', 'material', 'style', 'keywords', 'bulletPoints'],
        'foodlabel': ['name', 'brand', 'ingredientsText', 'allergens', 'servingSize', 'quantity', 'imgIngredients',
                      'nutriments.energy_kcal_100g', 'nutriments.sugars_100g', 'nutriments.salt_100g', 'nutriments.fiber_100g'],
        'receipts': ['lineItems', 'subtotal', 'tax', 'service', 'total']}
def get(r, k):
    for p in k.split('.'): r = (r or {}).get(p)
    return r
entries, total_bytes = [], 0
for c in CASES:
    f = os.path.join(ROOT, 'data', 'raw', f'{c}.json')
    if not os.path.exists(f): continue
    d = json.load(open(f, encoding='utf-8')); recs = d['records']
    imgdir = os.path.join(ROOT, 'public', 'cases', c, 'img')
    refs = set()
    for r in recs:
        for k in ('img', 'imgIngredients'):
            if r.get(k): refs.add(os.path.basename(r[k]))
    removed = 0
    for fn in os.listdir(imgdir):
        if fn not in refs: os.remove(os.path.join(imgdir, fn)); removed += 1
    bad = 0
    for fn in refs:
        p = os.path.join(imgdir, fn)
        try:
            with Image.open(p) as im: im.verify()
            total_bytes += os.path.getsize(p)
        except Exception: bad += 1
    cov = {k: f"{100 * sum(1 for r in recs if get(r, k) not in (None, '', [])) / len(recs):.0f}%" for k in KEYS[c]}
    print(c, len(recs), 'images', len(refs), 'bad', bad, 'pruned', removed, cov)
    entries.append({'caseId': c, 'file': f'data/raw/{c}.json', 'count': len(recs), 'source': d['source']['name'], 'license': d['source']['license']})
print('total image MB', round(total_bytes / 1e6, 2))
mp = os.path.join(ROOT, 'data', 'raw', 'manifest.json')
cur = json.load(open(mp, encoding='utf-8')) if os.path.exists(mp) else []
ids = {e['caseId'] for e in entries}
merged = [e for e in cur if e.get('caseId') not in ids] + entries
json.dump(merged, open(mp, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('manifest caseIds', [e.get('caseId') for e in merged])
