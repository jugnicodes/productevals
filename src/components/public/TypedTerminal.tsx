"use client";
/** The hero's light terminal: types each line in turn. Server-rendered fully visible; reduced motion shows it at once. */
import { useEffect, useState, type ReactNode } from "react";

const LINES: { text: string; render: (s: string) => ReactNode }[] = [
  { text: "$ evals run --gate dashboard", render: (s) => <><span className="acc">{s.slice(0, 1)}</span>{s.slice(1)}</> },
  { text: "→ PASS 94% format ok", render: (s) => <>{s.slice(0, 2)}<b className="acc">{s.slice(2, 10)}</b><span className="mut">{s.slice(10)}</span></> },
  { text: "$ evals run --gate product", render: (s) => <><span className="acc">{s.slice(0, 1)}</span>{s.slice(1)}</> },
  { text: "→ BLOCK LAUNCH", render: (s) => <>{s.slice(0, 2)}<b className="no">{s.slice(2)}</b></> },
];
const TOTAL = LINES.reduce((n, l) => n + l.text.length, 0);

export default function TypedTerminal() {
  const [shown, setShown] = useState(TOTAL);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setShown(0);
    let n = 0, t: ReturnType<typeof setTimeout>;
    const tick = () => {
      n++; setShown(n);
      if (n >= TOTAL) return;
      const lineEnd = LINES.reduce<number[]>((a, l) => [...a, (a.at(-1) ?? 0) + l.text.length], []).includes(n);
      t = setTimeout(tick, lineEnd ? 380 : 42);
    };
    t = setTimeout(tick, 500);
    return () => clearTimeout(t);
  }, []);
  let left = shown;
  return (
    <div className="lp-term" role="img" aria-label="The dashboard gate passes at 94% format OK; the product gate blocks the launch.">
      <div className="mut">/* Photo to listing · 240 traces */</div>
      {LINES.map((l, i) => {
        const s = l.text.slice(0, Math.max(0, left)); left -= l.text.length;
        const last = i === LINES.length - 1;
        return <div key={i} style={{ minHeight: "1.9em", whiteSpace: "nowrap" }}>{l.render(s)}{last && <> <span className="caret" /></>}</div>;
      })}
    </div>
  );
}
