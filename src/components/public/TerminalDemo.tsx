"use client";
import { useEffect, useState } from "react";

// The naive model eval vs the product eval, typed out like a terminal session.
const LINES: { t: string; cls?: string; pause?: number }[] = [
  { t: "/* Photo to listing · 240 real traces (Amazon Berkeley Objects) */", cls: "dim", pause: 400 },
  { t: "$ evals run --gate dashboard", cls: "acc", pause: 300 },
  { t: "  json schema valid ........ 240/240", cls: "dim" },
  { t: "  title length ok .......... 236/240", cls: "dim" },
  { t: "→ PASS 94%   format ok", cls: "ok", pause: 900 },
  { t: "$ evals run --gate product --slices", cls: "acc", pause: 300 },
  { t: "  used items, dim photos ... 46% fail", cls: "no" },
  { t: "  listings over $100 ....... 38% fail", cls: "no" },
  { t: "  auto-published, unconfirmed price: 9", cls: "no" },
  { t: "→ BLOCK LAUNCH   3 blocking failure types", cls: "no", pause: 600 },
];

export default function TerminalDemo() {
  const [n, setN] = useState(LINES.length);
  const [chars, setChars] = useState(0);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches) return;
    setN(0); setChars(0);
    let line = 0, c = 0, timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      if (mq.matches) { setN(LINES.length); return; }
      if (line >= LINES.length) { timer = setTimeout(() => { line = 0; c = 0; setN(0); setChars(0); tick(); }, 6000); return; }
      c += 2;
      if (c >= LINES[line].t.length) { line++; c = 0; setN(line); setChars(0); timer = setTimeout(tick, LINES[line - 1].pause ?? 120); return; }
      setChars(c); timer = setTimeout(tick, 18);
    };
    timer = setTimeout(tick, 500);
    return () => clearTimeout(timer);
  }, []);
  return (
    <div className="term" role="img" aria-label="Dashboard eval says PASS 94%. Product eval by slice says BLOCK LAUNCH: 46% of used items with dim photos fail, 38% of listings over $100 fail.">
      <div className="row" style={{ gap: 6, marginBottom: 10 }} aria-hidden>
        <i style={{ width: 10, height: 10, borderRadius: 5, background: "#FF5F57" }} /><i style={{ width: 10, height: 10, borderRadius: 5, background: "#FEBC2E" }} /><i style={{ width: 10, height: 10, borderRadius: 5, background: "#28C840" }} />
      </div>
      <div aria-hidden>
        {LINES.slice(0, n).map((l, i) => <div key={i} className={l.cls}>{l.t}</div>)}
        {n < LINES.length && <div className={LINES[n].cls}>{LINES[n].t.slice(0, chars)}<span className="caret" /></div>}
        {n >= LINES.length && <div><span className="caret" /></div>}
      </div>
    </div>
  );
}
