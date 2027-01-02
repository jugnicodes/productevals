import Diagram from "../Diagram";

const d = (s: number, extra?: React.CSSProperties) => ({ "--d": `${s}s`, ...extra }) as React.CSSProperties;
const f = (c: string) => ({ fill: c });

// deterministic pseudo-scatter around three centres plus a few noise points
function pts(cx: number, cy: number, n: number, seed: number) {
  const out: [number, number][] = [];
  let s = seed;
  for (let i = 0; i < n; i++) {
    s = (s * 9301 + 49297) % 233280; const a = (s / 233280) * Math.PI * 2;
    s = (s * 9301 + 49297) % 233280; const r = 6 + (s / 233280) * 30;
    out.push([cx + Math.cos(a) * r * 1.3, cy + Math.sin(a) * r * 0.8]);
  }
  return out;
}

export default function D11() {
  const bars = [
    { t: "Incorrect product retrieval", v: 35, c: "var(--c1)" },
    { t: "Budget constraint failure", v: 25, c: "var(--c2)" },
    { t: "Incorrect attribute extraction", v: 20, c: "var(--c5)" },
    { t: "Conversational memory failure", v: 12, c: "var(--c3)" },
    { t: "Other", v: 8, c: "var(--mut)" },
  ];
  const clusters = [
    { x: 600, y: 110, c: "var(--c1)", n: 14, s: 7, t: "misread attributes" },
    { x: 820, y: 96, c: "var(--c2)", n: 12, s: 19, t: "missing budget" },
    { x: 712, y: 214, c: "var(--c4)", n: 13, s: 31, t: "irrelevant retrieval" },
  ];
  const noise: [number, number][] = [[560, 236], [900, 210], [650, 54], [905, 44], [560, 64]];
  const chain = [
    { t: "Observation", s: "multilingual queries", s2: "retrieve worse", c: "var(--c8)" },
    { t: "Pattern", s: "same failure in", s2: "code-mixed queries", c: "var(--c1)" },
    { t: "Hypothesis", s: "embeddings miss", s2: "code-mixed meaning", c: "var(--c3)" },
    { t: "Validation", s: "compare retrieval", s2: "by language group", c: "var(--c5)" },
    { t: "Improvement", s: "fix multilingual", s2: "query processing", c: "var(--c6)" },
    { t: "Measurement", s: "re-run the same", s2: "language test set", c: "var(--c4)" },
  ];
  const algos = [
    { t: "K-Means", s: "you pick k", c: "var(--c1)" },
    { t: "Hierarchical", s: "tree of groups", c: "var(--c3)" },
    { t: "DBSCAN", s: "flags noise", c: "var(--c4)" },
    { t: "HDBSCAN", s: "mixed densities", c: "var(--c6)" },
  ];
  return (
    <Diagram viewBox="0 0 960 560" title="A pattern in traces is a hypothesis until a targeted test confirms it" caption="Module 11 at a glance · failure distribution, observation to action, clustering choices">
      {/* failure distribution */}
      <text x={20} y={26} fontSize={15} fontWeight={700}>Where 10,000 interactions fail</text>
      {bars.map((b, i) => (
        <g key={b.t}>
          <text x={20} y={60 + i * 44} fontSize={13}>{b.t}</text>
          <rect x={20} y={68 + i * 44} width={400} height={14} rx={7} fill="var(--c8b)" />
          <rect x={20} y={68 + i * 44} width={(b.v / 35) * 360} height={14} rx={7} fill={b.c} className="dg-grow" style={d(0.2 + i * 0.15)} />
          <text x={(b.v / 35) * 360 + 28} y={80 + i * 44} fontSize={13} fontWeight={700} className="dg-pop" style={d(0.8 + i * 0.15, f(b.c))}>{b.v}%</text>
        </g>
      ))}
      <text x={20} y={290} fontSize={13} style={f("var(--mut)")}>Retrieval + budget = 60% of failures (illustrative)</text>

      {/* scatter of embedded traces */}
      <text x={520} y={26} fontSize={15} fontWeight={700}>Embedded failed traces, clustered</text>
      <rect x={520} y={36} width={420} height={248} rx={8} fill="#fff" stroke="var(--line)" />
      {clusters.map((c, ci) => (
        <g key={c.t}>
          <ellipse cx={c.x} cy={c.y} rx={60} ry={38} fill="none" stroke={c.c} strokeWidth={1.5} strokeDasharray="5 5" className="dg-pop" style={d(1.2 + ci * 0.2)} />
          {pts(c.x, c.y, c.n, c.s).map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={4} fill={c.c} className="dg-pop" style={d(0.2 + i * 0.04 + ci * 0.1)} />
          ))}
          <text x={c.x - 56} y={c.y + 56} fontSize={13} fontWeight={600} className="dg-rise" style={d(1.5 + ci * 0.2, f(c.c))}>{c.t}?</text>
        </g>
      ))}
      {noise.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={4} fill="none" stroke="var(--mut)" className="dg-pop" style={d(0.9 + i * 0.05)} />)}
      <g className="dg-pop" style={d(2)}>
        <rect x={806} y={244} width={126} height={28} rx={14} fill="var(--c3)" />
        <text x={820} y={263} fontSize={13} fontWeight={700} style={f("#fff")}>= hypotheses</text>
      </g>

      {/* observation to action */}
      <text x={20} y={334} fontSize={15} fontWeight={700}>From observation to action</text>
      {chain.map((c, i) => {
        const x = 20 + i * 156;
        return (
          <g key={c.t}>
            <g className="dg-rise" style={d(0.6 + i * 0.2)}>
              <rect x={x} y={348} width={140} height={92} rx={8} fill="#fff" stroke={c.c} strokeWidth={1.5} />
              <rect x={x} y={348} width={140} height={6} rx={3} fill={c.c} />
              <text x={x + 12} y={376} fontSize={14} fontWeight={700} style={f(c.c)}>{c.t}</text>
              <text x={x + 12} y={400} fontSize={13}>{c.s}</text>
              <text x={x + 12} y={420} fontSize={13}>{c.s2}</text>
            </g>
            {i < 5 && <path d={`M ${x + 142} 394 L ${x + 154} 394`} stroke="var(--c8)" strokeWidth={2} className="dg-flow" />}
          </g>
        );
      })}
      <g className="dg-pop" style={d(1.8)}>
        <rect x={392} y={448} width={176} height={26} rx={13} fill="var(--c5)" className="dg-pulse" />
        <text x={404} y={466} fontSize={13} fontWeight={700} style={f("#fff")}>targeted test gate</text>
      </g>

      {/* clustering choices */}
      <text x={20} y={506} fontSize={15} fontWeight={700}>Pick the algorithm</text>
      {algos.map((a, i) => (
        <g key={a.t} className="dg-rise" style={d(1.4 + i * 0.12)}>
          <rect x={180 + i * 192} y={486} width={180} height={54} rx={8} fill="#fff" stroke={a.c} strokeWidth={1.5} />
          <text x={194 + i * 192} y={508} fontSize={14} fontWeight={700} style={f(a.c)}>{a.t}</text>
          <text x={194 + i * 192} y={528} fontSize={13} style={f("var(--mut)")}>{a.s}</text>
        </g>
      ))}
    </Diagram>
  );
}
