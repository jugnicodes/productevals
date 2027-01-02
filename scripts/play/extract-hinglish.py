"""One-off extraction: Case Studies/13-02 workbook -> src/content/play/hinglish/data.json.

Writes only aggregates and teaching material (rubric, impact, parity, judge summaries, panel agreement,
saturation, selected reviewer disagreements). Per-trace answers stay out of the client bundle.
Run:  python scripts/play/extract-hinglish.py   (needs: pip install openpyxl)
"""
import collections, json, pathlib

ROOT = pathlib.Path(__file__).resolve().parents[2]
XLSX = ROOT / "Case Studies/13-02-hinglish-search/hinglish-search-answer-key-data.xlsx"
OUT = ROOT / "src/content/play/hinglish/data.json"

import openpyxl  # noqa: E402

wb = openpyxl.load_workbook(XLSX, read_only=True, data_only=True)


def sheet(name):
    rows = list(wb[name].iter_rows(values_only=True))
    head = rows[0]
    return [dict(zip(head, r)) for r in rows[1:]]


# Rubric
rubric = [{k: r[k] for k in r} for r in sheet("Final rubric")]
for r in rubric:
    r["severity"] = int(r["severity"])

# Expert labels: failure counts, fails per trace, saturation
labels = sheet("Expert labels")
modes = [c for c in labels[0] if c not in ("trace", "expert", "evidence")]
fail_counts = {m: sum(1 for r in labels if r[m] == "fail") for m in modes}
per_trace = collections.Counter(sum(1 for m in modes if r[m] == "fail") for r in labels)
fails = [r for r in labels if r["expert"] == "fail"]
seen, saturation = set(), []
for i in range(0, 60, 10):
    new = 0
    for r in fails[i:i + 10]:
        for m in modes:
            if r[m] == "fail" and m not in seen:
                seen.add(m); new += 1
    saturation.append(new)
evidence = {r["trace"]: r["evidence"] for r in labels}

# Panel
human = sheet("All human labels")
agreement, disagree_by_line = {}, collections.Counter()
for rnd in (1, 2, 3):
    by = collections.defaultdict(list)
    for h in human:
        if h["round"] == rnd:
            by[(h["trace"], h["line"])].append(h)
    agreement[rnd] = round(sum(1 for v in by.values() if len({x["verdict"] for x in v}) == 1) / len(by), 3)
    if rnd == 1:
        for (t, line), v in by.items():
            if len({x["verdict"] for x in v}) > 1:
                disagree_by_line[line] += 1
PICK = [("Q-0616", "O1"), ("Q-1438", "O1"), ("Q-1338", "O1"), ("Q-1297", "O1"), ("Q-0054", "O1")]
reviewer_cases = []
for t, line in PICK:
    v = [h for h in human if h["trace"] == t and h["line"] == line and h["round"] == 1]
    # adjudicated verdicts are answers: they live in act2.key.ts, not in this client-visible file
    reviewer_cases.append({"trace": t, "line": line, "evidence": evidence.get(t) or "",
                           "votes": [{"reviewer": h["reviewer"], "verdict": h["verdict"], "critique": h["critique"]} for h in v]})


# Judges
def judge(name):
    rows = sheet(name)
    out = {"kinds": collections.Counter(r["kind"] for r in rows), "splits": collections.Counter(r["split"] for r in rows),
           "flips": sum(1 for r in rows if r["repeat_flip"] == "changed"), "n": len(rows), "versions": {}, "byKind": {}}
    for v in ("judge_v1", "judge_v2", "judge_v3"):
        out["versions"][v[-2:]] = {}
        for split in ("dev", "validation", "test"):
            xs = [r for r in rows if r["split"] == split]
            P = [r for r in xs if r["expert"] == "fail"]; N = [r for r in xs if r["expert"] == "pass"]
            out["versions"][v[-2:]][split] = {
                "tp": sum(1 for r in P if r[v] == "fail"), "fn": sum(1 for r in P if r[v] == "pass"),
                "tn": sum(1 for r in N if r[v] == "pass"), "fp": sum(1 for r in N if r[v] == "fail"),
            }
        for k in out["kinds"]:
            xs = [r for r in rows if r["kind"] == k and r["split"] == "dev"]
            out["byKind"].setdefault(k, {"expert": collections.Counter(r["expert"] for r in xs)})[v[-2:]] = sum(1 for r in xs if r[v] == r["expert"]) / max(1, len(xs))
    out["kinds"] = dict(out["kinds"]); out["splits"] = dict(out["splits"])
    for k in out["byKind"]:
        out["byKind"][k]["expert"] = dict(out["byKind"][k]["expert"])
    return out


impact = sheet("Impact")
judged = sheet("Judged results")
same = sheet("Same intent, scored")
langs = [c for c in same[0] if c != "intent"]

data = {
    "source": "Case Studies/13-02-hinglish-search/hinglish-search-answer-key-data.xlsx",
    "labelled": {"n": len(labels), "fail": len(fails), "modes": fail_counts, "failsPerTrace": {str(k): v for k, v in per_trace.items()}},
    "saturation": saturation,
    "panel": {"agreement": agreement, "disagreeRound1": dict(disagree_by_line), "cases": reviewer_cases},
    "rubric": rubric,
    "impact": impact,
    "parity": {l.replace(" same", ""): round(sum(1 for r in same if r[l] == "pass") / len(same), 3) for l in langs},
    "ndcg": {"n": len(judged), "list": round(sum(float(r["ndcg_list"]) for r in judged) / len(judged), 3),
             "true": round(sum(float(r["ndcg_true"]) for r in judged) / len(judged), 3),
             "empty": sum(1 for r in judged if str(r["grades"]).startswith("[0, 0, 0, 0, 0, 0, 0, 0, 0, 0]"))},
    "judges": {"J1": judge("Judge J1 kinds"), "J2": judge("Judge J2 kinds")},
}
OUT.write_text(json.dumps(data, ensure_ascii=False, indent=1, default=str), encoding="utf-8")
print("wrote", OUT.relative_to(ROOT), OUT.stat().st_size, "bytes")
