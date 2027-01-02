"""Build data/raw/sql.json from Spider 1.0 (CC BY-SA 4.0).

Download (into data/cache/spider/):
  https://raw.githubusercontent.com/taoyds/spider/master/evaluation_examples/examples/{tables.json,dev.json,train_spider.json}
Run: python -I scripts/data/build_sql.py <project_root>
Databases: store_1 (Chinook-style digital music store), hr_1 (employees/departments/jobs), concert_singer.
Sampling: seed 7; de-duplicated by question text and capped per DB.
difficulty: computed by our own re-implementation of Spider's eval_hardness() (easy/medium/hard/extra)
over the parsed 'sql' structure shipped in the Spider JSON. Spider code was not executed.
"""
import json, os, random, sys

ROOT = sys.argv[1] if len(sys.argv) > 1 else '.'
C = os.path.join(ROOT, 'data/cache/spider')
OUT = os.path.join(ROOT, 'data/raw/sql.json')
DBS = {'store_1': 60, 'hr_1': 55, 'concert_singer': 35}
LIKE = 9  # WHERE_OPS.index('like')


def nested(sql):
    out = []
    for cu in sql['from']['conds'][::2] + sql['where'][::2] + sql['having'][::2]:
        if isinstance(cu[3], dict): out.append(cu[3])
        if isinstance(cu[4], dict): out.append(cu[4])
    for k in ('intersect', 'except', 'union'):
        if sql[k] is not None: out.append(sql[k])
    return out


def comp1(sql):
    n = 0
    n += len(sql['where']) > 0
    n += len(sql['groupBy']) > 0
    n += len(sql['orderBy']) > 0
    n += sql['limit'] is not None
    if sql['from']['table_units']: n += len(sql['from']['table_units']) - 1
    ao = sql['from']['conds'][1::2] + sql['where'][1::2] + sql['having'][1::2]
    n += sum(1 for t in ao if t == 'or')
    cus = sql['from']['conds'][::2] + sql['where'][::2] + sql['having'][::2]
    n += sum(1 for c in cus if c[1] == LIKE)
    return n


def count_agg(units):
    return sum(1 for u in units if u and u[0] != 0)


def others(sql):
    n = 0
    a = count_agg(sql['select'][1]) + count_agg(sql['where'][::2]) + count_agg(sql['groupBy'])
    if sql['orderBy']:
        a += count_agg([u[1] for u in sql['orderBy'][1] if u[1]] + [u[2] for u in sql['orderBy'][1] if u[2]])
    a += count_agg(sql['having'])
    n += a > 1
    n += len(sql['select'][1]) > 1
    n += len(sql['where']) > 1
    n += len(sql['groupBy']) > 1
    return n


def hardness(sql):
    c1, c2, o = comp1(sql), len(nested(sql)), others(sql)
    if c1 <= 1 and o == 0 and c2 == 0: return 'easy'
    if (o <= 2 and c1 <= 1 and c2 == 0) or (c1 <= 2 and o < 2 and c2 == 0): return 'medium'
    if (o > 2 and c1 <= 2 and c2 == 0) or (2 < c1 <= 3 and o <= 2 and c2 == 0) or (c1 <= 1 and o == 0 and c2 <= 1): return 'hard'
    return 'extra'


def schema(t):
    tables = []
    for ti, tn in enumerate(t['table_names_original']):
        cols = [{'name': cn, 'type': t['column_types'][ci]} for ci, (tj, cn) in enumerate(t['column_names_original']) if tj == ti]
        pks = []
        for p in t['primary_keys']:
            for pi in (p if isinstance(p, list) else [p]):
                if t['column_names_original'][pi][0] == ti: pks.append(t['column_names_original'][pi][1])
        tables.append({'name': tn, 'columns': cols, 'primaryKey': pks})
    full = lambda ci: f"{t['table_names_original'][t['column_names_original'][ci][0]]}.{t['column_names_original'][ci][1]}"
    fks = [{'from': full(a), 'to': full(b)} for a, b in t['foreign_keys']]
    return {'tables': tables, 'foreignKeys': fks}


def main():
    tables = {t['db_id']: t for t in json.load(open(os.path.join(C, 'tables.json'), encoding='utf8'))}
    ex = [(x, 'train') for x in json.load(open(os.path.join(C, 'train_spider.json'), encoding='utf8'))] + \
         [(x, 'dev') for x in json.load(open(os.path.join(C, 'dev.json'), encoding='utf8'))]
    rng = random.Random(7)
    records, schemas = [], {}
    for db, cap in DBS.items():
        seen, pool = set(), []
        for x, split in ex:
            if x['db_id'] != db: continue
            k = x['question'].strip().lower()
            if k in seen: continue
            seen.add(k)
            pool.append((x, split))
        rng.shuffle(pool)
        for x, split in pool[:cap]:
            records.append({'id': None, 'dbId': db, 'question': x['question'].strip(),
                            'gold_sql': ' '.join(x['query'].split()), 'difficulty': hardness(x['sql']),
                            'spiderSplit': split})
        schemas[db] = schema(tables[db])
    for i, r in enumerate(records):
        r['id'] = f'sql-{i + 1:03d}'
    doc = {
        'caseId': 'sql',
        'source': {
            'name': 'Spider 1.0 (Yale LILY text-to-SQL benchmark)',
            'url': 'https://github.com/taoyds/spider',
            'license': 'CC BY-SA 4.0',
            'licenseUrl': 'https://creativecommons.org/licenses/by-sa/4.0/',
            'citation': 'Yu et al. 2018. Spider: A Large-Scale Human-Labeled Dataset for Complex and Cross-Domain Semantic Parsing and Text-to-SQL Task. EMNLP.',
            'retrieved': '2026-12-21',
            'notes': 'Questions/gold SQL verbatim from train_spider.json + dev.json (whitespace collapsed), de-duplicated by question; seed 7. '
                     'Schemas from tables.json (original table/column names; types are Spider\'s coarse types text/number/time/others/boolean). '
                     'difficulty = our re-implementation of Spider eval_hardness over the shipped parsed SQL. SQLite database files are not included. '
                     'Commercial use allowed under CC BY-SA 4.0 with attribution/share-alike.',
        },
        'schemas': schemas,
        'records': records,
    }
    json.dump(doc, open(OUT, 'w', encoding='utf8'), ensure_ascii=False, indent=1)
    import collections
    print(len(records), os.path.getsize(OUT), collections.Counter((r['dbId'], r['difficulty']) for r in records))


main()
