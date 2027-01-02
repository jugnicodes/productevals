"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/client";

type Result = { score: number; total: number; passed: boolean; results: { correct: boolean; answer: number; why: string }[]; nextDue: string | null };

export default function Quiz({ id, questions }: { id: string; questions: { q: string; options: string[] }[] }) {
  const [ans, setAns] = useState<(number | null)[]>(questions.map(() => null));
  const [res, setRes] = useState<Result | null>(null);
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  const submit = async () => {
    setBusy(true);
    try { setRes(await api("/api/learn/quiz", { id, answers: ans })); router.refresh(); } finally { setBusy(false); }
  };
  return (
    <div className="col g16">
      {questions.map((qq, i) => (
        <fieldset key={i} className="col g8" style={{ border: 0, padding: 0, margin: 0 }}>
          <legend className="b" style={{ marginBottom: 8 }}>{i + 1}. {qq.q}</legend>
          {qq.options.map((o, j) => {
            const r = res?.results[i];
            const cls = r ? (j === r.answer ? "right" : ans[i] === j ? "wrong" : "") : ans[i] === j ? "on" : "";
            return (
              <button key={j} type="button" className={`opt ${cls}`} disabled={!!res} aria-pressed={ans[i] === j} onClick={() => setAns(ans.map((a, k) => (k === i ? j : a)))}>{o}</button>
            );
          })}
          {res && <p className="small mut">{res.results[i].correct ? "Right. " : "Not quite. "}{res.results[i].why}</p>}
        </fieldset>
      ))}
      {!res ? (
        <button className="btn acc" style={{ alignSelf: "flex-start" }} disabled={busy || ans.some((a) => a === null)} onClick={submit}>Check answers</button>
      ) : (
        <div className={`notice ${res.passed ? "good" : "warn"} row wrap between`}>
          <span>{res.score}/{res.total} correct. {res.passed ? <>Passed: counts toward today's streak. Next review on <b>{res.nextDue}</b>.</> : "Read the section again and retry: it'll come back as a review tomorrow."}</span>
          <button className="btn alt sm" onClick={() => { setRes(null); setAns(questions.map(() => null)); }}>Try again</button>
        </div>
      )}
    </div>
  );
}
