import Diagram from "../Diagram";

const d = (s: number) => ({ "--d": `${s}s` }) as React.CSSProperties;
const MONO = "JetBrains Mono, monospace";

const LADDER = [
  { n: "Rule-based", e: "price ≤ budget", c: "var(--c6)", b: "var(--c6b)" },
  { n: "Model-based", e: "intent classifier", c: "var(--c4)", b: "var(--c4b)" },
  { n: "LLM judge", e: "relevance, clarity", c: "var(--c3)", b: "var(--c3b)" },
  { n: "Human review", e: "high stakes, validates", c: "var(--c5)", b: "var(--c5b)" },
];

export default function D5() {
  const P = [30, 345, 660];
  return (
    <Diagram viewBox="0 0 960 470" title="Validate the judge before you trust its pass rate" caption="Module 5 at a glance · choose the evaluator, split the data, correct the pass rate">
      <text x="30" y="34" fontSize="20" fontWeight="700">Validate the judge before you trust its pass rate</text>
      {P.map((x, i) => (
        <g key={x} className="dg-rise" style={d(i * 0.15)}>
          <rect x={x} y="56" width="285" height="396" rx="8" fill="#fff" stroke="var(--line)" />
          <circle cx={x + 24} cy="82" r="13" fill={["var(--c6)", "var(--c1)", "var(--c3)"][i]} />
          <text x={x + 24} y="87" fontSize="14" fontWeight="700" textAnchor="middle" fill="#fff">{i + 1}</text>
          <text x={x + 46} y="87" fontSize="15" fontWeight="700">{["Choose the evaluator", "Split, then measure", "Correct the pass rate"][i]}</text>
        </g>
      ))}

      {/* 1: ladder */}
      {LADDER.map((l, i) => (
        <g key={l.n} className="dg-rise" style={d(0.4 + i * 0.15)}>
          <rect x="46" y={110 + i * 62} width="222" height="50" rx="6" fill={l.b} stroke={l.c} />
          <text x="60" y={131 + i * 62} fontSize="14" fontWeight="700" fill={l.c}>{l.n}</text>
          <text x="60" y={150 + i * 62} fontSize="13" fill="var(--mut)">{l.e}</text>
        </g>
      ))}
      <path className="dg-flow" d="M286 116 L286 340" stroke="var(--c8)" strokeWidth="2" fill="none" />
      <path d="M280 334 L286 344 L292 334" stroke="var(--c8)" strokeWidth="2" fill="none" />
      <g className="dg-pop" style={d(1.2)}>
        <rect x="46" y="372" width="252" height="62" rx="6" fill="var(--c6b)" />
        <text x="60" y="397" fontSize="14" fontWeight="700" fill="var(--c6)">Simplest evaluator first</text>
        <text x="60" y="418" fontSize="13" fill="var(--c8)">More cost and error as you go down</text>
      </g>

      {/* 2: splits + confusion matrix */}
      <text x="361" y="122" fontSize="13" fill="var(--mut)">Human-labeled data (illustrative split)</text>
      <rect className="dg-grow" style={d(0.6)} x="361" y="132" width="151" height="30" fill="var(--c1)" />
      <rect className="dg-grow" style={d(0.9)} x="512" y="132" width="50" height="30" fill="var(--c4)" />
      <rect className="dg-grow" style={d(1.2)} x="562" y="132" width="50" height="30" fill="var(--c2)" />
      <text x="436" y="152" fontSize="13" fontWeight="700" textAnchor="middle" fill="#fff">Dev 60%</text>
      <text x="537" y="152" fontSize="13" fontWeight="700" textAnchor="middle" fill="#fff">Val</text>
      <text x="587" y="152" fontSize="13" fontWeight="700" textAnchor="middle" fill="#fff">Test</text>
      <text x="361" y="182" fontSize="13" fill="var(--mut)">write · tune on Val · Test once</text>

      <text className="dg-pop" style={d(1.4)} x="361" y="214" fontSize="13" fontWeight="600">Judge vs human labels, validation set</text>
      {[
        { x: 405, y: 226, t: "TP 45", s: "judge passes", c: "var(--c6b)" },
        { x: 513, y: 226, t: "FN 5", s: "judge fails", c: "var(--c5b)" },
        { x: 405, y: 290, t: "FP 10", s: "judge passes", c: "var(--c2b)" },
        { x: 513, y: 290, t: "TN 40", s: "judge fails", c: "var(--c6b)" },
      ].map((c, i) => (
        <g key={c.t} className="dg-pop" style={d(1.5 + i * 0.12)}>
          <rect x={c.x} y={c.y} width="104" height="60" rx="5" fill={c.c} />
          <text x={c.x + 52} y={c.y + 27} fontSize="16" fontWeight="800" textAnchor="middle">{c.t}</text>
          <text x={c.x + 52} y={c.y + 46} fontSize="13" textAnchor="middle" fill="var(--mut)">{c.s}</text>
        </g>
      ))}
      <text x="382" y="260" fontSize="13" fill="var(--mut)" transform="rotate(-90 382 260)" textAnchor="middle">real ✓</text>
      <text x="382" y="322" fontSize="13" fill="var(--mut)" transform="rotate(-90 382 322)" textAnchor="middle">real ✗</text>
      <g className="dg-rise" style={d(2.1)}>
        <text x="361" y="384" fontSize="14" fontFamily={MONO}>Se = 45 ÷ 50 = <tspan fontWeight="800" fill="var(--c1)">0.90</tspan></text>
        <text x="361" y="410" fontSize="14" fontFamily={MONO}>Sp = 40 ÷ 50 = <tspan fontWeight="800" fill="var(--c1)">0.80</tspan></text>
        <text x="361" y="436" fontSize="13" fill="var(--mut)">never tune on the test split</text>
      </g>

      {/* 3: correction bars */}
      <line x1="690" y1="330" x2="920" y2="330" stroke="var(--c8)" />
      <rect className="dg-growy" style={d(1.0)} x="712" y="138" width="74" height="192" fill="var(--c8)" opacity=".75" />
      <rect className="dg-growy" style={d(1.6)} x="826" y="124" width="74" height="206" fill="var(--c3)" />
      <text className="dg-pop" style={d(1.6)} x="749" y="128" fontSize="18" fontWeight="800" textAnchor="middle">80%</text>
      <text className="dg-pop" style={d(2.2)} x="863" y="114" fontSize="18" fontWeight="800" textAnchor="middle" fill="var(--c3)">85.7%</text>
      {/* illustrative interval whisker */}
      <g className="dg-pop dg-blink" style={d(2.6)}>
        <line x1="910" y1="138" x2="910" y2="113" stroke="var(--c3)" strokeWidth="2" />
        <line x1="904" y1="138" x2="916" y2="138" stroke="var(--c3)" strokeWidth="2" />
        <line x1="904" y1="113" x2="916" y2="113" stroke="var(--c3)" strokeWidth="2" />
      </g>
      <text x="749" y="350" fontSize="13" textAnchor="middle" fill="var(--mut)">judge says (q)</text>
      <text x="863" y="350" fontSize="13" textAnchor="middle" fill="var(--c3)">estimated true</text>
      <g className="dg-rise" style={d(2.4)}>
        <text x="676" y="384" fontSize="13" fontFamily={MONO}>p = (q + Sp − 1) ÷ (Se + Sp − 1)</text>
        <text x="676" y="410" fontSize="13" fontFamily={MONO}>  = 0.60 ÷ 0.70 = <tspan fontWeight="800" fill="var(--c3)">0.857</tspan></text>
        <text x="676" y="436" fontSize="13" fill="var(--mut)">+ bootstrap interval, e.g. 80%–91%</text>
      </g>
    </Diagram>
  );
}
