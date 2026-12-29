import Diagram from "../Diagram";

const d = (s: number) => ({ "--d": `${s}s` }) as React.CSSProperties;

const TURNS = ["Plan a family trip to Kerala", "Our budget is ₹50,000", "Travelling with a six-year-old", "Make it a five-day itinerary", "Replace Munnar with Alleppey"];
const MEM = [
  { n: "Forgetting", c: "var(--c2)", b: "var(--c2b)" },
  { n: "Incorrect recall", c: "var(--c5)", b: "var(--c5b)" },
  { n: "Stale memory", c: "var(--c3)", b: "var(--c3b)" },
  { n: "Context confusion", c: "var(--c4)", b: "var(--c4b)" },
  { n: "Over-retention", c: "var(--c7)", b: "var(--c7b)" },
  { n: "Contradiction", c: "var(--c1)", b: "var(--c1b)" },
];
const PERT = [
  ["Paraphrase", "similar results"],
  ["Add a constraint", "update, keep the budget"],
  ["Change a preference", "update the preference"],
  ["Remove information", "ask what's missing"],
  ["Contradict", "flag the conflict, ask"],
  ["Switch context", "keep the topics apart"],
];

export default function D6() {
  return (
    <Diagram viewBox="0 0 960 470" title="Every turn can look fine while the session fails" caption="Module 6 at a glance · turn versus session checks, memory failures and perturbations">
      <text x="30" y="34" fontSize="20" fontWeight="700">Every turn can look fine while the session fails</text>
      <text x="30" y="66" fontSize="13" fill="var(--mut)">USER TURNS</text>
      <text x="400" y="66" fontSize="13" fill="var(--mut)" textAnchor="middle">TURN CHECK</text>

      {TURNS.map((t, i) => (
        <g key={t} className="dg-rise" style={d(i * 0.25)}>
          <rect x="30" y={78 + i * 50} width="330" height="38" rx="19" fill={i === 1 || i === 4 ? "var(--c1b)" : "var(--c8b)"} />
          <text x="48" y={102 + i * 50} fontSize="13" fontFamily="JetBrains Mono, monospace" fill="var(--mut)">T{i + 1}</text>
          <text x="78" y={102 + i * 50} fontSize="14">{t}</text>
          <circle className="dg-pop" style={d(i * 0.25 + 0.3)} cx="400" cy={97 + i * 50} r="13" fill="var(--c6)" />
          <path className="dg-pop" style={d(i * 0.25 + 0.3)} d={`M393 ${97 + i * 50} l5 5 l9 -10`} stroke="#fff" strokeWidth="2.5" fill="none" />
        </g>
      ))}

      {/* memory thread from the budget turn to the session check */}
      <path className="dg-flow" d="M360 147 C440 160, 448 230, 446 300" stroke="var(--c1)" strokeWidth="2" fill="none" />
      <g className="dg-pop dg-blink" style={d(1.8)}>
        <circle cx="446" cy="310" r="10" fill="var(--c2)" />
        <path d="M441 305 l10 10 M451 305 l-10 10" stroke="#fff" strokeWidth="2.2" />
      </g>
      <text className="dg-pop" style={d(1.9)} x="430" y="292" fontSize="13" fontWeight="600" textAnchor="end" fill="var(--c2)">budget lost</text>

      <g className="dg-rise" style={d(1.7)}>
        <rect x="30" y="336" width="440" height="66" rx="8" fill="var(--c2b)" stroke="var(--c2)" strokeWidth="1.5" />
        <text x="48" y="362" fontSize="14" fontWeight="700" fill="var(--c2)">SESSION CHECK · FAIL</text>
        <text x="48" y="386" fontSize="13">Final plan: ₹58,000 and still includes Munnar</text>
      </g>
      <text x="30" y="430" fontSize="13" fill="var(--mut)">5 of 5 turns pass. The goal, a 5-day family trip</text>
      <text x="30" y="449" fontSize="13" fill="var(--mut)">within ₹50,000, is not met.</text>

      {/* right: memory failures */}
      <line x1="500" y1="56" x2="500" y2="452" stroke="var(--line)" strokeDasharray="3 4" />
      <text x="526" y="72" fontSize="14" fontWeight="700">Memory failures to test</text>
      {MEM.map((m, i) => {
        const x = 526 + (i % 2) * 206;
        const y = 84 + Math.floor(i / 2) * 40;
        return (
          <g key={m.n} className="dg-pop" style={d(0.6 + i * 0.1)}>
            <rect x={x} y={y} width="196" height="30" rx="15" fill={m.b} stroke={m.c} />
            <text x={x + 98} y={y + 20} fontSize="13" fontWeight="600" textAnchor="middle" fill={m.c}>{m.n}</text>
          </g>
        );
      })}

      {/* right: perturbations */}
      <text x="526" y="232" fontSize="14" fontWeight="700">Perturb it, then check the behaviour</text>
      {PERT.map(([a, b], i) => (
        <g key={a} className="dg-rise" style={d(1.2 + i * 0.12)}>
          <rect x="526" y={244 + i * 34} width="404" height="28" rx="4" fill={i % 2 ? "#fff" : "var(--c8b)"} />
          <text x="538" y={263 + i * 34} fontSize="13" fontWeight="700">{a}</text>
          <path className="dg-flow" d={`M690 ${258 + i * 34} L716 ${258 + i * 34}`} stroke="var(--c4)" strokeWidth="2" />
          <text x="726" y={263 + i * 34} fontSize="13" fill="var(--c4)">{b}</text>
        </g>
      ))}
    </Diagram>
  );
}
