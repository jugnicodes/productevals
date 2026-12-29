import Diagram from "../Diagram";

const d = (s: number) => ({ "--d": `${s}s` }) as React.CSSProperties;
const fill = (c: string) => ({ fill: c });

const PARTS = [
  { name: "Single call", f1: "Ignores instructions", f2: "Wrong format", c: "var(--c1)" },
  { name: "Conversation", f1: "Forgets the budget", f2: "Loses context", c: "var(--c3)" },
  { name: "Retrieval", f1: "Wrong clause fetched", f2: "Ungrounded answer", c: "var(--c4)" },
  { name: "Tools", f1: "Wrong arguments", f2: "Misreads the result", c: "var(--c5)" },
  { name: "Agent loop", f1: "Bad step order", f2: "Never recovers", c: "var(--c2)" },
];

export default function D2() {
  const base = 250;
  return (
    <Diagram viewBox="0 0 960 500" title="Each part you add brings new failures, so evaluate the whole workflow" caption="Module 2 at a glance · five building blocks and two ways to judge an output">
      <text x={30} y={34} fontSize={18} fontWeight={700} className="dg-rise">Five building blocks</text>
      <text x={30} y={56} fontSize={13} className="dg-rise" style={{ ...d(0.1), fill: "var(--mut)" }}>Each one stacks on the last, and each brings its own failures</text>
      {PARTS.map((p, i) => {
        const x = 30 + i * 182;
        const h = 60 + i * 20;
        return (
          <g key={p.name}>
            <rect x={x} y={base - h} width={168} height={h} rx={8} style={{ ...fill(p.c), ...d(0.2 + i * 0.25) }} className="dg-growy" />
            <text x={x + 84} y={base - h + 24} fontSize={14} fontWeight={700} textAnchor="middle" className="dg-rise" style={{ ...d(0.3 + i * 0.25), fill: "#fff" }}>{p.name}</text>
            <g className="dg-rise" style={d(0.5 + i * 0.25)}>
              <text x={x + 8} y={272} fontSize={13} style={fill("var(--c2)")}>× {p.f1}</text>
              <text x={x + 8} y={292} fontSize={13} style={fill("var(--c2)")}>× {p.f2}</text>
            </g>
          </g>
        );
      })}
      <line x1={30} y1={base} x2={926} y2={base} stroke="var(--c8)" strokeWidth={1.5} />
      <line x1={30} y1={314} x2={914} y2={314} stroke="var(--c8)" strokeWidth={2} className="dg-flow" />
      <path d="M914 308 L926 314 L914 320 Z" style={fill("var(--c8)")} />
      <text x={480} y={338} fontSize={13} fontWeight={600} textAnchor="middle" className="dg-rise" style={d(1.8)}>More parts, more ways to fail → evaluate each part and the whole workflow</text>

      <g className="dg-rise" style={d(2)}>
        <rect x={30} y={360} width={440} height={128} rx={10} fill="#fff" stroke="var(--c1)" strokeWidth={2} />
        <text x={50} y={386} fontSize={16} fontWeight={700} style={fill("var(--c1)")}>Absolute</text>
        <text x={50} y={408} fontSize={13}>One output vs criteria → a score or pass/fail</text>
        <rect x={50} y={428} width={230} height={14} rx={7} style={fill("var(--c1b)")} />
        <rect x={50} y={428} width={166} height={14} rx={7} style={fill("var(--c1)")} className="dg-grow" />
        <line x1={234} y1={422} x2={234} y2={448} stroke="var(--c2)" strokeWidth={2} />
        <text x={296} y={440} fontSize={13} fontWeight={600}>72% &lt; 80% bar → fail</text>
        <text x={50} y={474} fontSize={13} style={fill("var(--mut)")}>Use it for baselines and the launch bar</text>
      </g>
      <g className="dg-rise" style={d(2.3)}>
        <rect x={490} y={360} width={436} height={128} rx={10} fill="#fff" stroke="var(--c6)" strokeWidth={2} />
        <text x={510} y={386} fontSize={16} fontWeight={700} style={fill("var(--c6)")}>Comparative</text>
        <text x={510} y={408} fontSize={13}>Two outputs side by side → a preference</text>
        <rect x={510} y={422} width={196} height={30} rx={8} style={fill("var(--c6b)")} stroke="var(--c6)" strokeWidth={1.5} className="dg-pulse" />
        <text x={608} y={442} fontSize={13} fontWeight={600} textAnchor="middle">A ✓ 3 picks, in budget</text>
        <rect x={716} y={422} width={196} height={30} rx={8} style={fill("var(--c8b)")} />
        <text x={814} y={442} fontSize={13} textAnchor="middle" style={fill("var(--mut)")}>B · 5 picks, over budget</text>
        <text x={510} y={474} fontSize={13} style={fill("var(--c2)")}>Can't say whether either clears the bar</text>
      </g>
    </Diagram>
  );
}
