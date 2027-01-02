import Diagram from "../Diagram";

const d = (s: number, extra?: React.CSSProperties) => ({ "--d": `${s}s`, ...extra }) as React.CSSProperties;
const f = (c: string) => ({ fill: c });

export default function D12() {
  const tiers = [
    { t: "Low effort", s: "Refine the prompt", e: ["instructions, format,", "examples, tool docs"], h: 70, c: "var(--c6)", b: "var(--c6b)" },
    { t: "Medium effort", s: "Change the workflow", e: ["retrieval, tools,", "memory, validation"], h: 120, c: "var(--c5)", b: "var(--c5b)" },
    { t: "High effort", s: "Change the model", e: ["new model, fine-tune,", "domain adaptation"], h: 170, c: "var(--c2)", b: "var(--c2b)" },
  ];
  const levers = [
    { t: "Right-size", s: "small model", s2: "for easy steps", c: "var(--c1)" },
    { t: "Fewer tokens", s: "15k → 1.5k", s2: "of history", c: "var(--c4)" },
    { t: "Caching", s: "stable prefix", s2: "goes first", c: "var(--c3)" },
    { t: "Batching", s: "10,000 items", s2: "run offline", c: "var(--c5)" },
    { t: "Distillation", s: "teacher →", s2: "small student", c: "var(--c7)" },
    { t: "Cascade", s: "small first,", s2: "escalate hard", c: "var(--c6)" },
    { t: "Routing", s: "each request", s2: "to right model", c: "var(--c8)" },
  ];
  const base = 250; // tiers baseline y
  return (
    <Diagram viewBox="0 0 960 560" title="Pick the lowest-effort fix that reaches the cause, then cut cost" caption="Module 12 at a glance · accuracy levers by effort and cost levers by spend">
      {/* accuracy staircase */}
      <text x={20} y={26} fontSize={15} fontWeight={700}>Accuracy levers, by effort</text>
      {tiers.map((t, i) => {
        const x = 20 + i * 156;
        return (
          <g key={t.t}>
            <rect x={x} y={base - t.h} width={138} height={t.h} rx={6} fill={t.b} stroke={t.c} strokeWidth={1.5} className="dg-growy" style={d(0.2 + i * 0.25)} />
            <text x={x + 10} y={base - t.h + 22} fontSize={13} fontWeight={700} className="dg-rise" style={d(0.6 + i * 0.25, f(t.c))}>{t.t}</text>
            <text x={x} y={base + 22} fontSize={13} fontWeight={700}>{t.s}</text>
            <text x={x} y={base + 42} fontSize={13} style={f("var(--mut)")}>{t.e[0]}</text>
            <text x={x} y={base + 60} fontSize={13} style={f("var(--mut)")}>{t.e[1]}</text>
          </g>
        );
      })}
      <g className="dg-pop" style={d(1.2)}>
        <rect x={20} y={56} width={146} height={28} rx={14} fill="var(--c6)" className="dg-pulse" />
        <text x={34} y={75} fontSize={13} fontWeight={700} style={f("#fff")}>start here ↓</text>
      </g>

      {/* cost per success */}
      <text x={500} y={26} fontSize={15} fontWeight={700}>Cost per successful task, not per call</text>
      {[
        { t: "Big model", calc: "1.00c per call ÷ 90% success", v: 1.111, lbl: "1.11c", c: "var(--c1)" },
        { t: "Smaller model", calc: "0.60c per call ÷ 70% success", v: 0.857, lbl: "0.86c", c: "var(--c4)" },
      ].map((r, i) => (
        <g key={r.t}>
          <text x={500} y={64 + i * 86} fontSize={14} fontWeight={700} style={f(r.c)}>{r.t}</text>
          <text x={500} y={84 + i * 86} fontSize={13} style={f("var(--mut)")}>{r.calc}</text>
          <rect x={500} y={94 + i * 86} width={360} height={20} rx={4} fill="var(--c8b)" />
          <rect x={500} y={94 + i * 86} width={(r.v / 1.111) * 360} height={20} rx={4} fill={r.c} className="dg-grow" style={d(0.5 + i * 0.3)} />
          <text x={(r.v / 1.111) * 360 + 508} y={109 + i * 86} fontSize={13} fontWeight={700} className="dg-pop" style={d(1.1 + i * 0.3)}>{r.lbl}</text>
        </g>
      ))}
      <g className="dg-rise" style={d(1.6)}>
        <rect x={500} y={262} width={440} height={50} rx={8} fill="var(--c5b)" stroke="var(--c5)" />
        <text x={514} y={283} fontSize={13} fontWeight={700} style={f("var(--c5)")}>~23% cheaper per success…</text>
        <text x={514} y={302} fontSize={13}>…but 20 more failed tasks per 100. Check the bar first.</text>
      </g>

      {/* cost levers */}
      <text x={20} y={366} fontSize={15} fontWeight={700}>Cost levers, from cheapest to try to most involved</text>
      <path d="M 20 396 L 940 396" stroke="var(--line)" strokeWidth={2} className="dg-flow" />
      {levers.map((l, i) => {
        const x = 20 + i * 132;
        return (
          <g key={l.t} className="dg-rise" style={d(0.8 + i * 0.12)}>
            <circle cx={x + 60} cy={396} r={8} fill={l.c} />
            <rect x={x} y={414} width={122} height={96} rx={8} fill="#fff" stroke={l.c} strokeWidth={1.5} />
            <text x={x + 10} y={440} fontSize={14} fontWeight={700} style={f(l.c)}>{l.t}</text>
            <text x={x + 10} y={466} fontSize={13}>{l.s}</text>
            <text x={x + 10} y={486} fontSize={13}>{l.s2}</text>
          </g>
        );
      })}
      <text x={20} y={540} fontSize={13} style={f("var(--mut)")}>Every change re-runs the same eval set and the full regression suite.</text>
    </Diagram>
  );
}
