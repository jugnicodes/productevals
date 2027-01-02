"""Build data/raw/support.json from the Bitext customer-support LLM chatbot training dataset (CDLA-Sharing-1.0).

Download:
  curl -L -o data/cache/bitext/bitext.csv \
    https://huggingface.co/datasets/bitext/Bitext-customer-support-llm-chatbot-training-dataset/resolve/main/Bitext_Sample_Customer_Support_Training_Dataset_27K_responses-v11.csv
Run: python -I scripts/data/build_support.py <project_root>
Sampling (seed 11): all 27 intents / 11 categories; 9 per intent (3 intents trimmed to 8 -> 240), greedily
maximising coverage of Bitext language-variation flags (e.g. Z = typos, Q = colloquial, P = polite, K = keyword-style...).
"""
import csv, json, os, random, sys

ROOT = sys.argv[1] if len(sys.argv) > 1 else '.'
SRC = os.path.join(ROOT, 'data/cache/bitext/bitext.csv')
OUT = os.path.join(ROOT, 'data/raw/support.json')
FLAG_MEANING = {
    # verbatim-ish from the dataset README "Language Generation Tags"; S and V occur in the data but are undocumented
    'B': 'basic syntactic structure', 'L': 'semantic variations (synonyms, hyphens, compounding)',
    'M': 'morphological variation (inflectional/derivational)', 'I': 'interrogative structure',
    'C': 'coordinated syntactic structure', 'N': 'negation', 'P': 'politeness variation', 'Q': 'colloquial variation',
    'W': 'offensive language', 'K': 'keyword mode', 'E': 'use of abbreviations', 'Z': 'errors and typos',
    'D': 'indirect speech', 'G': 'regional variations', 'R': 'respect structures', 'Y': 'code switching',
    'S': '(undocumented in README)', 'V': '(undocumented in README)',
}


def main():
    rows = list(csv.DictReader(open(SRC, encoding='utf8')))
    rng = random.Random(11)
    by_intent = {}
    for r in rows:
        by_intent.setdefault(r['intent'], []).append(r)
    intents = sorted(by_intent)
    short = set(rng.sample(intents, 3))
    picked = []
    for it in intents:
        pool = by_intent[it][:]
        rng.shuffle(pool)
        want = 8 if it in short else 9
        chosen, covered = [], set()
        for _ in range(want):
            best = max(pool, key=lambda r: (len(set(r['flags']) - covered), len(r['flags'])) if len(covered) < len(FLAG_MEANING) else 0)
            # once a few rare flags are covered, fall back to shuffle order for naturalness
            if not (set(best['flags']) - covered):
                best = pool[0]
            pool.remove(best)
            covered |= set(best['flags'])
            chosen.append(best)
        picked.extend(chosen)
    rng.shuffle(picked)
    recs = []
    for i, r in enumerate(picked):
        resp = r['response'].strip()
        if len(resp) > 1500:
            resp = resp[:1500].rsplit(' ', 1)[0] + ' ...'
        recs.append({'id': f'sup-{i + 1:03d}', 'text': r['instruction'].strip(), 'intent': r['intent'],
                     'category': r['category'], 'flags': r['flags'], 'referenceResponse': resp})
    doc = {
        'caseId': 'support',
        'source': {
            'name': 'Bitext Customer Support LLM Chatbot Training Dataset (v11, 27K)',
            'url': 'https://huggingface.co/datasets/bitext/Bitext-customer-support-llm-chatbot-training-dataset',
            'license': 'CDLA-Sharing-1.0',
            'licenseUrl': 'https://cdla.dev/sharing-1-0/',
            'citation': 'Bitext Innovations. Bitext Customer Support LLM Chatbot Training Dataset (2023).',
            'retrieved': '2026-12-21',
            'notes': 'Customer utterances are synthetic-but-curated by Bitext (hybrid generation), not real customer logs. '
                     'Placeholders like {{Order Number}} are in the original. 240 rows: all 27 intents across 11 categories, 8-9 per intent, '
                     'seed 11, chosen to cover all language-variation flags. referenceResponse = Bitext\'s gold agent response (trimmed to 1500 chars). '
                     'CDLA-Sharing permits commercial use; redistributed data must stay under CDLA-Sharing. Flag legend: '
                     + '; '.join(f'{k}={v}' for k, v in FLAG_MEANING.items()),
        },
        'flagLegend': FLAG_MEANING,
        'records': recs,
    }
    json.dump(doc, open(OUT, 'w', encoding='utf8'), ensure_ascii=False, indent=1)
    import collections
    print(len(recs), os.path.getsize(OUT), collections.Counter(c for r in recs for c in r['flags']))


main()
