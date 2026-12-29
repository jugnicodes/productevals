"""Build data/raw/reviews.json from Amazon Reviews 2023 (McAuley Lab, UCSD).

Downloads (into data/cache/amazon/), B=https://huggingface.co/datasets/McAuley-Lab/Amazon-Reviews-2023/resolve/main/raw
  review heads (first ~20 MB of each category file, HTTP range):  curl -L -r 0-20000000 -o <Cat>.part $B/review_categories/<Cat>.jsonl
  full product metadata:                                           curl -L -o meta_<Cat>.jsonl $B/meta_categories/meta_<Cat>.jsonl
  Categories: All_Beauty, Appliances, Health_and_Personal_Care, Video_Games
Run: python -I scripts/data/build_reviews.py <project_root>
Selection (seed 13): per category, among products with >=30 reviews in the streamed head and >=12% of reviews at <=2 stars,
take the 3 with the most reviews that have metadata; per product keep up to 36 reviews: up to 9 at 1-2 stars, up to 5 at 3 stars,
remaining 4-5 stars (random, seeded). Reviews deduplicated by (user_id, timestamp); malformed lines (range boundary) skipped.
"""
import json, os, random, re, sys, collections, html

ROOT = sys.argv[1] if len(sys.argv) > 1 else '.'
C = os.path.join(ROOT, 'data/cache/amazon')
OUT = os.path.join(ROOT, 'data/raw/reviews.json')
CATS = {'All_Beauty': 'Beauty', 'Appliances': 'Appliances', 'Health_and_Personal_Care': 'Health & Personal Care', 'Video_Games': 'Video Games'}


def lines(path):
    with open(path, 'rb') as f:
        for l in f:
            try:
                yield json.loads(l)
            except Exception:
                continue


def clean(t, n):
    t = html.unescape(re.sub(r'<br\s*/?>', '\n', t or '')).strip()
    t = re.sub(r'[ \t]+', ' ', t)
    if len(t) > n:
        t = t[:n].rsplit(' ', 1)[0].rstrip(',;:') + '...'
    return t


def main():
    rng = random.Random(13)
    products = []
    for cat, label in CATS.items():
        revs = collections.defaultdict(dict)
        for d in lines(os.path.join(C, cat + '.part')):
            if not d.get('text'): continue
            revs[d['parent_asin']][(d['user_id'], d['timestamp'])] = d
        cands = []
        for a, m in revs.items():
            rs = list(m.values())
            low = sum(1 for r in rs if r['rating'] <= 2)
            if len(rs) >= 30 and low / len(rs) >= 0.12:
                cands.append((len(rs), a))
        cands.sort(reverse=True)
        want = {a for _, a in cands[:12]}
        meta = {}
        for d in lines(os.path.join(C, 'meta_' + cat + '.jsonl')):
            if d.get('parent_asin') in want and d.get('title'):
                meta[d['parent_asin']] = d
        picked = [a for _, a in cands if a in meta][:3]
        for a in picked:
            rs = sorted(revs[a].values(), key=lambda r: r['timestamp'])
            rng.shuffle(rs)
            low = [r for r in rs if r['rating'] <= 2][:9]
            mid = [r for r in rs if r['rating'] == 3][:5]
            high = [r for r in rs if r['rating'] >= 4][:36 - len(low) - len(mid)]
            sel = sorted(low + mid + high, key=lambda r: -r['timestamp'])
            m = meta[a]
            products.append({
                'id': a, 'title': clean(m['title'], 200), 'category': label, 'store': m.get('store'),
                'price': m.get('price'), 'averageRating': m.get('average_rating'), 'ratingCount': m.get('rating_number'),
                'features': [clean(f, 200) for f in (m.get('features') or [])[:5]],
                'reviews': [{'id': f'{a}-r{i + 1:02d}', 'rating': int(r['rating']), 'title': clean(r.get('title'), 150),
                             'text': clean(r['text'], 600), 'helpful': r.get('helpful_vote', 0), 'verified': bool(r.get('verified_purchase')),
                             'date': __import__('datetime').datetime.utcfromtimestamp(r['timestamp'] / 1000).strftime('%Y-%m-%d')}
                            for i, r in enumerate(sel)],
            })
            print(label, a, len(sel), collections.Counter(r['rating'] for r in sel), products[-1]['title'][:70])
    doc = {
        'caseId': 'reviews',
        'source': {
            'name': 'Amazon Reviews 2023 (McAuley Lab, UC San Diego)',
            'url': 'https://amazon-reviews-2023.github.io/',
            'license': 'Research use (no explicit open license; dataset released by McAuley Lab for research purposes)',
            'licenseUrl': 'https://amazon-reviews-2023.github.io/',
            'citation': 'Hou, Li, He, Yan, Chen, McAuley. 2024. Bridging Language and Items for Retrieval and Recommendation. arXiv:2403.03952.',
            'retrieved': '2026-12-21',
            'notes': 'Real Amazon customer reviews (May 1996 - Sep 2023). 12 products = 3 each from Beauty, Appliances, Health & Personal Care, Video Games, '
                     'chosen from the first ~20 MB of each category file (HTTP range read) with >=30 reviews and >=12% at <=2 stars; up to 36 reviews per product '
                     'over-sampling 1-3 star complaints (seed 13), so rating mix is NOT the natural distribution (see averageRating/ratingCount from metadata for that). '
                     'Review text trimmed to 600 chars, HTML line breaks converted. User IDs dropped. '
                     'LICENSE CAVEAT: the dataset has no explicit license and reviews are Amazon/user content - treat as research/educational use only; '
                     'not cleared for commercial redistribution.',
        },
        'records': products,
    }
    json.dump(doc, open(OUT, 'w', encoding='utf8'), ensure_ascii=False, indent=1)
    print(len(products), os.path.getsize(OUT))


main()
