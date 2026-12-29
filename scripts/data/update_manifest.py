"""Merge entries for the given caseIds into data/raw/manifest.json (read-modify-write; keeps other caseIds).
Run: python -I scripts/data/update_manifest.py <project_root> recipe reviews support sql contracts retail travel
"""
import json, os, sys

ROOT = sys.argv[1]
RAW = os.path.join(ROOT, 'data/raw')
MAN = os.path.join(RAW, 'manifest.json')

entries = []
for cid in sys.argv[2:]:
    d = json.load(open(os.path.join(RAW, cid + '.json'), encoding='utf8'))
    entries.append({'caseId': cid, 'file': f'data/raw/{cid}.json', 'count': len(d['records']),
                    'sourceName': d['source']['name'], 'license': d['source']['license']})

# re-read immediately before writing so concurrent writers' entries are preserved
cur = json.load(open(MAN, encoding='utf8')) if os.path.exists(MAN) else []
mine = {e['caseId'] for e in entries}
merged = [e for e in cur if e.get('caseId') not in mine] + entries
tmp = MAN + '.tmp'
json.dump(merged, open(tmp, 'w', encoding='utf8'), ensure_ascii=False, indent=1)
os.replace(tmp, MAN)
print(json.dumps(merged, indent=1))
