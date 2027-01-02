"use client";
import { useEffect, useRef, useState } from "react";
import { CASES, FIX_AT, type Case, type Icon } from "@/content/home-cases";
import { SCENES } from "./CaseScenes";

/* Famous AI failures as short animated films. Beats 0-3 replay what happened; a rewind, then beats 4-6
   replay the same moment with the missing check in place. Scenes read the beat from classes on the film:
   at-N (reached beat N) for state that builds up, data-b for one-shot moments. */

const PATHS: Record<Icon | "user" | "shield", string[]> = {
  image: ["M4 5h16v14H4z", "M4 16l5-5 4 4 3-3 4 4", "M15.5 8.5h.01"],
  db: ["M5 6c0-1.7 3.1-3 7-3s7 1.3 7 3-3.1 3-7 3-7-1.3-7-3z", "M5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6", "M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3"],
  search: ["M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13z", "M20 20l-4.8-4.8"],
  bell: ["M6 16V11a6 6 0 0 1 12 0v5l2 2H4z", "M10 20a2 2 0 0 0 4 0"],
  chat: ["M4 5h16v11H9l-5 4z", "M8 9.5h8", "M8 12.5h5"],
  post: ["M4 10v4l11 5V5z", "M15 9a3 3 0 0 1 0 6", "M7 14l1.5 5"],
  user: ["M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z", "M4 21a8 8 0 0 1 16 0"],
  shield: ["M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z", "M8.5 12l2.5 2.5 4.5-5"],
};
export function Ico({ n, size = 24 }: { n: keyof typeof PATHS; size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{PATHS[n].map((d) => <path key={d} d={d} />)}</svg>;
}

/** The rewind card: an LLM judge reads three outputs and marks each one. */
function JudgeAnim() {
  return (
    <svg className="rw-j" viewBox="0 0 220 110" width="220" height="110" aria-hidden="true">
      {[0, 1, 2].map((k) => (
        <g key={k} transform={`translate(0 ${14 + k * 30})`}>
          <rect x="4" y="0" width="96" height="20" rx="6" className="rw-out" />
          <rect x="12" y="6" width={[58, 44, 66][k]} height="3" rx="1.5" className="rw-txt" /><rect x="12" y="12" width={[36, 50, 30][k]} height="3" rx="1.5" className="rw-txt" />
          <g className={`rw-mk m${k}`} transform="translate(112 10)">
            <circle r="9" className={k === 1 ? "no" : "ok"} />
            <path d={k === 1 ? "M-3.5 -3.5 3.5 3.5M3.5 -3.5 -3.5 3.5" : "M-4 0 -1 3 4.5 -3"} />
          </g>
        </g>
      ))}
      <g className="rw-lens"><circle cx="0" cy="0" r="9" /><path d="M6.5 6.5 12 12" /></g>
      <g transform="translate(150 20)">
        <path d="M30 6V-2" className="rw-ant" /><circle cx="30" cy="-5" r="4" className="rw-bulb" />
        <rect x="0" y="6" width="60" height="48" rx="14" className="rw-head" />
        <rect x="9" y="17" width="42" height="24" rx="9" className="rw-face" />
        <g className="rw-eyes"><circle cx="21" cy="29" r="4" /><circle cx="39" cy="29" r="4" /></g>
        <rect x="14" y="58" width="32" height="12" rx="4" className="rw-tag" />
        <text x="30" y="67" textAnchor="middle" className="rw-tt">JUDGE</text>
      </g>
    </svg>
  );
}

const BEAT_MS = 4200;
const LONG = new Set([1, 2]); // beats with typing or counting get a little longer
const ms = (b: number) => (LONG.has(b) ? BEAT_MS + 900 : BEAT_MS);

// On phones the scene shows one column at a time: the one where this beat happens.
const FOCUS: Record<string, number[]> = {
  gemini: [0, 1, 0, 2, 2, 2, 2],
  replit: [0, 1, 3, 0, 2, 1, 3],
  overviews: [0, 1, 0, 2, 2, 2, 0],
  apple: [0, 0, 0, 1, 1, 1, 1],
  aircanada: [0, 0, 1, 2, 2, 2, 0],
  grok: [0, 0, 2, 2, 1, 2, 2],
};

const FIX_LABEL = "How robust evals could have captured this?";

function useReduced() {
  const [r, setR] = useState(false);
  useEffect(() => { setR(window.matchMedia("(prefers-reduced-motion: reduce)").matches); }, []);
  return r;
}

export default function CaseStage({ pick, onPick }: { pick: string; onPick: (id: string) => void }) {
  const cur: Case = CASES.find((c) => c.id === pick) ?? CASES[0];
  const n = cur.beats.length;
  const card = useRef<HTMLDivElement>(null);
  const [beat, setBeat] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [visible, setVisible] = useState(false);
  const [seen, setSeen] = useState<Set<string>>(() => new Set([CASES[0].id]));
  const reduced = useReduced();

  useEffect(() => {
    const el = card.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setVisible(true); io.disconnect(); } }, { threshold: .3 });
    io.observe(el); return () => io.disconnect();
  }, []);

  // new case: start from the top (reduced motion: show the last beat, no autoplay)
  useEffect(() => { setBeat(reduced ? n - 1 : 0); setPlaying(!reduced); }, [pick, reduced, n]);
  useEffect(() => { setSeen((s) => (s.has(pick) ? s : new Set(s).add(pick))); }, [pick]);

  useEffect(() => {
    if (!visible || !playing) return;
    const t = window.setTimeout(() => { if (beat >= n - 1) setPlaying(false); else setBeat(beat + 1); }, ms(beat));
    return () => clearTimeout(t);
  }, [beat, playing, visible, n]);

  const idx = CASES.findIndex((c) => c.id === cur.id);
  const go = (d: number) => onPick(CASES[(idx + d + CASES.length) % CASES.length].id);
  const jump = (b: number) => { setBeat(b); setPlaying(false); };
  const done = !playing && beat === n - 1;
  const toggle = () => { if (done) { setBeat(0); setPlaying(true); } else setPlaying((p) => !p); };
  const Scene = SCENES[cur.id];
  const fix = beat >= FIX_AT;
  const at = Array.from({ length: beat + 1 }, (_, i) => `at-${i}`).join(" ");
  const acts: [string, number, number][] = [["What happened", 0, FIX_AT], [FIX_LABEL, FIX_AT, n]];

  return (
    <div className="cs" ref={card}>
      <div className="cs-tabs" role="tablist" aria-label="Pick a case">
        {CASES.map((c) => (
          <button key={c.id} type="button" role="tab" aria-selected={c.id === cur.id} className={`cs-tab ${c.id === cur.id ? "on" : ""} ${seen.has(c.id) ? "seen" : ""}`} onClick={() => onPick(c.id)}>
            <span className="cs-ti"><Ico n={c.icon} size={22} /></span>
            <span className="cs-tt"><b>{c.name}</b><small>{c.when}</small></span>
          </button>
        ))}
      </div>

      <article className="cs-card" key={cur.id}>
        <header className="cs-head">
          <div>
            <h3>{cur.name}</h3>
            <p className="cs-loss">{cur.loss}</p>
          </div>
        </header>

        <div className="cs-bar" role="group" aria-label="Chapters">
          {acts.map(([label, a, z]) => (
            <div key={label} className={`cs-act ${a === 0 ? "bad" : "ok"}`}>
              <p className="cs-ah"><span className="cs-ai">{a === 0 ? "✕" : <Ico n="shield" size={14} />}</span>{label}</p>
              <div className="cs-segs">
                {cur.beats.slice(a, z).map((bt, j) => {
                  const i = a + j;
                  const st = i < beat ? "done" : i === beat ? (playing && visible ? "run" : "now") : "";
                  return (
                    <button key={i} type="button" className={`cs-seg ${st}`} onClick={(e) => { e.stopPropagation(); jump(i); }} aria-label={`Beat ${i + 1}: ${bt[0]}`} aria-current={i === beat}>
                      <em>{i + 1}</em>
                      {j < z - a - 1 && <i style={{ animationDuration: `${ms(i)}ms` }} />}
                      <span>{bt[0]}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <div className={`cs-cap ${fix ? "ok" : "bad"}`} aria-live="polite">

          <div className="cs-capin solo" key={`${cur.id}-${beat}`}>
            <p className="cs-ct">{cur.beats[beat][1]}</p>
          </div>
          <button type="button" className={`cs-pp ${done ? "again" : playing ? "pause" : "play"}`} onClick={(e) => { e.stopPropagation(); toggle(); }} aria-label={done ? "Replay" : playing ? "Pause" : "Play"}>
            {done ? <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12a8 8 0 1 0 2.4-5.7" /><path d="M4 4v4h4" /></svg>
              : playing ? <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1.2" /><rect x="14" y="5" width="4" height="14" rx="1.2" /></svg>
              : <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z" /></svg>}
            <span>{done ? "Replay" : playing ? "Pause" : "Play"}</span>
          </button>
        </div>

        <div className={`csf ${at} ${fix ? "fix" : ""}`} data-b={visible ? beat : -1} data-f={FOCUS[cur.id]?.[beat] ?? 0} aria-hidden="true" onClick={toggle}>
          <span className="csf-tag">{fix ? "Illustration" : cur.when}</span>
          {Scene && visible && <Scene b={beat} />}
          {beat === FIX_AT && visible && !reduced && <div className="csf-rw"><JudgeAnim /><b>How robust AI evals could have captured this</b><small>⏪ Same moment, rewound</small></div>}
        </div>

        <footer className="cs-foot">
          <p className="cs-src">Sources: {cur.src.map(([l, u], i) => <span key={u}>{i > 0 && " · "}<a href={u} target="_blank" rel="noreferrer">{l} ↗</a></span>)}</p>
          <div className="cs-nav">
            <button type="button" onClick={() => go(-1)} aria-label="Previous case">←</button>
            <span>{idx + 1} of {CASES.length}</span>
            <button type="button" onClick={() => go(1)} aria-label="Next case">→</button>
          </div>
        </footer>
      </article>
    </div>
  );
}
