"use client";
/** Shared building blocks for every Story mode act: headings, buttons, concept cards, icons. */
import { useState } from "react";
import { type Concept } from "@/content/play/hinglish/shared";
import { FxButton } from "./fx";

export const I = (i: number) => ({ ["--i" as string]: i });

/** Jump to the top once the next screen has rendered. Instant: a smooth scroll on phones gets cut off when the page height changes. */
export function toTop() {
  if (typeof window === "undefined") return;
  requestAnimationFrame(() => requestAnimationFrame(() => window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior })));
}

/** After an answer is graded, glide down so the feedback and the next button are in view. */
export function toBottom() {
  if (typeof window === "undefined") return;
  window.setTimeout(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "smooth" }), 120);
}

/** A screen heading. Leave out k to show the title alone, with no small label above it. */
export function Head({ k, t, l, i = 0 }: { k?: string; t: string; l?: string; i?: number }) {
  return <>
    {k && <div className="pl-kicker" style={I(i)}>{k}</div>}
    <h1 className="pl-h1" style={I(i + 1)}>{t}</h1>
    {l && <p className="pl-lead" style={I(i + 2)}>{l}</p>}
  </>;
}

export function Label({ children, style }: { children: React.ReactNode; style?: React.CSSProperties }) {
  return <div className="pl-label" style={style}>{children}</div>;
}

export function Cta({ children, onClick, disabled, wait, className }: { children: React.ReactNode; onClick: () => void; disabled?: boolean; wait?: boolean; className?: string }) {
  return <FxButton onClick={onClick} disabled={disabled} wait={wait} className={className}>{children}<Arrow /></FxButton>;
}

/** Sure / Think so / Guessing. */
export function ConceptCard({ c, fresh }: { c: Concept; fresh?: boolean }) {
  return (
    <div className={`pl-concept ${fresh ? "fresh" : ""}`}>
      <b>{c.term}</b>
      <span>{c.plain}</span>
      <em>{c.example}</em>
    </div>
  );
}

/** Wraps an animated scene with a small "play again" control. */
export function Replayable({ children, label = "↻ Sort again" }: { children: React.ReactNode; label?: string }) {
  const [k, setK] = useState(0);
  return <div className="pl-replay">
    <div key={k}>{children}</div>
    <button className="pl-link" onClick={() => setK((x) => x + 1)} aria-label="Play the animation again">{label}</button>
  </div>;
}

const sv = { fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
export function Arrow({ left }: { left?: boolean }) { return <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" {...sv} style={{ transform: left ? "scaleX(-1)" : undefined }}><path d="M5 12h14M13 6l6 6-6 6" /></svg>; }
export function SearchIcon() { return <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" {...sv}><circle cx="11" cy="11" r="6" /><path d="M20 20l-4.5-4.5" /></svg>; }
export function Talk() { return <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" {...sv}><path d="M4 5h16v10H9l-5 4z" /><path d="M8 9h8M8 12h5" /></svg>; }
export function Bars() { return <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" {...sv}><path d="M5 20V10M12 20V4M19 20v-7" /></svg>; }
export function Lock() { return <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" {...sv}><path d="M6 11h12v10H6zM8 11V8a4 4 0 118 0v3" /></svg>; }
export function Flame() { return <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true" {...sv}><path d="M12 3c1 4 5 5 5 10a5 5 0 01-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 1-9z" /></svg>; }
