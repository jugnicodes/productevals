"use client";
/* A document made of coloured parts: tap a part to see what it says and what goes wrong without it.
   Used for the judge prompt (Step 3) and the launch call (Step 4). Styles: "ap-" in play.css. */
import { useEffect, useState, type ReactNode } from "react";
import { I } from "./kit";

export type Part = { k: string; label: string; say: string; without: string; icon: string; bg: string; tag?: string; mono?: boolean; dashed?: boolean };

export const PART_ICONS = {
  target: "M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18 M12 8a4 4 0 1 0 0 8a4 4 0 1 0 0-8 M12 11.2v1.6",
  cross: "M6 6l12 12 M18 6L6 18",
  shield: "M12 3l7 3v6c0 4-3 7-7 9-4-2-7-5-7-9V6z M9 12l2 2 4-4",
  cards: "M4 7h11v11H4z M8 4h12v11",
  braces: "M8 4c-2 0-3 1-3 3v2c0 1-1 2-2 2 1 0 2 1 2 2v2c0 2 1 3 3 3 M16 4c2 0 3 1 3 3v2c0 1 1 2 2 2-1 0-2 1-2 2v2c0 2-1 3-3 3",
  flag: "M5 21V4 M5 4h12l-2 4 2 4H5",
  chart: "M4 20h16 M7 20v-6 M12 20V8 M17 20v-9",
  alert: "M12 4l9 16H3z M12 10v4 M12 17v.5",
  next: "M4 12h14 M13 6l6 6-6 6",
  scale: "M12 4v16 M7 20h10 M5 7h14 M5 7l-2.5 6h5z M19 7l-2.5 6h5z",
};
const Icon = ({ d, size = 20 }: { d: string; size?: number }) => <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true"><path d={d} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>;

export function PartsExplorer({ title, parts, opened, open, done }: { title: string; parts: Part[]; opened: string[]; open: (k: string) => void; done?: ReactNode }) {
  const [sel, setSel] = useState(parts[0].k);
  useEffect(() => { open(parts[0].k); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const choose = (k: string) => { setSel(k); open(k); };
  const i = parts.findIndex((p) => p.k === sel), p = parts[i];
  const n = parts.filter((q) => opened.includes(q.k)).length, all = n === parts.length;
  return <>
    <div className={`ap-hint ${all ? "done" : ""}`} style={I(1)} aria-live="polite">
      {all ? <span className="hand" aria-hidden="true"><Icon d="M5 12l4 4 10-10" size={22} /></span> : <span className="finger" aria-hidden="true" />}
      <b>{all ? "All parts opened" : "Tap each coloured part to open it"}</b>
      <span className="ct"><small>{n}/{parts.length}</small></span>
    </div>
    <div className="ap" style={I(2)}>
      <div className="ap-doc" role="tablist" aria-label={title}>
        <div className="ap-bar"><i /><i /><i /><span>{title}</span></div>
        {parts.map((q, k) => (
          <button key={q.k} role="tab" aria-selected={sel === q.k} className={`ap-blk ${q.dashed ? "dash" : ""} ${sel === q.k ? "on" : ""}`} style={{ "--bg": q.bg, animationDelay: `${.15 + k * .16}s` } as React.CSSProperties} onClick={() => choose(q.k)}>
            <span className="ic"><Icon d={q.icon} /></span>
            <span className="tx"><b>{q.label}</b>{q.tag && <em>{q.tag}</em>}</span>
            {opened.includes(q.k) ? <span className="st ok" aria-label="opened">✓</span> : <span className="st tap" aria-hidden="true" />}
          </button>
        ))}
      </div>
      <div key={sel} className="ap-panel" role="tabpanel" style={{ "--bg": p.bg } as React.CSSProperties}>
        <div className="h"><span className="ic"><Icon d={p.icon} size={26} /></span><b>{p.label}</b></div>
        <p className={`says ${p.mono ? "pl-mono" : ""}`}>{p.say}</p>
        <div className="wo"><b>Without it:</b> {p.without}</div>
      </div>
    </div>
    {done && parts.every((q) => opened.includes(q.k)) && <div style={{ animation: "plRise .45s both" }}>{done}</div>}
  </>;
}
