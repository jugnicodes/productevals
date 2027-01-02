"use client";
/** Building blocks for the Ask Ecomz story: the model's fields, with a diff against the correct reading. */
import type { ReactNode } from "react";
import type { View } from "@/content/play/larkbay/shared";
import type { A } from "./deck";
import { I, Label, SearchIcon } from "./kit";

const same = (a: [string, string], b: [string, string]) => a[0] === b[0] && a[1].toLowerCase() === b[1].toLowerCase();

/** One output as rows of field → value. With `vs`, rows that differ are marked: wrong (model) or added (correct reading). */
export function Fields({ v, vs, mode = "model", label }: { v: View; vs?: View; mode?: "model" | "gold"; label?: string }) {
  if (v.raw) return (
    <div className="pl-card soft" style={{ display: "grid", gap: 8 }}>
      <Label style={{ marginBottom: 0 }}>{label ?? "WHAT ASK ECOMZ SENT BACK"}</Label>
      <pre className="pl-mono" style={{ margin: 0, whiteSpace: "pre-wrap", wordBreak: "break-word", fontSize: 11.5, lineHeight: 1.5, color: "var(--navy)" }}>{v.raw}</pre>
    </div>
  );
  const rows = v.fields;
  const missing = mode === "model" && vs ? vs.fields.filter((g) => !rows.some((r) => r[0] === g[0])) : [];
  return (
    <div className="pl-card soft" style={{ display: "grid", gap: 8 }}>
      <Label style={{ marginBottom: 0 }}>{label ?? "WHAT ASK ECOMZ UNDERSTOOD"}</Label>
      <div className="lb-fields">
        {rows.length === 0 && <div className="lb-row"><small>fields</small><span className="pl-chip">none</span></div>}
        {rows.map((r) => {
          const diff = vs && !vs.fields.some((g) => same(r, g));
          return <div key={r[0] + r[1]} className="lb-row"><small>{r[0]}</small><span className={`pl-chip ${diff ? (mode === "model" ? "lost" : "add") : ""}`}>{r[1]}</span></div>;
        })}
        {missing.map((g) => <div key={"m" + g[0]} className="lb-row"><small>{g[0]}</small><span className="pl-chip lb-miss">missing</span></div>)}
      </div>
      {v.search && mode === "model" && <div className="lb-row"><small>search sent</small><span className="pl-chip" style={{ fontStyle: "italic" }}>{v.search}</span></div>}
      {v.clarify && <div className="lb-row"><small>asks shopper</small><span className="pl-chip">to clarify</span></div>}
    </div>
  );
}

/** A one-off question inside a screen: pick, lock in (graded on the server by the caller), then the answer and why. */
export function InlineQ({ item, a, pick, lock, busy }: { item: { id: string; prompt: string; options: string[] }; a?: A; pick: (k: number) => void; lock: () => void; busy: boolean }) {
  const res = a?.res;
  return (
    <div className="pl-card soft" style={{ display: "grid", gap: 8 }}>
      <p className="pl-note" style={{ margin: 0, fontWeight: 700 }}>{item.prompt}</p>
      <div className="pl-opts col">
        {item.options.map((o, k) => {
          const ok = !!res && k === res.answer, no = !!res && k === a?.pick && !res.right;
          return <button key={o} className={`pl-opt ${ok ? "ok" : no ? "no" : ""}`} aria-pressed={a?.pick === k} disabled={!!res} onClick={() => pick(k)}>{ok ? "✓ " : no ? "✕ " : ""}{o}</button>;
        })}
      </div>
      {!res ? <button className="pl-opt" style={{ justifySelf: "start" }} disabled={a?.pick == null || busy} onClick={lock}>{busy ? "Checking…" : a?.pick == null ? "Pick an answer" : "Check answer"}</button>
        : <p className="pl-note pl-why" style={{ margin: 0 }}><b style={{ color: res.right ? "var(--green)" : "var(--red)" }}>{res.right ? "✓ Right. " : "✕ Not quite. "}</b>{res.why}</p>}
    </div>
  );
}

export function QueryHead({ query, group, english, lang }: { query: string; group?: string; english?: string | null; lang?: string | null }) {
  const other = english && english.toLowerCase() !== query.toLowerCase();
  return <>
    {(group || (lang && lang !== "en")) && <div className="pl-tags" style={I(1)}>{group && <span>{group}</span>}{lang && lang !== "en" && <span>{lang === "mixed" ? "mixed language" : lang.toUpperCase()}</span>}</div>}
    <div className="pl-query" style={I(2)} dir="auto"><SearchIcon /> {query}</div>
    {other && <div className="pl-gloss" style={I(2)}>Ask Ecomz&apos;s English: {english}</div>}
  </>;
}

/** A nudge to step away for a few minutes, shown after each round and at the end of each act. */
export function BreakNudge({ title = "Five minutes away helps.", text, i = 2 }: { title?: string; text: string; i?: number }) {
  return (
    <div className="lb-break" style={I(i)}>
      <svg viewBox="0 0 64 64" width="52" height="52" aria-hidden="true" style={{ flex: "none" }}>
        <path d="M14 26 H44 V44 A12 12 0 0 1 32 56 H26 A12 12 0 0 1 14 44 Z" fill="var(--peach)" stroke="var(--navy)" strokeWidth="2.5" />
        <path d="M44 30 H48 A6 6 0 0 1 48 42 H44" fill="none" stroke="var(--navy)" strokeWidth="2.5" />
        {[22, 30, 38].map((x, k) => <path key={x} className="lb-steam" style={{ animationDelay: `${k * 0.4}s` }} d={`M${x} 20 Q${x - 4} 14 ${x} 8`} fill="none" stroke="var(--muted)" strokeWidth="2" strokeLinecap="round" />)}
      </svg>
      <div><b>{title}</b><span>{text}</span></div>
    </div>
  );
}

/** Questions to carry into the break. */
export function ThinkCard({ items, i = 5 }: { items: string[]; i?: number }) {
  return (
    <div className="pl-card pl-note" style={{ ...I(i), background: "rgba(251,238,214,.7)", borderColor: "#E3C48E" }}>
      <Label style={{ color: "#8A5A1F" }}>THINK ABOUT, OVER YOUR BREAK</Label>
      <ul style={{ margin: 0, paddingLeft: 18, display: "grid", gap: 4 }}>{items.map((x) => <li key={x}>{x}</li>)}</ul>
    </div>
  );
}

/** A small aside: honest, encouraging, one or two lines. */
export function Nudge({ icon, children, i = 6 }: { icon: string; children: React.ReactNode; i?: number }) {
  return <div className="lb-nudge" style={I(i)}><span aria-hidden="true">{icon}</span><p>{children}</p></div>;
}

/** One break layout for every round: score in the title, a break chip, the pile chart, three learnings. */
export function BreakHead({ t }: { t: string }) {
  return <>
    <h1 className="pl-h1" style={I(0)}>{t}</h1>
    <p className="lb-brk" style={I(1)}><span aria-hidden="true">☕</span> Take 5. Your progress is saved.</p>
  </>;
}

export function Learned({ items, i = 4 }: { items: ReactNode[]; i?: number }) {
  return <ul className="lb-learned" style={I(i)}>{items.map((x, k) => <li key={k} style={{ animationDelay: `${0.35 + k * 0.15}s` }}>{x}</li>)}</ul>;
}

