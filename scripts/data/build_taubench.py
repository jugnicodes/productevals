"""Build data/raw/retail.json and data/raw/travel.json from tau-bench (MIT, Sierra Research).

Download: curl -L -o data/cache/taubench/tau-bench.zip https://codeload.github.com/sierra-research/tau-bench/zip/refs/heads/main
Run: python -I scripts/data/build_taubench.py <project_root>
Nothing from the repo is executed: tasks_test.py and tools/*.py are parsed with `ast` and only literal
values are extracted (Task(...)/Action(...) calls are converted to dicts; get_info() return dicts are literal_eval'd).
"""
import ast, json, os, random, sys, zipfile, collections

ROOT = sys.argv[1] if len(sys.argv) > 1 else '.'
Z = zipfile.ZipFile(os.path.join(ROOT, 'data/cache/taubench/tau-bench.zip'))
PFX = 'tau-bench-main/tau_bench/envs/'
read = lambda p: Z.read(PFX + p).decode('utf8')
SOURCE = {
    'url': 'https://github.com/sierra-research/tau-bench',
    'license': 'MIT',
    'licenseUrl': 'https://github.com/sierra-research/tau-bench/blob/main/LICENSE',
    'citation': 'Yao, Shinn, Razavi, Narasimhan. 2024. tau-bench: A Benchmark for Tool-Agent-User Interaction in Real-World Domains. arXiv:2406.12045.',
    'retrieved': '2026-12-21',
}


def to_py(node):
    if isinstance(node, ast.Call):
        return {kw.arg: to_py(kw.value) for kw in node.keywords}
    if isinstance(node, ast.List):
        return [to_py(e) for e in node.elts]
    if isinstance(node, ast.Dict):
        return {to_py(k): to_py(v) for k, v in zip(node.keys, node.values)}
    return ast.literal_eval(node)


def load_tasks(path):
    tree = ast.parse(read(path))
    for n in tree.body:
        if isinstance(n, ast.Assign) and isinstance(n.value, ast.List):
            return [to_py(e) for e in n.value.elts]


def load_tools(env):
    out = []
    names = sorted(i.filename for i in Z.infolist() if i.filename.startswith(PFX + env + '/tools/') and i.filename.endswith('.py')
                   and not i.filename.endswith('__init__.py'))
    for fn in names:
        tree = ast.parse(Z.read(fn).decode('utf8'))
        for n in ast.walk(tree):
            if isinstance(n, ast.FunctionDef) and n.name == 'get_info':
                ret = [r for r in ast.walk(n) if isinstance(r, ast.Return)][0]
                info = ast.literal_eval(ret.value)['function']
                props = info.get('parameters', {}).get('properties', {})
                req = set(info.get('parameters', {}).get('required', []))
                out.append({'name': info['name'], 'description': info['description'],
                            'params': [{'name': k, 'type': v.get('type'), 'description': v.get('description'),
                                        'required': k in req, **({'enum': v['enum']} if 'enum' in v else {}),
                                        **({'items': v['items']} if 'items' in v else {})} for k, v in props.items()]})
    return out


def rules(env):
    tree = ast.parse(read(env + '/rules.py'))
    for n in tree.body:
        if isinstance(n, ast.Assign):
            return ast.literal_eval(n.value)
    return []


def records(tasks, prefix):
    return [{'id': f'{prefix}-{i + 1:03d}', 'taskIndex': t['_idx'], 'userId': t['user_id'], 'instruction': t['instruction'],
             'expectedActions': [{'name': a['name'], 'kwargs': a['kwargs']} for a in t['actions']],
             'outputs': t.get('outputs', []), 'annotator': str(t.get('annotator'))} for i, t in enumerate(tasks)]


def retail():
    tasks = load_tasks('retail/tasks_test.py')
    for i, t in enumerate(tasks): t['_idx'] = i
    rng = random.Random(3)
    # pick 60 of 115: one task per distinct instruction prefix first (variants of the same scenario are adjacent), diverse write-actions
    rng.shuffle(tasks)
    write = lambda t: tuple(sorted({a['name'] for a in t['actions'] if not a['name'].startswith(('find_', 'get_', 'list_', 'calculate', 'think'))}))
    by_kind = collections.defaultdict(list)
    for t in tasks: by_kind[write(t)].append(t)
    chosen, seen_users = [], set()
    while len(chosen) < 60:
        progressed = False
        for k in sorted(by_kind, key=lambda k: (len(by_kind[k]), k)):
            pool = [t for t in by_kind[k] if t not in chosen]
            pool.sort(key=lambda t: t['user_id'] in seen_users)
            if pool and len(chosen) < 60:
                chosen.append(pool[0]); seen_users.add(pool[0]['user_id']); progressed = True
        if not progressed: break
    chosen.sort(key=lambda t: t['_idx'])
    users = json.loads(read('retail/data/users.json'))
    orders = json.loads(read('retail/data/orders.json'))
    products = json.loads(read('retail/data/products.json'))
    uids = sorted({t['user_id'] for t in chosen})
    oids = set()
    for u in uids: oids |= set(users[u]['orders'])
    for t in chosen:
        for a in t['actions']:
            if 'order_id' in a['kwargs']: oids.add(a['kwargs']['order_id'])
    db = {'users': {u: users[u] for u in uids}, 'orders': {o: orders[o] for o in sorted(oids) if o in orders}, 'products': products}
    wiki = read('retail/wiki.md')
    doc = {'caseId': 'retail',
           'source': {'name': 'tau-bench retail domain (test split)', **SOURCE,
                      'notes': f'60 of 115 retail test tasks (seed 3), stratified by the set of write actions so every action type appears. '
                               'Users/orders/products are tau-bench\'s synthetic mock database (generated by the authors with GPT + code; not real people). '
                               f'db = the {len(uids)} task users, all their orders plus any order referenced by an action, and the full 50-product catalog '
                               '(needed for exchanges/modifications). policy = retail wiki.md verbatim; rules = retail rules.py. Commercial use OK (MIT).'},
           'policy': wiki, 'rules': rules('retail'), 'tools': load_tools('retail'), 'db': db, 'records': records(chosen, 'rtl')}
    return doc


def travel():
    tasks = load_tasks('airline/tasks_test.py')
    for i, t in enumerate(tasks): t['_idx'] = i
    users = json.loads(read('airline/data/users.json'))
    res = json.loads(read('airline/data/reservations.json'))
    flights = json.loads(read('airline/data/flights.json'))
    uids = sorted({t['user_id'] for t in tasks})
    rids = set()
    for u in uids: rids |= set(users[u].get('reservations', []))
    for t in tasks:
        for a in t['actions']:
            if 'reservation_id' in a['kwargs']: rids.add(a['kwargs']['reservation_id'])
    rids = sorted(r for r in rids if r in res)
    keep = collections.defaultdict(set)  # flight_number -> dates
    routes = set()
    for r in rids:
        for f in res[r]['flights']:
            keep[f['flight_number']].add(f['date'])
    for t in tasks:
        for a in t['actions']:
            for f in a['kwargs'].get('flights', []) or []:
                if isinstance(f, dict) and 'flight_number' in f:
                    keep[f['flight_number']].add(f['date'])
                    fl = flights.get(f['flight_number'])
                    if fl: routes.add((fl['origin'], fl['destination'], f['date']))
            if a['name'] == 'book_reservation':
                k = a['kwargs']; d = k['flights'][0]['date']
                routes.add((k['origin'], k['destination'], d))
    # include direct + one-stop alternatives for each booked/changed route-day so searches have realistic options
    for o, d, day in routes:
        for fn, fl in flights.items():
            if day in fl['dates'] and (fl['origin'] == o or fl['destination'] == d):
                if fl['origin'] == o and fl['destination'] == d:
                    keep[fn].add(day)
                elif fl['origin'] == o:
                    for fn2, fl2 in flights.items():
                        if fl2['origin'] == fl['destination'] and fl2['destination'] == d and day in fl2['dates']:
                            keep[fn].add(day); keep[fn2].add(day)
    fslice = {}
    for fn in sorted(keep):
        fl = flights[fn]
        fslice[fn] = {**{k: v for k, v in fl.items() if k != 'dates'}, 'dates': {d: fl['dates'][d] for d in sorted(keep[fn]) if d in fl['dates']}}
    db = {'users': {u: users[u] for u in uids}, 'reservations': {r: res[r] for r in rids}, 'flights': fslice}
    doc = {'caseId': 'travel',
           'source': {'name': 'tau-bench airline domain (test split)', **SOURCE,
                      'notes': 'All 50 airline test tasks (tau-bench only ships 50 airline tasks, so 60 was not possible without inventing tasks). '
                               'Users/reservations/flights are tau-bench\'s synthetic mock database (May 2024, airline code HAT). '
                               f'db = the {len(uids)} task users, all their reservations, and flight-days referenced by reservations/actions plus '
                               'direct and one-stop alternatives on the same route-days (dates trimmed to those days). policy = airline wiki.md verbatim. MIT.'},
           'policy': read('airline/wiki.md'), 'rules': rules('airline'), 'tools': load_tools('airline'), 'db': db,
           'records': records(tasks, 'trv')}
    return doc


for doc in (retail(), travel()):
    p = os.path.join(ROOT, 'data/raw', doc['caseId'] + '.json')
    json.dump(doc, open(p, 'w', encoding='utf8'), ensure_ascii=False, indent=1)
    acts = collections.Counter(a['name'] for r in doc['records'] for a in r['expectedActions'])
    print(doc['caseId'], len(doc['records']), os.path.getsize(p), {k: len(v) for k, v in doc['db'].items()}, len(doc['tools']), len(doc['policy']), dict(acts))
