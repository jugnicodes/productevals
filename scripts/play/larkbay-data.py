"""Builds the Ask Larkbay story-mode data from the case study workbooks.
Writes src/content/play/larkbay/data.json (public) and key.json (server-only answers).
Run: python scripts/play/larkbay-data.py"""
import json, os, random, openpyxl, collections
ROOT=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
CASE=os.path.join(ROOT,"Case Studies","13-0201- Search US")
OUT=os.path.join(ROOT,"src","content","play","larkbay")
os.makedirs(OUT,exist_ok=True)
def rows(f,name):
    wb=openpyxl.load_workbook(os.path.join(CASE,f),read_only=True,data_only=True)
    r=list(wb[name].iter_rows(values_only=True)); return [dict(zip(r[0],x)) for x in r[1:] if x[0]]
G="us-search-golden-dataset.xlsx"; L="us-search-learner-data.xlsx"
wrong={r["query_id"]:r for r in rows(G,"Wrong next to right")}
outs={r["query_id"]:r for r in rows(L,"Queries and outputs")}
metric=rows(G,"Metric results"); judge=rows(G,"Judge results"); rc2=rows(G,"RC2 verdicts"); cost=rows(G,"Weekly cost")
gold={r["query_id"]:r for r in rows(G,"Golden dataset")}

MISTAKES=["Limit lost","Brand mix-up","Number misread",'"No" turned into "yes"',"Invented detail","Wrong product","Model number changed","Big idea not broken down","Broken output","Translation error","Guess on gibberish"]
counts=collections.Counter(r["what_went_wrong"] for r in wrong.values())
HINT={"Limit lost":"Compare every limit the shopper typed (price, date, size) with the fields.","Brand mix-up":"Read the brand field. Is that the company the shopper meant?","Number misread":"Find the number in the query. What does it measure, and where did it land?",'"No" turned into "yes"':"Look for words like no, without or allergy. Where did they end up?","Invented detail":"Is there anything in the fields the shopper never typed?","Wrong product":"Read the product type. Is that the thing they want to buy?","Model number changed":"Compare the model in the fields with the exact model typed.","Big idea not broken down":"A broad idea should become a few different products. Did it?","Broken output":"Could the search engine even read this output?","Translation error":"Translate the query yourself. Does the English version mean the same thing?","Guess on gibberish":"Is there a real request here at all?","Nothing broke":"Check each field against the words. Maybe everything is right."}
RULE={"Limit lost":"Every limit the shopper typed must reach a field.","Brand mix-up":"The brand field must be the company the shopper meant.","Number misread":"A number keeps its meaning: miles are not dollars, 2k is $2,000.",'"No" turned into "yes"':"Words like no, without and allergy go in exclusions, never in the search.","Invented detail":"Never add a detail the shopper didn't type.","Wrong product":"The product is what they want to buy. The other thing goes in compatible_with.","Model number changed":"Exact identifiers are copied exactly.","Big idea not broken down":"A broad idea becomes 3 to 6 different products.","Broken output":"The output must be valid and readable.","Translation error":"The English version must keep the meaning.","Guess on gibberish":"Noise gets a safe answer, not a guess.","Nothing broke":"Record the passes too."}

def money(x):
    x=float(x); return "$"+(format(int(x),",") if x==int(x) else format(x,",.2f"))
def view(o):
    o=json.loads(o) if isinstance(o,str) else o
    if not isinstance(o,dict): return {"raw":str(o)[:600]}
    f=[]
    for k in ["product_type","brand","model","compatible_with"]:
        if o.get(k): f.append([k.replace("_"," "),str(o[k])])
    for k,v in (o.get("attributes") or {}).items(): f.append([k.replace("_"," "),str(v)])
    if o.get("price_min") is not None: f.append(["price min",money(o["price_min"])])
    if o.get("price_max") is not None: f.append(["price max",money(o["price_max"])])
    if o.get("condition"): f.append(["condition",o["condition"]])
    if o.get("exclusions"): f.append(["exclusions",", ".join(o["exclusions"])])
    for k,v in (o.get("other_filters") or {}).items(): f.append([k.replace("_"," "),str(v)])
    if o.get("sort_by"): f.append(["sort by",o["sort_by"]])
    return {"lang":o.get("language"),"english":o.get("english_query"),"fields":f,"search":(o.get("search_queries") or [""])[0] if len(o.get("search_queries") or [])<=1 else " · ".join(o["search_queries"][:4]),"clarify":bool(o.get("needs_clarification"))}
def raw_out(qid):
    r=outs[qid]; s=r["llm_output"]
    try: return view(s), False
    except Exception: return {"raw":str(s)[:600],"fields":[],"search":"","lang":None,"english":None,"clarify":False}, True

rng=random.Random(1302)
ALL=MISTAKES+["Nothing broke"]
SIMILAR={"Limit lost":["Number misread",'"No" turned into "yes"',"Invented detail"],"Brand mix-up":["Wrong product","Invented detail","Model number changed"],"Number misread":["Limit lost","Invented detail","Model number changed"],'"No" turned into "yes"':["Limit lost","Invented detail","Wrong product"],"Invented detail":["Limit lost","Brand mix-up","Nothing broke"],"Wrong product":["Brand mix-up","Model number changed","Translation error"],"Model number changed":["Brand mix-up","Wrong product","Invented detail"],"Big idea not broken down":["Wrong product","Invented detail","Nothing broke"],"Broken output":["Guess on gibberish","Wrong product","Translation error"],"Translation error":["Wrong product","Limit lost","Brand mix-up"],"Guess on gibberish":["Broken output","Invented detail","Nothing broke"],"Nothing broke":["Invented detail","Limit lost","Wrong product"]}
pos=collections.Counter()
def make(qid, rnd, area=None):
    w=wrong.get(qid); ans=w["what_went_wrong"] if w else "Nothing broke"
    opts=[ans]+SIMILAR[ans][:3]
    # balance where the right answer sits
    target=min(range(4),key=lambda p:(pos[p],rng.random())); pos[target]+=1
    rest=[o for o in opts if o!=ans]; rng.shuffle(rest); rest.insert(target,ans)
    v,broken=raw_out(qid)
    t={"id":qid.lower(),"round":rnd,"query":outs[qid]["query"],"group":outs[qid]["query_group"],"out":v,"broken":broken,"options":rest,"hint":HINT[ans]}
    k={"answer":target,"answerName":ans,"why":(w["reason"] if w else "Every field matches what the shopper asked for. Passes count too: they tell you how often it works."),"rule":RULE[ans],"metric":(w["metric"] if w else None),"correct":view(gold[qid]["model"] and gold[qid]) if False else None}
    return t,k
def gq(substr):
    for qid,r in outs.items():
        if substr in r["query"].lower(): return qid
    raise SystemExit("missing "+substr)
R1=["queen mattress firm","used toyota tacoma","desk lamp warm light","brake pads for 2014","hanes boxer","carhartt beanie","robe de mari","rtx 4070 super"]
# round 2: one per remaining kind + passes, from the data
def first_of(kind, skip):
    for qid,w in wrong.items():
        if w["what_went_wrong"]==kind and qid not in skip and len(w["query"])<90: return qid
used={gq(s) for s in R1}|{gq(s) for s in ["coach purse","iphone 15 pro case","peanut allergy","michael jordan"]}
def passes_in(groups, n, skip):
    out=[]
    for g in groups:
        for qid in outs:
            if qid not in wrong and outs[qid]["query_group"]==g and qid not in skip and qid not in out and len(outs[qid]["query"])<80: out.append(qid); break
    return out[:n]
# round 1: 15 searches. The 8 hand-picked, then the kinds round 1 hasn't shown yet, and more passes.
R1Q=[gq(s) for s in R1]
for kind in ["Limit lost","Big idea not broken down","Guess on gibberish","Brand mix-up"]:
    R1Q.append(first_of(kind,used|set(R1Q)))
R1Q+=passes_in(["Exact item","Must fit something","Broad ideas and gifts"],3,used|set(R1Q))
# round 2: 15 straight from the data: every kind once (Limit lost, the most common, twice), plus 3 passes
used2=used|set(R1Q); R2=[]
for kind in ["Limit lost","Brand mix-up","Broken output","Number misread",'"No" turned into "yes"',"Limit lost","Invented detail","Wrong product","Model number changed","Big idea not broken down","Translation error","Guess on gibberish"]:
    R2.append(first_of(kind,used2|set(R2)))
p2=passes_in(["Not in English, or mixed","Exact item","Product with details"],3,used2|set(R2))
R2=R2[:2]+[p2[0]]+R2[2:6]+[p2[1]]+R2[6:10]+[p2[2]]+R2[10:]
R1Q=R1Q[:4]+[R1Q[8]]+R1Q[4:6]+[R1Q[12]]+R1Q[6:8]+[R1Q[9],R1Q[13],R1Q[10],R1Q[11],R1Q[14]]
assert len(R1Q)==15==len(set(R1Q)) and len(R2)==15==len(set(R2)) and not set(R1Q)&set(R2), (len(R1Q),len(R2))
traces=[];key={}
for q in R1Q:
    t,k=make(q,1); traces.append(t); key[t["id"]]=k
for q in R2:
    t,k=make(q,2); traces.append(t); key[t["id"]]=k
# golden output for every trace (shown after answering)
for t in traces:
    g=gold[t["id"].upper()]; key[t["id"]]["correct"]=view({**{kk:g.get(kk) for kk in ["language","english_query","product_type","brand","model","compatible_with","condition","sort_by"]},
        "attributes":dict(x.split(": ",1) for x in str(g["attributes"]).split("; ")) if g.get("attributes") else {},
        "price_min":g.get("price_min") and float(g["price_min"]), "price_max":g.get("price_max") and float(g["price_max"]),
        "exclusions":[x.strip() for x in str(g["exclusions"]).split(",")] if g.get("exclusions") else [],
        "other_filters":dict(x.split(": ",1) for x in str(g["other_filters"]).split("; ")) if g.get("other_filters") else {},
        "search_queries":[]})
# hook: four searches, wrong vs right
HOOKQ=[("coach purse","Coach purse becomes a couch"),("iphone 15 pro case","iPhone case becomes an iPhone"),("peanut allergy","Peanut allergy snacks become peanut snacks"),("michael jordan","“Under 2k” becomes a $2 limit")]
hook=[]
for s,label in HOOKQ:
    q=gq(s); w=wrong[q]
    hook.append({"id":q.lower(),"label":label,"query":w["query"],"group":outs[q]["query_group"],"wrong":view(w["model_output"]),"right":view(w["correct_output"]),"reason":w["reason"],"mistake":w["what_went_wrong"]})
# a worked example where nothing broke (not used anywhere else)
taken=set(R1Q)|set(R2)|{h["id"].upper() for h in hook}
wpass=None
for qid in outs:
    if qid not in wrong and qid not in taken and outs[qid]["query_group"]=="Must fit something" and 25<len(outs[qid]["query"])<60:
        v,br=raw_out(qid)
        if not br and len(v["fields"])>=3: wpass={"id":qid.lower(),"query":outs[qid]["query"],"group":outs[qid]["query_group"],"out":v}; break
# metrics: applies-to and RC1 pass
MN=["Output can be read","Right product","Right brand","Exact identifiers kept","Limits kept","Nothing invented","Translation keeps the meaning","Big ideas broken down","Noise handled safely"]
mres=[]
for m in MN:
    vals=[r[m] for r in metric if r[m] in ("pass","fail")]
    mres.append({"name":m,"applies":len(vals),"pass":round(sum(v=="pass" for v in vals)/len(vals),3)})
# judges by set
def mat(rs,col):
    tp=sum(r["expert"]=="fail" and r[col]=="fail" for r in rs); fn=sum(r["expert"]=="fail" and r[col]=="pass" for r in rs)
    tn=sum(r["expert"]=="pass" and r[col]=="pass" for r in rs); fp=sum(r["expert"]=="pass" and r[col]=="fail" for r in rs)
    return {"tp":tp,"fn":fn,"tn":tn,"fp":fp}
J={}
for col in ["judge_v1","judge_v2","judge_v3"]:
    J[col]={"all":mat(judge,col)}
    for st in ["practice","check","final"]: J[col][st]=mat([r for r in judge if r["set"]==st],col)
bykind={}
for kind in MISTAKES:
    rs=[r for r in judge if r["mistake"]==kind]
    bykind[kind]={c:round(sum(r[c]=="fail" for r in rs)/max(1,len(rs)),3) for c in ["judge_v1","judge_v2","judge_v3"]}|{"n":len(rs)}
flips=sum(r["judge_v3"]!=r["judge_v3_second_run"] for r in judge)
sets=collections.Counter(r["set"] for r in judge)
# groups
groups=collections.OrderedDict()
for r in rc2:
    g=groups.setdefault(r["query_group"],{"n":0,"rc1":0,"rc2":0}); g["n"]+=1; g["rc1"]+=r["RC1"]=="pass"; g["rc2"]+=r["RC2"]=="pass"
GROUPS=[{"name":k,"n":v["n"],"rc1":round(v["rc1"]/v["n"],3),"rc2":round(v["rc2"]/v["n"],3)} for k,v in groups.items()]
COST=[{"name":r["Mistake"],"n":int(r["RC1 in 500"]),"perWeek":int(r["RC1 cost a week, $"]),"days":int(r["Days to fix"]),"failsWeek":int(r["RC1 failures a week"]),"each":float(r["Cost of one, $"])} for r in cost if r["Mistake"] and str(r["RC1 in 500"]).isdigit()]
data={"mistakes":[{"name":m,"n":counts[m]} for m in sorted(MISTAKES,key=lambda m:-counts[m])],"failures":len(wrong),"total":len(outs),
 "traces":traces,"hook":hook,"workedPass":wpass,"metrics":mres,"judges":J,"byKind":bykind,"flips":flips,"judged":len(judge),"sets":sets,"groups":GROUPS,"cost":COST,
 "rc1Right":round(sum(r["RC1"]=="pass" for r in rc2)/len(rc2),3),"rc2Right":round(sum(r["RC2"]=="pass" for r in rc2)/len(rc2),3)}

# Act 3: every judged row (server-only, verdicts hidden for check and final) and a public practice sample
JROWS=[{"id":r["query_id"].lower(),"set":r["set"],"query":r["query"],"out":str(outs[r["query_id"]]["llm_output"])[:1500],"expert":r["expert"],"mistake":(r["mistake"] if r["mistake"] not in (None,"None") else None)} for r in judge]
prng=random.Random(1303); prac=[r for r in judge if r["set"]=="practice"]
pf=[]; seen=set()
for r in prac:
    m=r["mistake"]
    if r["expert"]=="fail" and m not in seen and len(r["query"])<70: seen.add(m); pf.append(r)
pp=[r for r in prac if r["expert"]=="pass" and len(r["query"])<70]; prng.shuffle(pp)
sample=pf[:7]+pp[:5]; prng.shuffle(sample)
data["practice"]=[{"id":r["query_id"].lower(),"query":r["query"],"out":raw_out(r["query_id"])[0],"expert":r["expert"],"mistake":(r["mistake"] if r["expert"]=="fail" else None),"reason":(wrong[r["query_id"]]["reason"] if r["query_id"] in wrong else "Every field matches what the shopper asked for.")} for r in sample]
data["passRaw"]=round(sum(r["judge_v3"]=="pass" for r in judge)/len(judge),3)
data["passExpert"]=round(sum(r["expert"]=="pass" for r in judge)/len(judge),3)
json.dump(data,open(os.path.join(OUT,"data.json"),"w",encoding="utf-8"),ensure_ascii=False,indent=1)
json.dump(key,open(os.path.join(OUT,"key.json"),"w",encoding="utf-8"),ensure_ascii=False,indent=1)
json.dump(JROWS,open(os.path.join(OUT,"judge-rows.json"),"w",encoding="utf-8"),ensure_ascii=False)
print(json.dumps({k:data[k] for k in ["mistakes","metrics","groups","flips","sets","rc1Right","rc2Right","failures"]},indent=0)[:3000])
print({c:{s:J[c][s] for s in J[c]} for c in J})
print(json.dumps(bykind)[:800]); print(COST)
for t in traces: print(t["round"],t["id"],t["query"][:50],"|",key[t["id"]]["answerName"],"| pos",key[t["id"]]["answer"],"broken" if t["broken"] else "")
