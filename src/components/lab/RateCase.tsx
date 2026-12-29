"use client";
import { useState } from "react";
import { api } from "@/lib/client";

export default function RateCase({ caseId, initial }: { caseId: string; initial: { rating: number | null; confidence: number | null } }) {
  const [rating, setRating] = useState(initial.rating);
  const [conf, setConf] = useState(initial.confidence);
  const [saved, setSaved] = useState(false);
  const save = async (patch: { rating?: number; confidence?: number }) => {
    if (patch.rating) setRating(patch.rating);
    if (patch.confidence) setConf(patch.confidence);
    await api("/api/lab/rate", { caseId, ...patch });
    setSaved(true);
  };
  const Scale = ({ v, on, label }: { v: number | null; on: (n: number) => void; label: string }) => (
    <div className="col g4"><span className="small b">{label}</span>
      <div className="seg" role="group" aria-label={label}>{[1, 2, 3, 4, 5].map((n) => <button key={n} className={v === n ? "on" : ""} onClick={() => on(n)}>{n}</button>)}</div></div>
  );
  return (
    <div className="card pad row wrap no-print" style={{ gap: 24, animation: "none" }}>
      <Scale v={rating} on={(n) => save({ rating: n })} label="How good was this case?" />
      <Scale v={conf} on={(n) => save({ confidence: n })} label="How confident are you now to evaluate and ship an AI feature?" />
      {saved && <span className="chip good">Thanks — saved</span>}
    </div>
  );
}
