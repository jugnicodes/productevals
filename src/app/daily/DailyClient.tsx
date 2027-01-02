"use client";
import { useState } from "react";
import Link from "next/link";
import TraceView, { type PubTrace } from "@/components/lab/TraceView";
import Icon from "@/components/Icon";
import { api } from "@/lib/client";

export default function DailyClient({ refId, trace, caseTitle, product, failureTypes, done }: { refId: string; trace: PubTrace; caseTitle: string; product: string; failureTypes: { id: string; name: string }[]; done: any }) {
  const [verdict, setVerdict] = useState<"pass" | "fail" | null>(done?.verdict ?? null);
  const [failure, setFailure] = useState<string>("");
  const [res, setRes] = useState<any>(done?.res ?? null);
  const [busy, setBusy] = useState(false);
  const submit = async () => {
    setBusy(true);
    try { setRes(await api("/api/daily", { verdict, failure: failure || undefined, ref: refId })); } finally { setBusy(false); }
  };
  return (
    <div className="col g16 lab-fx" style={{ maxWidth: 880 }}>
      <div className="notice small">From <b>{caseTitle}</b> — {product}. Read the input, follow each step, then decide: would you let this output reach a user?</div>
      <TraceView t={trace} hlStep={res?.gold?.verdict === "fail" ? res.gold.step : undefined} label="Today's trace" />
      {!res ? (
        <div className="card pad col g12" style={{ animation: "none", position: "sticky", bottom: 12 }}>
          <div className="seg" role="group" aria-label="Verdict" style={{ width: "100%" }}>
            <button className={`pass ${verdict === "pass" ? "on" : ""}`} style={{ flex: 1, minHeight: 52, fontSize: 16 }} onClick={() => setVerdict("pass")}>Pass</button>
            <button className={`fail ${verdict === "fail" ? "on" : ""}`} style={{ flex: 1, minHeight: 52, fontSize: 16 }} onClick={() => setVerdict("fail")}>Fail</button>
          </div>
          {verdict === "fail" && (
            <select className="in" value={failure} onChange={(e) => setFailure(e.target.value)} aria-label="Failure type (optional)">
              <option value="">Failure type (optional, for bonus accuracy)</option>
              {failureTypes.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
            </select>
          )}
          <button className="btn acc block" disabled={!verdict || busy} onClick={submit}>{busy ? <span className="spin" /> : "Lock in my answer"}</button>
        </div>
      ) : (
        <div className={`card pad col g12 ${res.verdictRight ? "" : "ink"}`} style={{ animation: "rise .3s", borderColor: res.verdictRight ? "var(--ok)" : "var(--bad)" }}>
          <div className="row wrap between">
            <h2>{res.correct ? "Spot on." : res.verdictRight ? "Right call, different failure type." : "Not quite."}</h2>
            <span className="chip ok">{res.counted ? "Counts toward your streak" : "Already counted today"}</span>
          </div>
          {res.gold.verdict === "pass" ? <p><b>PASS.</b> This output is true to its inputs — nothing here would hurt a user.</p> : (
            <>
              <p><b>FAIL · {res.gold.failure}</b> <span className={`chip ${res.gold.severity === "blocking" ? "bad" : "warn"}`}>{res.gold.severity}</span></p>
              <div className="grid g3" style={{ gap: 12 }}>
                <div><span className="lbl">Which step failed</span><p className="small" style={{ marginTop: 4 }}>{res.gold.which}</p></div>
                <div><span className="lbl">Product impact</span><p className="small" style={{ marginTop: 4 }}>{res.gold.impact}</p></div>
                <div><span className="lbl">Next right move</span><p className="small" style={{ marginTop: 4 }}>{res.gold.next}</p></div>
              </div>
            </>
          )}
          <div className="row wrap"><Link className="btn acc" href="/home">Back to home</Link><Link className="btn alt" href="/cases"><Icon name="flask" size={14} />Open a case</Link></div>
        </div>
      )}
    </div>
  );
}
