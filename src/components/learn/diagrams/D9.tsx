import Diagram from "../Diagram";

const d = (s: number) => ({ "--d": `${s}s` }) as React.CSSProperties;

const LOOP = [
  { t: "Build", c: "var(--c1)" },
  { t: "Evaluate", c: "var(--c4)" },
  { t: "Deploy", c: "var(--c6)" },
  { t: "Monitor", c: "var(--c5)" },
  { t: "Analyze", c: "var(--c7)" },
  { t: "Improve", c: "var(--c3)" },
  { t: "Re-evaluate", c: "var(--c2)" },
];

const GATES = [
  { t: "Task success rate", v: 90 },
  { t: "Retrieval Precision@5", v: 85 },
  { t: "Constraint satisfaction", v: 95 },
  { t: "Safety test pass rate", v: 100, hard: true },
  { t: "Schema validation", v: 99 },
];

const RELEASES = [
  { t: "Shadow", a: "Runs alongside production;", b: "users see nothing", c: "var(--c3)", bg: "var(--c3b)" },
  { t: "Canary", a: "A small share of traffic", b: "first, then widen", c: "var(--c5)", bg: "var(--c5b)" },
  { t: "A/B test", a: "User groups get different", b: "versions; compare them", c: "var(--c4)", bg: "var(--c4b)" },
  { t: "Blue-green", a: "Switch traffic to the", b: "validated twin; fast rollback", c: "var(--c6)", bg: "var(--c6b)" },
];

export default function D9() {
  const cx = 235, cy = 262, r = 168;
  return (
    <Diagram viewBox="0 0 960 500" title="Evaluation keeps running after launch: every change goes around the loop" caption="Module 9 at a glance · the improvement flywheel, quality gates and staged releases">
      <text x="20" y="28" fontSize="13" fontWeight="700" letterSpacing=".06em" className="dg-rise">THE IMPROVEMENT FLYWHEEL</text>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="#C9C5B8" strokeWidth="2" strokeDasharray="3 9" className="dg-spin" />
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="var(--c1)" strokeWidth="3" pathLength={1} className="dg-draw" style={d(0.2)} />
      <circle r="7" fill="var(--c1)">
        <animateMotion dur="9s" repeatCount="indefinite" path={`M${cx} ${cy - r} A${r} ${r} 0 1 1 ${cx - 0.01} ${cy - r}`} />
      </circle>
      <g className="dg-pop" style={d(0.4)}>
        <circle cx={cx} cy={cy} r="74" fill="var(--c8)" />
        <text x={cx} y={cy - 8} fontSize="14" fontWeight="700" textAnchor="middle" style={{ fill: "#fff" }}>Every change</text>
        <text x={cx} y={cy + 12} fontSize="14" fontWeight="700" textAnchor="middle" style={{ fill: "#fff" }}>goes around</text>
        <text x={cx} y={cy + 32} fontSize="13" textAnchor="middle" style={{ fill: "#C9C5B8" }}>launch isn&apos;t the end</text>
      </g>
      {LOOP.map((s, i) => {
        const a = -Math.PI / 2 + (i * 2 * Math.PI) / LOOP.length;
        const x = cx + r * Math.cos(a), y = cy + r * Math.sin(a);
        return (
          <g key={s.t} className="dg-pop" style={d(0.5 + i * 0.14)}>
            <rect x={x - 52} y={y - 16} width="104" height="32" rx="16" fill="#fff" stroke={s.c} strokeWidth="2" />
            <text x={x} y={y + 5} fontSize="13" fontWeight="700" textAnchor="middle" style={{ fill: s.c }}>{i + 1}. {s.t}</text>
          </g>
        );
      })}

      {/* gates */}
      <text x="500" y="28" fontSize="13" fontWeight="700" letterSpacing=".06em" className="dg-rise" style={d(0.3)}>CI QUALITY GATES · ILLUSTRATIVE MINIMUMS</text>
      {GATES.map((g, i) => {
        const y = 50 + i * 38;
        const w = 220 * (g.v / 100);
        return (
          <g key={g.t}>
            <text x="500" y={y + 15} fontSize="13" fontWeight={g.hard ? 700 : 500} className="dg-rise" style={{ ...d(0.6 + i * 0.12), fill: g.hard ? "var(--c2)" : "#2B2F36" }}>{g.t}</text>
            <rect x="672" y={y + 3} width="220" height="16" rx="3" fill="#EFEDE6" />
            <rect x="672" y={y + 3} width={w} height="16" rx="3" fill={g.hard ? "var(--c2)" : "var(--c6)"} className="dg-grow" style={d(0.7 + i * 0.12)} />
            {g.hard && <rect x="668" y={y - 1} width="228" height="24" rx="5" fill="none" stroke="var(--c2)" strokeWidth="1.5" className="dg-blink" style={d(1.2)} />}
            <text x="900" y={y + 16} fontSize="13" fontWeight="700" className="dg-rise" style={{ ...d(1 + i * 0.12), fill: g.hard ? "var(--c2)" : "var(--c6)" }}>{g.hard ? "100%" : `≥${g.v}%`}</text>
          </g>
        );
      })}
      <text x="500" y="256" fontSize="13" className="dg-rise" style={{ ...d(1.6), fill: "#5B606A" }}>A change that misses any gate doesn&apos;t ship. Safety allows no misses.</text>

      {/* releases */}
      <text x="500" y="296" fontSize="13" fontWeight="700" letterSpacing=".06em" className="dg-rise" style={d(1.7)}>STAGED RELEASES</text>
      {RELEASES.map((s, i) => {
        const x = 500 + (i % 2) * 224;
        const y = 310 + Math.floor(i / 2) * 88;
        return (
          <g key={s.t} className="dg-rise" style={d(1.8 + i * 0.14)}>
            <rect x={x} y={y} width="216" height="78" rx="6" fill={s.bg} stroke={s.c} strokeWidth="1.5" />
            <text x={x + 14} y={y + 24} fontSize="15" fontWeight="700" style={{ fill: s.c }}>{s.t}</text>
            <text x={x + 14} y={y + 46} fontSize="13" style={{ fill: "#2B2F36" }}>{s.a}</text>
            <text x={x + 14} y={y + 64} fontSize="13" style={{ fill: "#2B2F36" }}>{s.b}</text>
          </g>
        );
      })}
    </Diagram>
  );
}
