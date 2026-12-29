"use client";
/**
 * The frame every Ask Ecomz act shares: a step list on the left (jump back to any screen you've reached),
 * a small progress strip on each screen, and a light tint that changes with the kind of screen:
 * learning, a quiz, an assignment or a scorecard. On phones the step list opens as a drawer.
 */
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { Arrow, toTop } from "./kit";

export type Mode = "learn" | "quiz" | "task" | "score";
export type StepDef = { id: string; label: string; part: string; mode?: Mode };
const MODE_LABEL: Record<Mode, string> = { learn: "Learn", quiz: "Quiz", task: "Assignment", score: "Scorecard" };
export const ACTS = [
  { n: 1, name: "Read", href: "/play/ask-larkbay" },
  { n: 2, name: "Define", href: "/play/ask-larkbay/act-2" },
  { n: 3, name: "Automate", href: "/play/ask-larkbay/act-3" },
  { n: 4, name: "Decide", href: "/play/ask-larkbay/act-4" },
];

/** Preview: every step is open in the step list, reached or not. Set to false to unlock steps only as they are reached. */
export const PREVIEW_ALL_STEPS = true;

/** The furthest screen reached, kept next to the step so the list can unlock it. */
export const reach = (step: number, max?: number) => Math.max(step, max ?? 0);

type Props = {
  act: number; steps: StepDef[]; step: number; max: number; jump: (i: number) => void; minutes: number;
  mini?: ReactNode; children: ReactNode; cta: ReactNode; topRef?: RefObject<HTMLDivElement | null>;
  /** Changes when the act moves to a new screen inside one step (a new round, the submitted view). */
  view?: string;
};

export function Shell({ act, steps, step, max, jump, minutes, mini, children, cta, topRef, view = "" }: Props) {
  const [open, setOpen] = useState(false);
  // Every new screen starts at the top, however it was reached (a button, the step list, back).
  const seen = useRef(`${step}|${view}`);
  useEffect(() => {
    const k = `${step}|${view}`;
    if (seen.current !== k) { seen.current = k; toTop(); }
  }, [step, view]);
  const cur = steps[step] ?? steps[0];
  const mode = cur.mode ?? "learn";
  const left = Math.max(1, Math.round((minutes * (steps.length - step - 1)) / steps.length));
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open]);

  return (
    <div className="pl lb">
      <div className="pl-top lb-top" ref={topRef}>
        <Link href="/play"><Arrow left /> Story mode</Link>
        <button className="lb-stepsbtn" onClick={() => setOpen(true)} aria-expanded={open} aria-haspopup="dialog">
          <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d="M4 6h16M4 12h16M4 18h10" /></svg>
          Steps · {step + 1}/{steps.length}
        </button>
        <span className="pl-case">Case 13-0201 · Act {act} · {ACTS[act - 1].name}</span>
      </div>
      <div className="pl-wrap lb-wrap">
        <nav className="lb-nav" aria-label="Steps in this act"><StepNav act={act} steps={steps} step={step} max={max} pick={jump} /></nav>
        <main className="pl-stage" data-mode={mode} aria-live="polite">
          <div className="lb-prog">
            <div className="row">
              <span className={`lb-mode ${mode}`}>{MODE_LABEL[mode]}</span>
              <span className="part">{cur.part}</span>
              <span className="r">Step {step + 1} of {steps.length} · about {left} min left</span>
            </div>
            <div className="bar" role="progressbar" aria-valuemin={1} aria-valuemax={steps.length} aria-valuenow={step + 1} aria-label="Progress in this act"><i style={{ width: `${((step + 1) / steps.length) * 100}%` }} /></div>
          </div>
          {mini && <div className="pl-mini">{mini}</div>}
          {children}
          <div className="pl-cta">{cta}</div>
        </main>
      </div>
      {open && (
        <div className="lb-drawer" role="dialog" aria-modal="true" aria-label="Steps in this act" onClick={() => setOpen(false)}>
          <div className="in" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <b style={{ fontSize: 14 }}>Steps</b>
              <button className="pl-link" onClick={() => setOpen(false)} autoFocus>Close</button>
            </div>
            <StepNav act={act} steps={steps} step={step} max={max} pick={(i) => { setOpen(false); jump(i); }} />
          </div>
        </div>
      )}
    </div>
  );
}

function StepNav({ act, steps, step, max, pick }: { act: number; steps: StepDef[]; step: number; max: number; pick: (i: number) => void }) {
  const parts: { part: string; items: { s: StepDef; i: number }[] }[] = [];
  steps.forEach((s, i) => {
    const last = parts[parts.length - 1];
    if (last && last.part === s.part) last.items.push({ s, i }); else parts.push({ part: s.part, items: [{ s, i }] });
  });
  return (
    <div className="lb-steps-in">
      <div className="lb-acts">
        {ACTS.map((a) => a.n === act
          ? <span key={a.n} className="now" aria-current="page">{a.n} · {a.name}</span>
          : <Link key={a.n} href={a.href}>{a.n} · {a.name}</Link>)}
      </div>
      {parts.map((p) => (
        <div key={p.part + p.items[0].i} className="grp">
          <div className="h">{p.part}</div>
          {p.items.map(({ s, i }) => {
            const now = i === step, open = PREVIEW_ALL_STEPS || i <= max, done = i <= max;
            return (
              <button key={s.id} className={`${now ? "now" : ""} ${done && !now ? "done" : ""} m-${s.mode ?? "learn"}`} disabled={!open} aria-current={now ? "step" : undefined} onClick={() => pick(i)}>
                <span className="ic" aria-hidden="true">{now ? "●" : done ? "✓" : ""}</span>
                <span>{s.label}</span>
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
}
