"""Fetch + normalize Open Food Facts products for caseId 'foodlabel'.
Source: https://world.openfoodfacts.org  (database ODbL 1.0, images CC BY-SA 3.0)
The classic /api/v2/search endpoint now requires a logged-in account, so we use the
official Search-a-licious API (https://search.openfoodfacts.org/docs) instead.
Usage: python -E -P scripts/data/fetch_off.py <projectRoot>
"""
import json, os, sys, io, time, random, urllib.request, urllib.parse, collections
from PIL import Image

ROOT = sys.argv[1]
CACHE = os.path.join(ROOT, 'data', 'cache', 'off')
OUT_IMG = os.path.join(ROOT, 'public', 'cases', 'foodlabel', 'img')
os.makedirs(CACHE, exist_ok=True); os.makedirs(OUT_IMG, exist_ok=True)
UA = {'User-Agent': 'EvalsLab-dataprep/0.1'}
SEED = 20261221
# Search-a-licious names the taxonomy fields 'allergens', 'categories', 'countries' (not *_tags)
FIELDS = 'code,product_name,brands,lang,ingredients_text,allergens,traces,nutriments,serving_size,quantity,image_front_url,image_nutrition_url,image_ingredients_url,categories,countries'
# slice -> (query, quota)
BASEQ = 'states_tags:"en:nutrition-photo-selected" AND states_tags:"en:ingredients-completed" AND states_tags:"en:nutrition-facts-completed"'
SLICES = {
    'en': ('lang:en AND ' + BASEQ, 25),
    'fr': ('lang:fr AND ' + BASEQ, 22),
    'de': ('lang:de AND ' + BASEQ, 20),
    'es': ('lang:es AND ' + BASEQ, 20),
    'it': ('lang:it AND ' + BASEQ, 18),  # note: Search-a-licious field is 'countries', not 'countries_tags'
    'india': ('countries:"en:india" AND states_tags:"en:nutrition-photo-selected"', 15),
}

def get(url, binary=False):
    for a in range(4):
        try:
            return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60).read()
        except Exception as e:
            print('retry', url[:90], e); time.sleep(3 * (a + 1))
    return None

def search(slice_, q):
    p = os.path.join(CACHE, f'search_{slice_}.json')
    if os.path.exists(p): return json.load(open(p, encoding='utf-8'))
    hits = []
    for page in (1, 2):
        url = 'https://search.openfoodfacts.org/search?' + urllib.parse.urlencode(
            {'q': q, 'page_size': 100, 'page': page, 'sort_by': '-unique_scans_n', 'fields': FIELDS})
        b = get(url); time.sleep(1.0)
        if b: hits += json.loads(b).get('hits', [])
    json.dump(hits, open(p, 'w', encoding='utf-8'), ensure_ascii=False)
    return hits

def full(url):  # nutrition_xx.REV.400.jpg -> nutrition_xx.REV.full.jpg
    return url.replace('.400.jpg', '.full.jpg') if url else None

def save(url, out):
    if os.path.exists(out): return True
    b = get(url)
    if not b: return False
    try:
        img = Image.open(io.BytesIO(b)).convert('RGB')
    except Exception as e:
        print('bad image', url, e); return False
    img.thumbnail((640, 640)); img.save(out, 'JPEG', quality=80, optimize=True)
    time.sleep(0.4)
    return True

N_KEYS = {'energy_kcal_100g': 'energy-kcal_100g', 'fat_100g': 'fat_100g', 'saturated_fat_100g': 'saturated-fat_100g',
          'carbohydrates_100g': 'carbohydrates_100g', 'sugars_100g': 'sugars_100g', 'protein_100g': 'proteins_100g',
          'salt_100g': 'salt_100g', 'sodium_100g': 'sodium_100g', 'fiber_100g': 'fiber_100g'}

rng = random.Random(SEED)
seen, records = set(), []
for sl, (q, quota) in SLICES.items():
    hits = search(sl, q)
    ok = []
    for h in hits:
        n = h.get('nutriments') or {}
        if not (h.get('product_name') and h.get('image_nutrition_url') and n.get('energy-kcal_100g') is not None): continue
        if len(str(h.get('code', ''))) < 8 or h['code'] in seen: continue
        ok.append(h)
    rng.shuffle(ok)
    by = collections.defaultdict(list)
    for h in ok:
        cats = h.get('categories') or ['none']
        by[cats[0]].append(h)
    order = sorted(by, key=lambda c: -len(by[c]))
    got = 0
    while got < quota and any(by.values()):
        for c in order:
            if got >= quota: break
            if not by[c]: continue
            h = by[c].pop(); code = h['code']
            out = os.path.join(OUT_IMG, f'{code}.jpg')
            if not save(full(h['image_nutrition_url']), out): continue
            ing = None
            if h.get('image_ingredients_url'):
                if save(full(h['image_ingredients_url']), os.path.join(OUT_IMG, f'{code}_ing.jpg')):
                    ing = f'/cases/foodlabel/img/{code}_ing.jpg'
            n = h.get('nutriments') or {}
            with Image.open(out) as im: w, hgt = im.size
            brands = h.get('brands')
            if isinstance(brands, list): brands = ', '.join(b.split(':', 1)[-1] for b in brands)
            records.append({'id': code, 'name': h['product_name'], 'brand': brands or None,
                            'lang': h.get('lang'), 'slice': sl,
                            'categories': [c.split(':', 1)[-1] for c in (h.get('categories') or [])][:6],
                            'ingredientsText': h.get('ingredients_text') or None,
                            'allergens': [a.split(':', 1)[-1] for a in (h.get('allergens') or [])],
                            'traces': [a.split(':', 1)[-1] for a in (h.get('traces') or [])],
                            'servingSize': h.get('serving_size') or None, 'quantity': h.get('quantity') or None,
                            'nutriments': {k: n.get(v) for k, v in N_KEYS.items()},
                            'img': f'/cases/foodlabel/img/{code}.jpg', 'imageW': w, 'imageH': hgt,
                            'imgIngredients': ing,
                            'sourceUrl': f'https://world.openfoodfacts.org/product/{code}'})
            seen.add(code); got += 1
    print(sl, 'hits', len(hits), 'usable', len(ok), 'picked', got)

doc = {'caseId': 'foodlabel', 'source': {
    'name': 'Open Food Facts', 'url': 'https://world.openfoodfacts.org',
    'license': 'ODbL 1.0 (database); CC BY-SA 3.0 (images); DbCL (contents)',
    'licenseUrl': 'https://opendatacommons.org/licenses/odbl/1-0/',
    'citation': 'Open Food Facts contributors, https://world.openfoodfacts.org',
    'retrieved': '2026-12-21',
    'notes': f'{len(records)} products via Search-a-licious API (search.openfoodfacts.org; classic /api/v2/search now needs login), top-scanned products per language slice (en/fr/de/es/it + India), shuffled (seed {SEED}) and round-robin by first category. Images = selected nutrition-panel (and ingredients) photos, resized max 640px; images are CC BY-SA 3.0, attribute Open Food Facts contributors. Nutriment values are crowd-sourced and may themselves contain errors. "slice" = sampling bucket.'},
    'records': records}
json.dump(doc, open(os.path.join(ROOT, 'data', 'raw', 'foodlabel.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('records', len(records))
