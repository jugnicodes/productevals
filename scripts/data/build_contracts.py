"""Build data/raw/contracts.json from CUAD v1 (CC BY 4.0).

Download: curl -L -o data/cache/cuad/data.zip https://github.com/TheAtticusProject/cuad/raw/main/data.zip
          (zip contains CUADv1.json, SQuAD-2.0 format; read in-memory, nothing executed)
Run: python -I scripts/data/build_contracts.py <project_root>
Selection (seed 5): 15 contracts (distinct agreement types where possible) x 10 of 12 clause categories = 150 QAs,
~30% with no answer. Excerpt = a window of the contract (~1500 chars) around the first answer span, or, for
no-answer items, around the first keyword hit for the category (a tempting-but-not-answering section), else the start.
answers[].start is relative to the excerpt; excerptStart is the absolute char offset into the full contract text,
so contractText[excerptStart + start : ... + len(text)] == text.
"""
import json, os, random, re, sys, zipfile, collections

ROOT = sys.argv[1] if len(sys.argv) > 1 else '.'
ZIP = os.path.join(ROOT, 'data/cache/cuad/data.zip')
OUT = os.path.join(ROOT, 'data/raw/contracts.json')
CATS = ['Governing Law', 'Termination For Convenience', 'Cap On Liability', 'Exclusivity', 'Non-Compete',
        'Renewal Term', 'Change Of Control', 'Anti-Assignment', 'Audit Rights', 'Insurance', 'License Grant',
        'Warranty Duration']
KEYWORDS = {
    'Governing Law': r'govern|laws of', 'Termination For Convenience': r'terminat', 'Cap On Liability': r'liabilit',
    'Exclusivity': r'exclusiv', 'Non-Compete': r'compet', 'Renewal Term': r'renew|term of', 'Change Of Control': r'control|merger',
    'Anti-Assignment': r'assign', 'Audit Rights': r'audit|records|inspect', 'Insurance': r'insur',
    'License Grant': r'licen', 'Warranty Duration': r'warrant',
}
WIN = 1500


def window(ctx, a, b):
    """Return [s,e) covering [a,b) with ~WIN chars, snapped to whitespace."""
    span = b - a
    pad = max(150, (WIN - span) // 2)
    s, e = max(0, a - pad), min(len(ctx), b + pad)
    if s > 0:
        k = ctx.rfind('\n', s - 200, s)
        s = k + 1 if k != -1 else (ctx.find(' ', s) + 1 or s)
    if e < len(ctx):
        k = ctx.find('\n', e, e + 200)
        e = k if k != -1 else (ctx.rfind(' ', b, e) if ctx.rfind(' ', b, e) > b else e)
    return s, e


def main():
    d = json.loads(zipfile.ZipFile(ZIP).read('CUADv1.json'))
    rng = random.Random(5)
    cands = []
    for c in d['data']:
        p = c['paragraphs'][0]
        ctx = p['context']
        qa = {q['id'].split('__')[-1]: q for q in p['qas']}
        answered = [k for k in CATS if qa[k]['answers']]
        if not (6 <= len(answered) <= 9) or len(ctx) > 120000: continue
        kind = re.sub(r'^[\d.]+_|\d+$|_New$', '', c['title'].split('-')[-1].strip()).split('_')[0].strip().upper()
        cands.append((c['title'], ctx, qa, answered, kind))
    rng.shuffle(cands)
    cands.sort(key=lambda x: -len(x[3]))
    chosen, kinds = [], collections.Counter()
    for cd in cands:  # prefer distinct agreement types
        if kinds[cd[4]] == 0 and len(chosen) < 15:
            chosen.append(cd); kinds[cd[4]] += 1
    for cd in cands:
        if len(chosen) >= 15: break
        if cd not in chosen and kinds[cd[4]] < 2:
            chosen.append(cd); kinds[cd[4]] += 1
    recs = []
    for title, ctx, qa, answered, kind in chosen:
        unanswered = [k for k in CATS if k not in answered]
        n_un = min(3, len(unanswered))
        cats = rng.sample(unanswered, n_un) + rng.sample(answered, min(len(answered), 10 - n_un))
        cats = [k for k in CATS if k in cats]
        for k in cats:
            q = qa[k]
            ans = sorted(q['answers'], key=lambda a: a['answer_start'])
            if ans:
                a0 = ans[0]
                s, e = window(ctx, a0['answer_start'], a0['answer_start'] + len(a0['text']))
            else:
                m = re.search(KEYWORDS[k], ctx[300:], re.I)
                at = (m.start() + 300) if m else 0
                s, e = window(ctx, at, at + 1)
            exc = ctx[s:e]
            inside, seen = [], set()
            for a in ans:
                st = a['answer_start']
                if s <= st and st + len(a['text']) <= e and (st, a['text']) not in seen:
                    seen.add((st, a['text']))
                    assert ctx[st:st + len(a['text'])] == a['text']
                    inside.append({'text': a['text'], 'start': st - s})
            recs.append({
                'id': None, 'contract': title, 'agreementType': kind.title(), 'category': k,
                'question': q['question'], 'excerpt': exc, 'excerptStart': s, 'contractLength': len(ctx),
                'answers': inside, 'answersOutsideExcerpt': len({(a['answer_start'], a['text']) for a in ans}) - len(inside),
                'cuadId': q['id'],
            })
    for i, r in enumerate(recs):
        r['id'] = f'cuad-{i + 1:03d}'
        for a in r['answers']:
            assert r['excerpt'][a['start']:a['start'] + len(a['text'])] == a['text']
    doc = {
        'caseId': 'contracts',
        'source': {
            'name': 'CUAD v1 - Contract Understanding Atticus Dataset',
            'url': 'https://www.atticusprojectai.org/cuad',
            'license': 'CC BY 4.0',
            'licenseUrl': 'https://creativecommons.org/licenses/by/4.0/',
            'citation': 'Hendrycks, Burns, Chen, Ball. 2021. CUAD: An Expert-Annotated NLP Dataset for Legal Contract Review. NeurIPS Datasets and Benchmarks.',
            'retrieved': '2026-12-21',
            'notes': 'Contracts are public SEC EDGAR filings; labels by The Atticus Project, downloaded from github.com/TheAtticusProject/cuad data.zip (CUADv1.json). '
                     '15 contracts x 10 of 12 clause categories, seed 5. answers = gold spans that fall fully inside the excerpt (start relative to excerpt); '
                     'answersOutsideExcerpt counts other gold spans elsewhere in the contract. Empty answers with answersOutsideExcerpt=0 = genuinely no such clause. '
                     'No-answer excerpts are centred on a category keyword hit (looks relevant but does not contain the clause). Commercial use allowed with attribution.',
        },
        'records': recs,
    }
    json.dump(doc, open(OUT, 'w', encoding='utf8'), ensure_ascii=False, indent=1)
    none = sum(1 for r in recs if not r['answers'] and r['answersOutsideExcerpt'] == 0)
    print(len(recs), os.path.getsize(OUT), 'true-none', none, 'outside-only', sum(1 for r in recs if not r['answers'] and r['answersOutsideExcerpt']),
          collections.Counter(r['agreementType'] for r in recs))


main()
