"use client";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { api } from "@/lib/client";
import Icon from "../Icon";

/** Slot picker grouped by day, in the learner's timezone. */
export default function BookCall({ slots, tz, canBook, reason }: { slots: string[]; tz: string; canBook: boolean; reason?: string }) {
  const router = useRouter();
  const fmtDay = (iso: string) => new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: tz }).format(new Date(iso));
  const fmtTime = (iso: string) => new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: tz }).format(new Date(iso));
  const days = useMemo(() => {
    const m = new Map<string, string[]>();
    for (const s of slots) { const k = fmtDay(s); m.set(k, [...(m.get(k) ?? []), s]); }
    return [...m.entries()];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slots, tz]);
  const [day, setDay] = useState(0);
  const [pick, setPick] = useState<string | null>(null);
  const [topic, setTopic] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<{ m: string; href?: string } | null>(null);
  const [ok, setOk] = useState<string | null>(null);

  if (!days.length) return <div className="empty">No open slots in the next two weeks. Ask a mentor in writing instead.</div>;
  const book = async () => {
    if (!pick) return;
    setBusy(true); setErr(null);
    try { const r = await api<{ meetUrl: string }>("/api/calls", { startsAt: pick, topic }); setOk(r.meetUrl); setPick(null); setTopic(""); router.refresh(); }
    catch (e: any) { setErr({ m: e.message, href: e.data?.href }); } finally { setBusy(false); }
  };
  return (
    <div className="col g16">
      <div className="row wrap" style={{ gap: 6 }} role="tablist" aria-label="Day">
        {days.map(([d], i) => (
          <button key={d} role="tab" aria-selected={i === day} className={`btn sm ${i === day ? "" : "alt"}`} onClick={() => { setDay(i); setPick(null); }}>{d}</button>
        ))}
      </div>
      <div className="row wrap" style={{ gap: 6 }}>
        {days[day][1].map((s) => (
          <button key={s} className={`btn sm ${pick === s ? "acc" : "alt"}`} onClick={() => setPick(s)} aria-pressed={pick === s}>{fmtTime(s)}</button>
        ))}
      </div>
      <p className="hint">Times shown in {tz}. 30-minute calls (45 minutes for paid calls).</p>
      <label className="f">What should we cover?
        <input className="in" value={topic} onChange={(e) => setTopic(e.target.value)} maxLength={300} placeholder="e.g. Review my ship memo for Photo to listing" />
      </label>
      {err && <div className="notice warn small row wrap"><span className="grow">{err.m}</span>{err.href && <Link className="btn acc sm" href={err.href}>Buy a call</Link>}</div>}
      {ok && <div className="notice good small">Booked. Join link: <a href={ok} target="_blank" rel="noreferrer">{ok}</a> — also sent by email.</div>}
      {!canBook && reason && <div className="notice warn small">{reason}</div>}
      <div className="row wrap">
        <button className="btn acc" disabled={!pick || topic.trim().length < 5 || busy || !canBook} onClick={book}>
          {busy ? <span className="spin" /> : <Icon name="calendar" size={16} />} {pick ? `Book ${fmtDay(pick)}, ${fmtTime(pick)}` : "Pick a time"}
        </button>
      </div>
    </div>
  );
}
