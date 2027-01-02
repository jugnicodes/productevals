import Diagram from "../Diagram";

const d = (s: number) => ({ "--d": `${s}s` }) as React.CSSProperties;
const fill = (c: string) => ({ fill: c });

const GULFS = [
  { name: "Gulf of comprehension", l: "You", r: "Real data", ex: "Test queries ≠ what users type", fix: "Fix: read real traces & grow data", c: "var(--c1)", b: "var(--c1b)" },
  { name: "Gulf of specification", l: "You", r: "The agent", ex: "“Budget-friendly” = ₹20k or ₹50k?", fix: "Fix: explicit criteria & rubrics", c: "var(--c5)", b: "var(--c5b)" },
  { name: "Gulf of generalization", l: "Known data", r: "New inputs", ex: "Fails on unseen, harder queries", fix: "Fix: edge-case & adversarial tests", c: "var(--c3)", b: "var(--c3b)" },
];

const NODES = [
  { name: "Analyze", q: "What's going wrong, and why?", x: 770, y: 125, qy: 72, c: "var(--c2)" },
  { name: "Measure", q: "How well is it doing?", x: 870, y: 298, qy: 362, c: "var(--c1)" },
  { name: "Improve", q: "What change does better?", x: 670, y: 298, qy: 362, c: "var(--c6)" },
];

export default function D1() {
  return (
    <Diagram viewBox="0 0 960 440" title="Three gulfs explain failures, and one loop closes them" caption="Module 1 at a glance · the three gulfs and the Analyze, Measure, Improve loop">
      <text x={30} y={36} fontSize={18} fontWeight={700} className="dg-rise">Three gulfs</text>
      {GULFS.map((g, i) => {
        const y = 56 + i * 100;
        return (
          <g key={g.name} className="dg-rise" style={d(0.2 + i * 0.3)}>
            <rect x={150} y={y} width={260} height={80} rx={8} style={fill(g.b)} />
            <line x1={150} y1={y + 78} x2={410} y2={y + 78} stroke={g.c} strokeWidth={2} className="dg-flow" />
            <rect x={30} y={y} width={120} height={80} rx={8} fill="#fff" stroke={g.c} strokeWidth={2} />
            <text x={90} y={y + 45} fontSize={14} fontWeight={600} textAnchor="middle">{g.l}</text>
            <rect x={410} y={y} width={140} height={80} rx={8} fill="#fff" stroke={g.c} strokeWidth={2} />
            <text x={480} y={y + 45} fontSize={14} fontWeight={600} textAnchor="middle">{g.r}</text>
            <text x={280} y={y + 22} fontSize={15} fontWeight={700} textAnchor="middle" style={fill(g.c)}>{g.name}</text>
            <text x={280} y={y + 44} fontSize={13} textAnchor="middle">{g.ex}</text>
            <text x={280} y={y + 64} fontSize={13} textAnchor="middle" style={fill("var(--mut)")}>{g.fix}</text>
          </g>
        );
      })}

      <text x={770} y={36} fontSize={18} fontWeight={700} textAnchor="middle" className="dg-rise" style={d(1)}>One loop closes them</text>
      <circle cx={770} cy={240} r={115} fill="none" stroke="#B9B5A8" strokeWidth={2} pathLength={1} className="dg-draw" style={d(1.1)} />
      <circle cx={770} cy={240} r={115} fill="none" stroke="var(--c8)" strokeWidth={2} className="dg-flow" opacity={0.35} />
      <g className="dg-spin">
        <circle cx={770} cy={240} r={115} fill="none" stroke="none" />
        <circle cx={885} cy={240} r={6} style={fill("var(--c8)")} />
      </g>
      {NODES.map((n, i) => (
        <g key={n.name}>
          <g className="dg-pop" style={d(1.3 + i * 0.3)}>
            <circle cx={n.x} cy={n.y} r={42} style={fill(n.c)} className={i === 0 ? "dg-pulse" : undefined} />
            <text x={n.x} y={n.y + 5} fontSize={14} fontWeight={700} textAnchor="middle" style={fill("#fff")}>{n.name}</text>
          </g>
          <text x={n.x} y={n.qy} fontSize={13} textAnchor="middle" className="dg-rise" style={{ ...d(1.4 + i * 0.3), fill: "var(--ink-3, #3B3F47)" }}>{n.q}</text>
        </g>
      ))}
      <text x={770} y={236} fontSize={13} fontWeight={600} textAnchor="middle" className="dg-rise" style={d(2.3)}>Re-evaluate</text>
      <text x={770} y={254} fontSize={13} textAnchor="middle" className="dg-rise" style={{ ...d(2.4), fill: "var(--mut)" }}>after every change</text>

      <text x={480} y={420} fontSize={13} textAnchor="middle" className="dg-rise" style={{ ...d(2.6), fill: "var(--mut)" }}>Three different problems: understand the data, define the behavior, make it hold beyond known examples.</text>
    </Diagram>
  );
}
