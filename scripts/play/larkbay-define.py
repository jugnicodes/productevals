"""Act 2 (Define) data for the Ask Ecomz story.

Reads the case folder "define Act" and writes:
  src/content/play/larkbay/define-content.json  public: patterns, games, checks, example metrics (no answers)
  src/content/play/larkbay/define-key.json      server only: answers and reasons
  src/content/play/larkbay/judge500.json        server only: the 500 judge rows with expert verdicts
  Case Studies/.../define Act/define-tag-practice.csv and define-tag-answers.csv (learner downloads)

Run: PYTHONIOENCODING=utf8 python scripts/play/larkbay-define.py
"""
import csv, html, json, re, zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SRC = ROOT / "Case Studies" / "13-0201- Search US" / "define Act"
OUT = ROOT / "src" / "content" / "play" / "larkbay"


def sheet(name):
    z = zipfile.ZipFile(SRC / "define-act-data.xlsx")
    wb = z.read("xl/workbook.xml").decode()
    rels = z.read("xl/_rels/workbook.xml.rels").decode()
    rid = dict(re.findall(r'<sheet [^>]*name="([^"]+)"[^>]*r:id="([^"]+)"', wb))[name]
    rel = {re.search(r'Id="([^"]+)"', e).group(1): re.search(r'Target="([^"]+)"', e).group(1) for e in re.findall(r"<Relationship [^>]*>", rels)}
    target = rel[rid].lstrip("/")
    target = target if target.startswith("xl/") else "xl/" + target
    ss = []
    if "xl/sharedStrings.xml" in z.namelist():
        for si in re.findall(r"<si>(.*?)</si>", z.read("xl/sharedStrings.xml").decode(), re.S):
            ss.append(html.unescape("".join(re.findall(r"<t[^>]*>(.*?)</t>", si, re.S))))
    rows = []
    for row in re.findall(r"<row[^>]*>(.*?)</row>", z.read(target).decode(), re.S):
        cells = []
        for attrs, body in re.findall(r"<c ([^>]*?)(?:/>|>(.*?)</c>)", row, re.S):
            v = re.search(r"<v>(.*?)</v>", body or "")
            inl = re.search(r"<is>.*?<t[^>]*>(.*?)</t>", body or "", re.S)
            if 't="s"' in attrs and v: cells.append(ss[int(v.group(1))])
            elif inl: cells.append(html.unescape(inl.group(1)))
            else: cells.append(html.unescape(v.group(1)) if v else "")
        rows.append(cells)
    head = rows[0]
    return [dict(zip(head, r + [""] * (len(head) - len(r)))) for r in rows[1:] if any(r)]


content = json.load(open(SRC / "define-content.json", encoding="utf8"))
key = json.load(open(SRC / "define-key.json", encoding="utf8"))

# the worked metric first, then the twelve examples
content["examples"] = [
    {"name": m["metric"], "tag": m["tag"], "applies": m["applies_to"], "fails": m["fails_when"], "doesnt": m["doesnt_count"],
     "by": m["checked_by"], "target": m["target"], "sev": m["severity"], "result": m["result"]}
    for m in sheet("Example metrics")
]
assert len(content["examples"]) == 13, len(content["examples"])
assert len(content["similar"]) == 10 and len(content["metric_to_error"]) == 10 and sum(len(t["errors"]) for t in content["match"]) == 10

# judge rows: model output from the learner file, verdicts from the answers file
outs = {r["query_id"]: r for r in csv.DictReader(open(SRC / "judge-500.csv", encoding="utf-8-sig"))}
rows = []
for a in csv.DictReader(open(SRC / "judge-500-answers.csv", encoding="utf-8-sig")):
    rows.append({"id": a["query_id"].lower(), "set": a["set"], "query": a["query"], "out": outs[a["query_id"]]["model_output"],
                 "expert": a["expert_verdict"], "mistake": a["mistake"] or None, "reason": a["reason"]})
assert len(rows) == 500
from collections import Counter
print("judge sets", Counter((r["set"], r["expert"]) for r in rows))

# tag practice: blank copy for the learner, answers separately
tp = sheet("Tag practice")
with open(SRC / "define-tag-practice.csv", "w", newline="", encoding="utf-8-sig") as f:
    w = csv.writer(f); w.writerow(["query_id", "query", "model_output", "your_tag"])
    for r in tp: w.writerow([r["query_id"], r["query"], r["model_output"], ""])
with open(SRC / "define-tag-answers.csv", "w", newline="", encoding="utf-8-sig") as f:
    w = csv.writer(f); w.writerow(["query_id", "query", "tag", "metric", "reason"])
    for r in tp: w.writerow([r["query_id"], r["query"], r["tag"], r["metric"], r["reason"]])
print("tag practice rows", len(tp))

json.dump(content, open(OUT / "define-content.json", "w", encoding="utf8"), ensure_ascii=False, indent=1)
json.dump(key, open(OUT / "define-key.json", "w", encoding="utf8"), ensure_ascii=False, indent=1)
json.dump(rows, open(OUT / "judge500.json", "w", encoding="utf8"), ensure_ascii=False)
print("written")
