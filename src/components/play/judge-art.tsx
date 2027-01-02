/* Animated vector pieces for Steps 3 and 4: the LLM judge, the golden set, the judge loop, step paths and gates.
   Pure SVG + CSS (play.css, "ja-" classes). Loops gently; still under prefers-reduced-motion. */

const OK = "#2F6B4F", BAD = "#A8323E", NAVY = "#1E2A44", BLUE = "#3552C8", GOLD = "#F5CF6B", LINE = "#D5C9AF";

const Mark = ({ x, y, ok, r = 9, cls = "", d = 0 }: { x: number; y: number; ok: boolean; r?: number; cls?: string; d?: number }) => (
  <g className={cls} style={{ animationDelay: `${d}s`, transformOrigin: `${x}px ${y}px` }}>
    <circle cx={x} cy={y} r={r} fill={ok ? OK : BAD} />
    <path d={ok ? `M${x - r * .45} ${y} l${r * .3} ${r * .35} l${r * .6} -${r * .7}` : `M${x - r * .38} ${y - r * .38} l${r * .76} ${r * .76} M${x + r * .38} ${y - r * .38} l-${r * .76} ${r * .76}`} stroke="#fff" strokeWidth="2.2" fill="none" strokeLinecap="round" />
  </g>
);

const Bot = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <line x1="0" y1="-44" x2="0" y2="-32" stroke={NAVY} strokeWidth="2.5" />
    <circle className="ja-ant" cx="0" cy="-47" r="4" fill={GOLD} />
    <rect x="-34" y="-32" width="68" height="54" rx="14" fill={NAVY} />
    <rect x="-24" y="-20" width="48" height="22" rx="8" fill="#2C3B5E" />
    <g className="ja-eyes"><circle cx="-10" cy="-9" r="4.5" fill={GOLD} /><circle cx="10" cy="-9" r="4.5" fill={GOLD} /></g>
    <rect x="-12" y="8" width="24" height="4" rx="2" fill="#5D6E94" />
  </g>
);

const Person = ({ x, y, c = NAVY, label }: { x: number; y: number; c?: string; label?: string }) => (
  <g>
    <circle cx={x} cy={y - 14} r="8" fill={c} />
    <path d={`M${x - 14} ${y + 12} q0 -16 14 -16 q14 0 14 16 z`} fill={c} />
    {label && <text x={x} y={y + 26} textAnchor="middle" className="ja-t">{label}</text>}
  </g>
);

/** LLM as a judge: outputs go in, the judge stamps pass/fail with your rule, and its verdicts are compared with experts. */
export function JudgeFlowArt() {
  const judge = [true, false, true], expert = [true, false, false];
  return (
    <svg viewBox="0 0 360 200" className="ja" role="img" aria-label="Three outputs go to an LLM judge that uses your rule. It marks pass, fail, pass. Experts marked pass, fail, fail, so the third verdict disagrees and shows where to fix the judge.">
      <text x="50" y="14" textAnchor="middle" className="ja-h">AI outputs</text>
      {[0, 1, 2].map((i) => (
        <g key={i} className="ja-in" style={{ animationDelay: `${i * .35}s` }}>
          <rect x="8" y={24 + i * 52} width="84" height="40" rx="8" fill="#fff" stroke={LINE} strokeWidth="1.5" />
          <rect x="16" y={34 + i * 52} width="52" height="5" rx="2.5" fill="#C9C0AE" />
          <rect x="16" y={46 + i * 52} width="36" height="5" rx="2.5" fill="#E2DBCB" />
        </g>
      ))}
      {[0, 1, 2].map((i) => <path key={i} d={`M96 ${44 + i * 52} C120 ${44 + i * 52} 120 100 140 100`} fill="none" stroke={LINE} strokeWidth="1.5" strokeDasharray="4 4" className="ja-flow" />)}
      <g className="ja-rule"><rect x="142" y="18" width="76" height="26" rx="6" fill="#FFF6DA" stroke="#E0B84A" /><text x="180" y="35" textAnchor="middle" className="ja-t b">+ your rule</text></g>
      <Bot x={180} y={108} />
      <text x="180" y="150" textAnchor="middle" className="ja-h">LLM judge</text>
      {[0, 1, 2].map((i) => <path key={i} d={`M220 100 C240 100 240 ${44 + i * 52} 262 ${44 + i * 52}`} fill="none" stroke={LINE} strokeWidth="1.5" strokeDasharray="4 4" className="ja-flow" />)}
      <text x="276" y="14" textAnchor="middle" className="ja-h">Judge</text>
      <text x="330" y="14" textAnchor="middle" className="ja-h">Experts</text>
      {judge.map((v, i) => <Mark key={"j" + i} x={276} y={44 + i * 52} ok={v} cls="ja-pop" d={1.6 + i * .35} />)}
      {expert.map((v, i) => <Mark key={"e" + i} x={330} y={44 + i * 52} ok={v} cls="ja-pop" d={2.8 + i * .2} />)}
      {judge.map((v, i) => <text key={"q" + i} x="303" y={48 + i * 52} textAnchor="middle" className={`ja-eq ja-pop ${v === expert[i] ? "" : "no"}`} style={{ animationDelay: `${3.6 + i * .15}s` }}>{v === expert[i] ? "=" : "≠"}</text>)}
      <rect x="258" y="128" width="92" height="32" rx="16" fill="none" stroke={BAD} strokeWidth="2" className="ja-ring" />
      <text x="304" y="186" textAnchor="middle" className="ja-t b bad ja-pop" style={{ animationDelay: "4.2s" }}>fix the judge here</text>
    </svg>
  );
}

/** Golden set: real searches, two experts label, a third settles the disagreement, the set fills. */
export function GoldenArt() {
  return (
    <svg viewBox="0 0 360 170" className="ja" role="img" aria-label="Real searches go to two experts. They agree on most, a third expert settles the one they disagree on, and the labelled searches fill the golden set.">
      <text x="46" y="16" textAnchor="middle" className="ja-h">Real searches</text>
      {[0, 1, 2, 3].map((i) => <rect key={i} x="10" y={28 + i * 30} width="72" height="20" rx="10" fill="#fff" stroke={LINE} strokeWidth="1.5" className="ja-in" style={{ animationDelay: `${i * .2}s` }} />)}
      {[0, 1, 2, 3].map((i) => <rect key={"t" + i} x="20" y={36 + i * 30} width={30 + (i % 2) * 14} height="4" rx="2" fill="#C9C0AE" />)}
      <path d="M86 86 H112" stroke={LINE} strokeWidth="2" strokeDasharray="4 4" className="ja-flow" />
      <Person x={136} y={60} label="Expert A" />
      <Person x={136} y={128} label="Expert B" />
      <Mark x={166} y={46} ok cls="ja-pop" d={1} r={7} /><Mark x={166} y={114} ok cls="ja-pop" d={1.2} r={7} />
      <Mark x={184} y={46} ok={false} cls="ja-pop" d={1.6} r={7} /><Mark x={184} y={114} ok cls="ja-pop" d={1.8} r={7} />
      <text x="184" y="84" textAnchor="middle" className="ja-eq no ja-pop" style={{ animationDelay: "2.2s" }}>≠</text>
      <g className="ja-pop" style={{ animationDelay: "2.7s", transformOrigin: "222px 84px" }}><Person x={222} y={92} c={BLUE} /><text x="222" y="70" textAnchor="middle" className="ja-t b" fill={BLUE}>settles it</text></g>
      <path d="M246 86 H268" stroke={LINE} strokeWidth="2" strokeDasharray="4 4" className="ja-flow" />
      <text x="312" y="16" textAnchor="middle" className="ja-h">Golden set</text>
      <rect x="272" y="26" width="80" height="120" rx="12" fill="#FFF6DA" stroke="#E0B84A" strokeWidth="2" />
      {Array.from({ length: 12 }, (_, i) => <rect key={i} x={282 + (i % 3) * 22} y={128 - Math.floor(i / 3) * 22} width="16" height="14" rx="3" fill={i % 4 === 1 ? BAD : OK} className="ja-fill" style={{ animationDelay: `${3.2 + i * .12}s` }} />)}
      <text x="312" y="162" textAnchor="middle" className="ja-t">passes and fails</text>
    </svg>
  );
}

/** The judge loop: run, read misses, fix one thing, score on check, round again. */
export function LoopArt({ labels }: { labels: string[] }) {
  const pts: [number, number][] = [[180, 22], [318, 85], [180, 148], [42, 85]];
  return (
    <svg viewBox="0 0 360 170" className="ja" role="img" aria-label={`A loop: ${labels.join(", then ")}, then back to the start.`}>
      <ellipse cx="180" cy="85" rx="138" ry="63" fill="none" stroke={LINE} strokeWidth="2" strokeDasharray="6 6" />
      <circle r="7" fill={GOLD} stroke={NAVY} strokeWidth="2" className="ja-orbit" />
      {labels.map((l, i) => (
        <g key={l} className="ja-node" style={{ animationDelay: `${i * 1.25}s` }}>
          <rect x={pts[i][0] - 62} y={pts[i][1] - 15} width="124" height="30" rx="15" fill={NAVY} />
          <text x={pts[i][0] - 46} y={pts[i][1] + 5} textAnchor="middle" className="ja-t b" fill={GOLD}>{i + 1}</text>
          <text x={pts[i][0] + 6} y={pts[i][1] + 4.5} textAnchor="middle" className="ja-t b" fill="#fff">{l}</text>
        </g>
      ))}
      <Bot x={180} y={96} s={.62} />
    </svg>
  );
}

/* ───────────── Judge-flow diagrams (style of the "How a judge-LLM works" cards) ─────────────
   Boxes on a tinted panel, dashed arrows that flow, a gold dot that travels the route. Parts
   appear once in order; the dots and dashes keep moving. */

const PANEL = "#DCE6F6", PANEL_L = "#A9BEE6", CREAM = "#FFFBF3", PEACH = "#F2C4A6", PURPLE = "#DCD3F2", MINT = "#C3DEC8", PINK = "#F5D9DA";

function Defs({ p }: { p: string }) {
  return (
    <defs>
      {([["n", NAVY], ["r", BAD], ["g", OK]] as const).map(([k, c]) => (
        <marker key={k} id={`${p}${k}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="4.6" markerHeight="4.6" orient="auto-start-reverse">
          <path d="M2 1.8 L8 5 L2 8.2" fill="none" stroke={c} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </marker>
      ))}
    </defs>
  );
}
const Arrow = ({ d, p, c = "n", cls = "" }: { d: string; p: string; c?: "n" | "r" | "g"; cls?: string }) => (
  <path d={d} fill="none" stroke={c === "n" ? NAVY : c === "r" ? BAD : OK} strokeWidth="1.3" strokeDasharray="3.5 3.5" markerEnd={`url(#${p}${c})`} className={`ja-flow ${cls}`} />
);
const Box = ({ x, y, w, h, t, s, fill = CREAM, dash, d = 0 }: { x: number; y: number; w: number; h: number; t: string; s?: string; fill?: string; dash?: boolean; d?: number }) => (
  <g className="ja-once" style={{ animationDelay: `${d}s` }}>
    <rect x={x} y={y} width={w} height={h} rx="9" fill={fill} stroke={NAVY} strokeWidth="1.6" strokeDasharray={dash ? "5 4" : undefined} />
    <text x={x + w / 2} y={y + h / 2 + (s ? -2 : 4)} textAnchor="middle" className="ja-bt">{t}</text>
    {s && <text x={x + w / 2} y={y + h / 2 + 11} textAnchor="middle" className="ja-bs">{s}</text>}
  </g>
);
const Node = ({ cx, cy, r, t, fill = BLUE, d = 0 }: { cx: number; cy: number; r: number; t: [string, string?]; fill?: string; d?: number }) => (
  <g className="ja-once" style={{ animationDelay: `${d}s` }}>
    <circle cx={cx} cy={cy} r={r} fill={fill} stroke={NAVY} strokeWidth="1.6" />
    <text x={cx} y={cy + (t[1] ? -1 : 4)} textAnchor="middle" className={fill === BLUE ? "ja-wt" : "ja-bt"}>{t[0]}</text>
    {t[1] && <text x={cx} y={cy + 11} textAnchor="middle" className={fill === BLUE ? "ja-wt" : "ja-bt"}>{t[1]}</text>}
  </g>
);
const Num = ({ x, y, n, c = BLUE, d = 0 }: { x: number; y: number; n: number; c?: string; d?: number }) => (
  <g className="ja-once" style={{ animationDelay: `${d}s` }}>
    <circle cx={x} cy={y} r="8" fill={c} stroke="#fff" strokeWidth="1.5" />
    <text x={x} y={y + 3.5} textAnchor="middle" className="ja-nt">{n}</text>
  </g>
);
const Dot = ({ path, dur, begin = 0, square }: { path: string; dur: number; begin?: number; square?: boolean }) => (
  <g className="ja-dot">
    {square ? <rect x="-4" y="-4" width="8" height="8" rx="2" fill={GOLD} stroke={NAVY} strokeWidth="1.4" /> : <circle r="4.5" fill={GOLD} stroke={NAVY} strokeWidth="1.5" />}
    <animateMotion dur={`${dur}s`} begin={`${begin}s`} repeatCount="indefinite" path={path} />
  </g>
);
const Padlock = ({ x, y, open }: { x: number; y: number; open?: boolean }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M-5 0 V-5 a5 5 0 0 1 10 0 V0" fill="none" stroke={NAVY} strokeWidth="2.2" className={open ? "ja-unlock" : ""} />
    <rect x="-7.5" y="-0.5" width="15" height="12" rx="2.5" fill={GOLD} stroke={NAVY} strokeWidth="1.6" />
  </g>
);

/** Release gates: a release passes three gates in order, then ships, goes to a canary, or is held. */
export function GateArt() {
  const p = "ga";
  return (
    <svg viewBox="0 0 360 154" className="ja ja-big" role="img" aria-label="A new release passes three gates in order: a never rule with zero misses, a floor for every group, and no step back from today. Then it ships, goes to a small canary, or is held.">
      <Defs p={p} />
      <rect x="4" y="4" width="352" height="146" rx="14" fill={PANEL} stroke={PANEL_L} strokeWidth="1.5" />
      <Dot path="M48 38 H306 V82 H180 V106" dur={5} begin={1.2} />
      <Box x={10} y={16} w={76} h={44} t="New release" />
      <Arrow p={p} d="M86 38 H94" />
      <Box x={96} y={16} w={76} h={44} t="Never rule" s="zero misses" fill={PINK} d={0.3} />
      <Arrow p={p} d="M172 38 H180" />
      <Box x={182} y={16} w={76} h={44} t="Group floor" s="every group" fill={PURPLE} d={0.6} />
      <Arrow p={p} d="M258 38 H266" />
      <Box x={268} y={16} w={76} h={44} t="No step back" s="vs. today" fill="#F8E3A6" d={0.9} />
      <path d="M306 60 V82 H60" fill="none" stroke={NAVY} strokeWidth="1.3" strokeDasharray="3.5 3.5" className="ja-flow" />
      <Arrow p={p} c="g" d="M60 82 V104" /><Arrow p={p} d="M180 82 V104" /><Arrow p={p} c="r" d="M306 82 V104" />
      <Box x={14} y={106} w={92} h={36} t="Ship" s="every gate passes" fill={MINT} d={1.2} />
      <Box x={134} y={106} w={92} h={36} t="Canary" s="5% of shoppers" fill="#CFDDF8" d={1.4} />
      <Box x={260} y={106} w={92} h={36} t="Hold" s="a never rule fails" fill={PINK} d={1.6} />
    </svg>
  );
}

type PathIcon = "judge" | "key" | "build" | "trust" | "task" | "fix" | "gate" | "call" | "live";
const ICON: Record<PathIcon, string> = {
  judge: "M7 9h10v8H7z M10 12h.01 M14 12h.01 M12 5v4",
  key: "M8 14a4 4 0 1 1 3.5-6H20v3h-2v2h-3v-2h-3.5A4 4 0 0 1 8 14z",
  build: "M5 19l6-6 M13 5l6 6-8 8-6-6z",
  trust: "M12 3l7 3v6c0 4-3 7-7 9-4-2-7-5-7-9V6z M9 12l2 2 4-4",
  task: "M7 4h10v16H7z M9.5 9h5 M9.5 13h5 M9.5 17h3",
  fix: "M14 6a4 4 0 0 0-5 5l-5 5 3 3 5-5a4 4 0 0 0 5-5l-2 2-3-3z",
  gate: "M6 4v16 M18 4v16 M6 9h12 M6 15h12",
  call: "M5 5h14v10H9l-4 4z M9 10h6",
  live: "M3 12h4l2-5 4 10 2-5h6",
};

/** A compact row of the parts of a step, with icons. Replaces long "this step in parts" lists. */
export function StepPath({ items }: { items: [PathIcon, string][] }) {
  return (
    <ol className="ja-path">
      {items.map(([ic, l], i) => (
        <li key={l} style={{ animationDelay: `${i * .12}s` }}>
          <span className="ic"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d={ICON[ic]} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg></span>
          <b>{l}</b>
        </li>
      ))}
    </ol>
  );
}

/** The whole LLM-judge eval flow: build and trust the judge once, then use it on every release. */
export function EvalFlowArt() {
  const p = "ef";
  return (
    <svg viewBox="0 0 360 330" className="ja ja-big" role="img" aria-label="Part one, build the judge: collect real searches, experts label them into a golden set, the judge LLM scores them, and if it doesn't agree with experts you improve the prompt and try again. Part two, once it agrees: Ask Ecomz answers new searches on every release, the judge labels each answer, and you get a report in minutes.">
      <Defs p={p} />
      <rect x="4" y="4" width="352" height="152" rx="14" fill={PANEL} stroke={PANEL_L} strokeWidth="1.5" />
      <text x="16" y="24" className="ja-pt">Build the judge, once</text>
      <rect x="4" y="174" width="352" height="152" rx="14" fill="#E6E0F4" stroke="#B9ADDA" strokeWidth="1.5" />
      <text x="16" y="194" className="ja-pt">Use it on every release</text>
      <Dot path="M68 48 V128 H286 V60 H178 V128 H338 H348 V284 H292" dur={7} begin={1.5} />
      <Dot path="M62 227 H268 V284 H95" dur={4.5} begin={3.5} />
      <Box x={16} y={34} w={104} h={28} t="Real searches" d={0.1} />
      <Arrow p={p} d="M68 62 V72" />
      <Box x={16} y={74} w={104} h={28} t="Experts label" fill={PINK} d={0.4} />
      <Arrow p={p} d="M68 102 V112" />
      <Box x={16} y={114} w={104} h={28} t="Golden set" fill={GOLD} d={0.7} />
      <Arrow p={p} d="M120 128 H152" />
      <Node cx={178} cy={128} r={22} t={["Judge", "LLM"]} d={1} />
      <Arrow p={p} d="M200 128 H230" />
      <g className="ja-once" style={{ animationDelay: "1.3s" }}>
        <path d="M286 104 L338 128 L286 152 L234 128 Z" fill="#fff" stroke={NAVY} strokeWidth="1.6" strokeLinejoin="round" />
        <text x="286" y="126" textAnchor="middle" className="ja-bs b">Agrees with</text>
        <text x="286" y="138" textAnchor="middle" className="ja-bs b">experts?</text>
      </g>
      <Arrow p={p} c="r" d="M286 104 V60 H178 V104" cls="ja-pulse" />
      <text x="232" y="54" textAnchor="middle" className="ja-bs b bad">NO · improve the prompt</text>
      <Arrow p={p} c="g" d="M338 128 H348 V284 H292" />
      <g className="ja-once" style={{ animationDelay: "1.7s" }}><rect x="326" y="156" width="30" height="15" rx="7.5" fill={OK} /><text x="341" y="167" textAnchor="middle" className="ja-nt">YES</text></g>
      <Box x={16} y={212} w={92} h={30} t="New searches" d={2} />
      <Arrow p={p} d="M108 227 H144" />
      <Node cx={167} cy={227} r={21} t={["Ask", "Ecomz"]} fill={PEACH} d={2.3} />
      <Arrow p={p} d="M188 227 H216" />
      <Box x={218} y={212} w={100} h={30} t="Its answers" d={2.6} />
      <Arrow p={p} d="M268 242 V262" />
      <Node cx={268} cy={284} r={22} t={["Judge", "LLM"]} d={2.9} />
      <Arrow p={p} d="M246 284 H176" />
      <g className="ja-once" style={{ animationDelay: "3.2s" }}>
        <rect x="16" y="266" width="158" height="38" rx="9" fill={MINT} stroke={NAVY} strokeWidth="1.6" />
        {[0, 1, 2].map((i) => <rect key={i} x={24 + i * 7} y={296 - [10, 16, 7][i]} width="5" height={[10, 16, 7][i]} rx="1" fill={OK} />)}
        <text x="113" y="282" textAnchor="middle" className="ja-bt">Report</text>
        <text x="113" y="296" textAnchor="middle" className="ja-bs">each release, in minutes</text>
      </g>
      <Num x={16} y={34} n={1} d={0.1} /><Num x={16} y={74} n={2} d={0.4} /><Num x={160} y={108} n={3} d={1} /><Num x={258} y={112} n={4} d={1.3} />
      <Num x={150} y={208} n={5} c="#6F5BB5" d={2.3} /><Num x={250} y={264} n={6} c="#6F5BB5" d={2.9} /><Num x={16} y={266} n={7} c="#6F5BB5" d={3.2} />
    </svg>
  );
}

/** Split the golden set three ways: practice to tune on, check to score often, final sealed for one score. */
export function SplitArt({ n }: { n: [number, number, number] }) {
  const p = "sp", paths = ["M100 80 C124 80 124 30 148 30", "M100 80 H148", "M100 80 C124 80 124 130 148 130"];
  return (
    <svg viewBox="0 0 360 160" className="ja ja-big" role="img" aria-label={`The golden set of ${n[0] + n[1] + n[2]} verdicts splits into practice (${n[0]}, verdicts shown, tune on it), check (${n[1]}, verdicts hidden, score often) and final (${n[2]}, sealed, score once).`}>
      <Defs p={p} />
      <rect x="4" y="4" width="352" height="152" rx="14" fill={PANEL} stroke={PANEL_L} strokeWidth="1.5" />
      {paths.map((d, i) => <Dot key={d} path={d} dur={2.4} begin={i * 0.8} square />)}
      <Box x={10} y={52} w={90} h={56} t="Golden set" s={`${n[0] + n[1] + n[2]} verdicts`} fill={GOLD} />
      {paths.map((d) => <Arrow key={d} p={p} d={d} />)}
      <Box x={150} y={12} w={198} h={38} t={`Practice · ${n[0]}`} s="verdicts shown: tune on it" d={0.4} />
      <Box x={150} y={61} w={198} h={38} t={`Check · ${n[1]}`} s="verdicts hidden: score often" fill={PURPLE} d={0.8} />
      <Box x={150} y={110} w={198} h={38} t={`Final · ${n[2]}`} s="sealed: score it once" fill={MINT} d={1.2} />
      <g className="ja-once" style={{ animationDelay: "1.2s" }}><Padlock x={330} y={124} /></g>
    </svg>
  );
}

/** Score the judge: the same searches go to the experts and the judge; compare the two. */
export function ScoreArt() {
  const p = "sc", rows: [boolean, boolean][] = [[true, true], [false, false], [false, true]];
  return (
    <svg viewBox="0 0 360 184" className="ja ja-big" role="img" aria-label="The same searches go to the experts and to the judge. Their verdicts are compared: two agree, one is a mistake the judge let through. The score counts mistakes caught and good answers passed.">
      <Defs p={p} />
      <rect x="4" y="4" width="352" height="176" rx="14" fill={PANEL} stroke={PANEL_L} strokeWidth="1.5" />
      <Box x={120} y={12} w={120} h={28} t="Same searches" fill={PURPLE} />
      <Arrow p={p} d="M160 40 V50 H70 V62" /><Arrow p={p} d="M200 40 V50 H290 V60" />
      <Box x={16} y={64} w={108} h={36} t="Experts' labels" s="the answer key" fill={GOLD} d={0.3} />
      <Node cx={290} cy={82} r={21} t={["Judge", "LLM"]} d={0.5} />
      <text x="156" y="62" textAnchor="middle" className="ja-bs">experts</text><text x="206" y="62" textAnchor="middle" className="ja-bs">judge</text>
      {rows.map(([e, j], i) => <g key={i}>
        <Mark x={156} y={74 + i * 18} ok={e} r={7} cls="ja-pop" d={1 + i * .5} />
        <Mark x={206} y={74 + i * 18} ok={j} r={7} cls="ja-pop" d={1.2 + i * .5} />
        <text x="181" y={79 + i * 18} textAnchor="middle" className={`ja-eq ja-pop ${e === j ? "" : "no"}`} style={{ animationDelay: `${1.4 + i * .5}s`, fontSize: 13 }}>{e === j ? "=" : "≠"}</text>
      </g>)}
      <Arrow p={p} d="M70 100 V128 H140 V140" /><Arrow p={p} d="M290 103 V128 H220 V140" />
      <Box x={80} y={142} w={200} h={32} t="Score" s="mistakes caught, good ones passed" fill={MINT} d={0.8} />
    </svg>
  );
}

/** Fix the errors: find misses on practice, look for a pattern, fix one thing, score on check; repeat until it passes. */
export function FixLoopArt() {
  const p = "fx";
  return (
    <svg viewBox="0 0 360 212" className="ja ja-big" role="img" aria-label="A loop: find the misses on the practice set, look for a pattern, fix one thing in the prompt, then score on the check set. Below the bar, repeat. Above it, move on to the final set, once.">
      <Defs p={p} />
      <rect x="4" y="4" width="352" height="204" rx="14" fill={PANEL} stroke={PANEL_L} strokeWidth="1.5" />
      <Dot path="M84 34 H274 V120 H84 V34" dur={6} />
      <Box x={14} y={14} w={140} h={40} t="Find the misses" s="on the practice set" fill={PINK} />
      <Arrow p={p} d="M154 34 H200" />
      <Box x={202} y={14} w={144} h={40} t="Look for a pattern" s="in what went wrong" d={0.3} />
      <Arrow p={p} d="M274 54 V98" />
      <Box x={202} y={100} w={144} h={40} t="Fix one thing" s="in the judge prompt" fill={PURPLE} d={0.6} />
      <Arrow p={p} d="M202 120 H156" />
      <Box x={14} y={100} w={140} h={40} t="Score on check" s="above the bar?" d={0.9} />
      <Arrow p={p} c="r" d="M84 100 V56" cls="ja-pulse" />
      <text x="96" y="82" className="ja-bs b bad">NO</text>
      <text x="200" y="82" textAnchor="middle" className="ja-bt" fill={BLUE}>Repeat until it passes</text>
      <Arrow p={p} c="g" d="M84 140 V166" />
      <text x="96" y="158" className="ja-bs b" fill={OK}>YES</text>
      <g className="ja-once" style={{ animationDelay: "1.2s" }}><rect x="14" y="168" width="176" height="30" rx="10" fill={OK} /><text x="102" y="187" textAnchor="middle" className="ja-wt">Then the final set, once</text></g>
    </svg>
  );
}

/** Test it at the end: the sealed final set goes through the judge once; never tune on that score. */
export function FinalTestArt() {
  const p = "ft";
  return (
    <svg viewBox="0 0 360 164" className="ja ja-big" role="img" aria-label="The final set, never seen so far, goes through your judge once and gives the final score. Don't go back and tune the prompt to raise that score.">
      <Defs p={p} />
      <rect x="4" y="4" width="352" height="156" rx="14" fill={PANEL} stroke={PANEL_L} strokeWidth="1.5" />
      <Padlock x={64} y={22} open />
      <Box x={12} y={40} w={104} h={44} t="Final set" s="never seen so far" fill="#F1E6CF" />
      <Arrow p={p} d="M116 62 H152" />
      <Node cx={178} cy={62} r={24} t={["Your", "judge"]} d={0.3} />
      <Arrow p={p} d="M202 62 H238" />
      <Box x={240} y={40} w={108} h={44} t="Final score" s="the real number" fill={MINT} d={0.6} />
      <Arrow p={p} c="r" d="M294 84 V116 H178 V90" cls="ja-pulse" />
      <g className="ja-once" style={{ animationDelay: "1s" }}>
        <circle cx="236" cy="116" r="10" fill={CREAM} stroke={BAD} strokeWidth="2" />
        <path d="M232 112 l8 8 M240 112 l-8 8" stroke={BAD} strokeWidth="2.2" strokeLinecap="round" />
      </g>
      <text x="180" y="146" textAnchor="middle" className="ja-bt" fill={BAD}>Don&apos;t tune the prompt to raise this score</text>
    </svg>
  );
}

/** Repeat with a cheaper LLM: the strong judge while building, a cheaper one that matches it on live traffic. */
export function CheapJudgeArt() {
  const p = "cj";
  return (
    <svg viewBox="0 0 360 186" className="ja ja-big" role="img" aria-label="Use a strong judge while you build, when quality matters most. Then tune a cheaper judge to match it and use that one on live traffic every day, with an alert if a metric slips.">
      <Defs p={p} />
      <rect x="4" y="4" width="352" height="178" rx="14" fill={PANEL} stroke={PANEL_L} strokeWidth="1.5" />
      <Dot path="M56 42 V132 H150" dur={3.5} begin={1} />
      <Node cx={56} cy={42} r={29} t={["Strong", "judge"]} />
      <Arrow p={p} d="M85 42 H150" />
      <Box x={152} y={20} w={196} h={44} t="While you build" s="when quality matters most" d={0.3} />
      <Arrow p={p} c="g" d="M56 71 V102" />
      <text x="68" y="91" className="ja-bs b" fill={OK}>tune it to match</text>
      <Node cx={56} cy={132} r={29} t={["Cheaper", "judge"]} fill={PEACH} d={0.6} />
      <Arrow p={p} d="M85 132 H150" />
      <Box x={152} y={108} w={196} h={44} t="On live traffic" s="every day, at scale" d={0.9} />
      <Arrow p={p} c="r" d="M250 152 V160" />
      <g><rect x="184" y="160" width="132" height="18" rx="9" fill={BAD} /><text x="250" y="172.5" textAnchor="middle" className="ja-nt">Alert if a metric slips</text></g>
    </svg>
  );
}

/** Step 2: a pile of bad answers sorts itself into groups by cause; each group gets a tag, the tags sit in families. */
export function SortArt({ groups }: { groups: { tag: string; c: string }[] }) {
  const start: [number, number][] = [[18, 38], [150, 50], [272, 34], [70, 76], [204, 84], [286, 72]];
  const grp = [0, 1, 2, 0, 2, 1], slot = [0, 0, 0, 1, 1, 1];
  const bx = [14, 130, 246];
  return (
    <svg viewBox="0 0 360 214" className="ja ja-big" role="img" aria-label={`Six bad answers start as a messy pile. They sort into three groups by what the model did: ${groups.map((g) => g.tag).join(", ")}. The first two belong to the family Got a detail wrong, the third to Understood the wrong thing.`}>
      <rect x="4" y="4" width="352" height="206" rx="14" fill={PANEL} stroke={PANEL_L} strokeWidth="1.5" />
      <text x="16" y="24" className="ja-pt">A pile of bad answers</text>
      {bx.map((x) => <rect key={x} x={x} y="112" width="100" height="52" rx="10" fill="#fff" fillOpacity=".55" stroke={NAVY} strokeOpacity=".35" strokeWidth="1.4" strokeDasharray="5 4" />)}
      {start.map(([x, y], k) => {
        const ex = bx[grp[k]] + 15, ey = 118 + slot[k] * 22;
        return (
          <g key={k} className="sa-card" style={{ "--sx": `${x}px`, "--sy": `${y}px`, "--ex": `${ex}px`, "--ey": `${ey}px`, animationDelay: `${k * 0.08}s` } as React.CSSProperties}>
            <rect width="70" height="18" rx="6" className="sa-fill" stroke={NAVY} strokeWidth="1.2" style={{ "--c": groups[grp[k]].c, animationDelay: `${k * 0.08}s` } as React.CSSProperties} />
            <rect x="8" y="7" width={30 + (k % 3) * 8} height="4" rx="2" fill="#fff" opacity=".85" />
          </g>
        );
      })}
      {groups.map((g, k) => <text key={g.tag} x={bx[k] + 50} y="180" textAnchor="middle" className="ja-bt sa-lab" fill={g.c}>{g.tag}</text>)}
      <g className="sa-fam">
        <path d="M18 188 V194 H226 V188" fill="none" stroke={NAVY} strokeWidth="1.3" />
        <text x="122" y="206" textAnchor="middle" className="ja-bs b">Got a detail wrong</text>
        <path d="M250 188 V194 H342 V188" fill="none" stroke={NAVY} strokeWidth="1.3" />
        <text x="296" y="206" textAnchor="middle" className="ja-bs b">Understood the wrong thing</text>
      </g>
    </svg>
  );
}

/** Step 2: tag one bad answer in three moves: read it, finish “The model…”, pick the family, then the tag. */
export function TagMovesArt() {
  const p = "tm";
  const row = (n: number, y: number, l: string) => (
    <g className="ja-once" style={{ animationDelay: `${0.2 + (n - 1) * 0.8}s` }}>
      <circle cx="24" cy={y} r="11" fill={NAVY} /><text x="24" y={y + 4} textAnchor="middle" className="ja-wt">{n}</text>
      <text x="42" y={y + 4} className="ja-bs b">{l}</text>
    </g>
  );
  return (
    <svg viewBox="0 0 360 214" className="ja ja-big" role="img" aria-label="Move one, read it: running shoes under $80 came back with a limit of $800. Move two, finish the sentence: the model misread a number. Move three: the family is Got a detail wrong, the tag is Number misread. It is not Limit lost, because the limit is still there with the wrong number.">
      <Defs p={p} />
      <rect x="4" y="4" width="352" height="206" rx="14" fill={PANEL} stroke={PANEL_L} strokeWidth="1.5" />
      <Dot path="M228 60 V136" dur={3} begin={2.6} />
      {row(1, 37, "Read it")}
      <g className="ja-once" style={{ animationDelay: ".3s" }}>
        <rect x="110" y="14" width="238" height="46" rx="10" fill={CREAM} stroke={NAVY} strokeWidth="1.6" />
        <text x="229" y="33" textAnchor="middle" className="ja-bt">“running shoes under $80”</text>
        <text x="229" y="50" textAnchor="middle" className="ja-bs bad ja-pulse">→ searched under $800</text>
      </g>
      <Arrow p={p} d="M229 60 V78" />
      {row(2, 99, "The model…")}
      <g className="ja-once" style={{ animationDelay: "1.1s" }}>
        <rect x="110" y="80" width="238" height="36" rx="18" fill={PURPLE} stroke={NAVY} strokeWidth="1.6" />
        <text x="229" y="102" textAnchor="middle" className="ja-bt">The model misread a number.</text>
      </g>
      <Arrow p={p} d="M229 116 V134" />
      {row(3, 155, "Family → tag")}
      <g className="ja-once" style={{ animationDelay: "1.9s" }}>
        <rect x="110" y="138" width="124" height="34" rx="10" fill="#F4CDB6" stroke={NAVY} strokeWidth="1.6" />
        <text x="172" y="159" textAnchor="middle" className="ja-bt">Got a detail wrong</text>
      </g>
      <Arrow p={p} d="M234 155 H246" />
      <g className="ja-once" style={{ animationDelay: "2.4s" }}>
        <rect x="248" y="138" width="100" height="34" rx="10" fill={GOLD} stroke={NAVY} strokeWidth="1.6" />
        <text x="298" y="159" textAnchor="middle" className="ja-bt">Number misread</text>
      </g>
      <text x="229" y="196" textAnchor="middle" className="ja-bs bad ja-once" style={{ animationDelay: "3s" }}>Not Limit lost: the limit is still there, just wrong.</text>
    </svg>
  );
}
