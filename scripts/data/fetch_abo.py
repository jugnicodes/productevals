"""Fetch + normalize Amazon Berkeley Objects (ABO) listings for caseId 'listing'.
Source: https://amazon-berkeley-objects.s3.amazonaws.com/index.html  (CC BY 4.0)
Usage: python -E -P scripts/data/fetch_abo.py <projectRoot>
"""
import gzip, json, csv, random, sys, os, io, time, urllib.request, collections
from PIL import Image

ROOT = sys.argv[1]
CACHE = os.path.join(ROOT, 'data', 'cache', 'abo')
OUT_IMG = os.path.join(ROOT, 'public', 'cases', 'listing', 'img')
BASE = 'https://amazon-berkeley-objects.s3.amazonaws.com/'
N = 240
SEED = 20261221
os.makedirs(CACHE, exist_ok=True); os.makedirs(OUT_IMG, exist_ok=True)

def dl(rel):
    p = os.path.join(CACHE, rel.replace('/', '_'))
    if not os.path.exists(p):
        urllib.request.urlretrieve(BASE + rel, p)
    return p

def en(vals):
    if not vals: return []
    out = [v.get('value') for v in vals if str(v.get('language_tag', '')).startswith('en_')]
    return [str(x).strip() for x in out if x is not None and str(x).strip()]

def first(vals):
    e = en(vals); return e[0] if e else None

def any_val(vals):
    if not vals: return None
    v = vals[0].get('value'); return str(v) if v is not None else None

# image metadata
imgs = {}
with gzip.open(dl('images/metadata/images.csv.gz'), 'rt', encoding='utf-8') as f:
    for r in csv.DictReader(f):
        imgs[r['image_id']] = r

cands = []
for i in range(16):
    rel = f'listings/metadata/listings_{i:x}.json.gz'
    with gzip.open(dl(rel), 'rt', encoding='utf-8') as f:
        for line in f:
            d = json.loads(line)
            title = first(d.get('item_name'))
            mid = d.get('main_image_id')
            if not title or not mid or mid not in imgs: continue
            if max(int(imgs[mid]['height']), int(imgs[mid]['width'])) < 600: continue  # need a sharp main image
            pt = any_val(d.get('product_type')) or 'UNKNOWN'
            rec = {
                'id': d['item_id'],
                'title': title,
                'brand': first(d.get('brand')),
                'productType': pt,
                'color': first(d.get('color')),
                'material': first(d.get('material')),
                'style': first(d.get('style')),
                'keywords': list(dict.fromkeys(en(d.get('item_keywords'))))[:15],
                'bulletPoints': en(d.get('bullet_point'))[:8],
                'country': d.get('country'),
                '_img': imgs[mid],
            }
            score = sum(bool(rec[k]) for k in ('brand', 'color', 'material', 'style')) + bool(rec['keywords']) + bool(rec['bulletPoints'])
            if score >= 4 and rec['color']:
                cands.append(rec)
print('candidates', len(cands))

GROUPS = {
    'furniture': {'CHAIR', 'SOFA', 'TABLE', 'OTTOMAN', 'STOOL_SEATING', 'BED', 'DESK', 'SHELF', 'CABINET', 'DRESSER', 'BENCH', 'HEADBOARD', 'FURNITURE', 'BED_FRAME', 'BEAN_BAG_CHAIR', 'AV_FURNITURE'},
    'shoes': {'SHOES', 'BOOT', 'SANDAL', 'TECHNICAL_SPORT_SHOE'},
    'home_decor': {'HOME', 'HOME_FURNITURE_AND_DECOR', 'RUG', 'WALL_ART', 'PILLOW', 'PLANTER', 'VASE', 'CANDLE', 'CANDLE_HOLDER', 'CLOCK', 'HOME_MIRROR', 'PICTURE_FRAME', 'CURTAIN', 'BASKET'},
    'lighting': {'LIGHT_FIXTURE', 'LAMP', 'LIGHT_BULB', 'STRING_LIGHT', 'HOME_LIGHTING_AND_LAMPS', 'HOME_LIGHTING_ACCESSORY'},
    'kitchen': {'KITCHEN', 'SAUTE_FRY_PAN', 'JAR', 'DRINKING_CUP', 'DISHWARE_PLATE', 'DISHWARE_BOWL', 'DISHWARE_PLACE_SETTING', 'FLATWARE', 'KITCHEN_KNIFE', 'BAKING_PAN', 'DUTCH_OVENS', 'BOTTLE', 'COFFEE_MAKER', 'FOOD_BLENDER', 'TOASTER', 'PRESSURE_COOKER', 'ABIS_KITCHEN'},
    'phone_cases': {'CELLULAR_PHONE_CASE', 'PORTABLE_ELECTRONIC_DEVICE_COVER'},
    'luggage_bags': {'SUITCASE', 'LUGGAGE', 'BACKPACK', 'HANDBAG', 'TOTE_BAG', 'WALLET', 'CARRYING_CASE_OR_BAG', 'COSMETIC_CASE'},
    'jewelry': {'FINENECKLACEBRACELETANKLET', 'FINERING', 'FINEEARRING', 'NECKLACE', 'EARRING', 'RING', 'BRACELET', 'FASHIONNECKLACEBRACELETANKLET', 'FASHIONEARRING', 'FASHIONRING', 'WATCH'},
    'bed_bath': {'HOME_BED_AND_BATH', 'FLAT_SHEET', 'TOWEL_HOLDER', 'SHOWERHEAD', 'FAUCET', 'TOILET_PAPER_HOLDER', 'LAUNDRY_HAMPER'},
    'office': {'OFFICE_PRODUCTS', 'STORAGE_BINDER', 'FILE_FOLDER', 'WRITING_INSTRUMENT', 'LABEL', 'STAPLER', 'SELF_STICK_NOTE', 'MARKING_PEN', 'WRITING_BOARD'},
    'electronics_accessories': {'WIRELESS_ACCESSORY', 'HEADPHONES', 'ELECTRONIC_ADAPTER', 'CHARGING_ADAPTER', 'SPEAKERS', 'ELECTRONIC_CABLE', 'INPUT_MOUSE', 'KEYBOARDS', 'SCREEN_PROTECTOR', 'MULTIPORT_HUB', 'POWER_STRIP', 'BATTERY', 'PORTABLE_AUDIO'},
    'storage_hardware': {'HARDWARE_HANDLE', 'STORAGE_HOOK', 'STORAGE_BOX', 'STORAGE_RACK', 'STORAGE_DRAWER', 'CLOTHES_HANGER', 'CLOTHES_RACK', 'HARDWARE', 'HARDWARE_HINGE', 'LOCK'},
}
T2G = {t: g for g, ts in GROUPS.items() for t in ts}
PER_GROUP = N // len(GROUPS)  # 20
rng = random.Random(SEED)
by = collections.defaultdict(lambda: collections.defaultdict(list))  # group -> type -> recs
for r in cands:
    g = T2G.get(r['productType'])
    if g: by[g][r['productType']].append(r)
picked = []
taken = collections.Counter()
for g in GROUPS:
    tmap = by[g]
    for t in sorted(tmap): rng.shuffle(tmap[t])
    order = sorted(tmap)
    got = 0
    while got < PER_GROUP and any(tmap[t] for t in order):
        for t in order:
            if got >= PER_GROUP: break
            if tmap[t]:
                rec = tmap[t].pop(); rec['category'] = g; picked.append(rec); taken[g] += 1; got += 1
print('picked by group', dict(taken))
records = []
for r in picked:
    im = r.pop('_img')
    out = os.path.join(OUT_IMG, r['id'] + '.jpg')
    if not os.path.exists(out):
        for attempt in range(3):
            try:
                data = urllib.request.urlopen(BASE + 'images/original/' + im['path'], timeout=30).read(); break
            except Exception as e:
                print('retry', r['id'], e); time.sleep(2)
        else:
            continue
        img = Image.open(io.BytesIO(data)).convert('RGB')
        img.thumbnail((640, 640))
        img.save(out, 'JPEG', quality=80, optimize=True)
    with Image.open(out) as img:
        w, h = img.size
    r.update({'imageW': w, 'imageH': h, 'img': f'/cases/listing/img/{r["id"]}.jpg',
              'sourceUrl': f'https://www.amazon.com/dp/{r["id"]}'})
    records.append(r)

doc = {'caseId': 'listing', 'source': {
    'name': 'Amazon Berkeley Objects (ABO)',
    'url': 'https://amazon-berkeley-objects.s3.amazonaws.com/index.html',
    'license': 'CC BY 4.0', 'licenseUrl': 'https://creativecommons.org/licenses/by/4.0/',
    'citation': 'Collins, J. et al. "ABO: Dataset and Benchmarks for Real-World 3D Object Understanding." CVPR 2022.',
    'retrieved': '2026-12-21',
    'notes': f'Sampled {len(records)} listings with an English (en_*) title, a main image and color, balanced 20 per category group (12 groups: furniture, shoes, home decor, lighting, kitchen, phone cases, luggage/bags, jewelry, bed/bath, office, electronics accessories, storage/hardware), round-robin across ABO product_type within a group (seed {SEED}). "category" = our group label. Main image >=600px on longest side, fetched from images/original and resized to max 640px JPEG q80. sourceUrl is the amazon.com /dp/ link derived from item_id (listing may be on another marketplace or delisted). "country" = source marketplace.'},
    'records': records}
with open(os.path.join(ROOT, 'data', 'raw', 'listing.json'), 'w', encoding='utf-8') as f:
    json.dump(doc, f, ensure_ascii=False, indent=1)
print('wrote', len(records))
