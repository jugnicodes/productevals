import Diagram from "../Diagram";

const d = (s: number, extra?: React.CSSProperties) => ({ "--d": `${s}s`, ...extra }) as React.CSSProperties;
const f = (c: string) => ({ fill: c });

const ARCH = [
  { t: "Structured output", s: "To-do list, recipes", m: "Modules 1–5", c: "var(--c1)", b: "var(--c1b)" },
  { t: "Extraction", s: "Queries, catalog, invoices", m: "Modules 3–5, 10", c: "var(--c5)", b: "var(--c5b)" },
  { t: "Grounded answers", s: "Text-to-SQL, contracts", m: "Modules 5, 7, 8", c: "var(--c4)", b: "var(--c4b)" },
  { t: "Conversation", s: "Wellness, shopping agent", m: "Modules 6, 7, 10", c: "var(--c7)", b: "var(--c7b)" },
  { t: "Taking action", s: "Travel, supply chain", m: "Modules 8, 9, 11", c: "var(--c2)", b: "var(--c2b)" },
];
const STEPS = [
  ["Understand the application", "1, 2"], ["Define objectives", "1, 2"], ["Create datasets", "3"], ["Establish a baseline", "2, 3"],
  ["Error analysis", "3, 11"], ["Implement evaluators", "4, 5"], ["Evaluate end to end", "6–8"], ["Improve and optimize", "12"],
  ["Operationalize", "9, 10"], ["Keep improving", "9, 11"],
];
const MISSIONS = [
  { t: "Set the bar", from: 0, to: 1, c: "var(--c1)" },
  { t: "Stress test", from: 2, to: 3, c: "var(--c5)" },
  { t: "Read the traces", from: 4, to: 4, c: "var(--c2)" },
  { t: "Build the checks", from: 5, to: 5, c: "var(--c3)" },
  { t: "Fix and re-test", from: 6, to: 7, c: "var(--c6)" },
  { t: "Make the call", from: 8, to: 9, c: "var(--c4)" },
];
const Y0 = 52, RH = 48;
const stepMission = (i: number) => MISSIONS.find((m) => i >= m.from && i <= m.to)!;

export default function D13() {
  return (
    <Diagram viewBox="0 0 960 580" title="Ten case studies, one framework" caption="Module 13 at a glance · five archetypes, one ten-step framework, six lab missions">
      <text x={20} y={32} fontSize={15} fontWeight={700}>Five archetypes</text>
      <text x={340} y={32} fontSize={15} fontWeight={700}>One ten-step framework</text>
      <text x={712} y={32} fontSize={15} fontWeight={700}>Six lab missions</text>

      {ARCH.map((a, i) => {
        const y = Y0 + i * 96;
        const yf = Y0 + 60 + i * 90;
        return (
          <g key={a.t}>
            <path d={`M 250 ${y + 42} C 296 ${y + 42}, 290 ${yf}, 332 ${yf}`} fill="none" stroke={a.c} strokeWidth={2} className="dg-flow" opacity={0.7} />
            <g className="dg-rise" style={d(0.1 + i * 0.15)}>
              <rect x={20} y={y} width={230} height={84} rx={8} fill={a.b} stroke={a.c} strokeWidth={1.5} />
              <text x={34} y={y + 26} fontSize={14} fontWeight={700} style={f(a.c)}>{a.t}</text>
              <text x={34} y={y + 48} fontSize={13}>{a.s}</text>
              <text x={34} y={y + 70} fontSize={13} style={f("var(--mut)")}>{a.m}</text>
            </g>
          </g>
        );
      })}

      <rect x={332} y={Y0 - 8} width={320} height={10 * RH + 8} rx={10} fill="#fff" stroke="var(--c8)" strokeWidth={1.5} className="dg-pop" style={d(0)} />
      {STEPS.map(([t, mods], i) => {
        const y = Y0 + i * RH;
        const m = stepMission(i);
        return (
          <g key={t} className="dg-rise" style={d(0.4 + i * 0.1)}>
            <circle cx={358} cy={y + 20} r={13} fill={m.c} />
            <text x={i === 9 ? 350 : 354} y={y + 25} fontSize={13} fontWeight={700} style={f("#fff")}>{i + 1}</text>
            <text x={380} y={y + 25} fontSize={13} fontWeight={600}>{t}</text>
            <text x={598} y={y + 25} fontSize={13} style={f("var(--mut)")}>M{mods}</text>
            <path d={`M 652 ${y + 20} L 700 ${y + 20}`} stroke={m.c} strokeWidth={2} className="dg-flow" />
          </g>
        );
      })}

      {MISSIONS.map((m, i) => {
        const y = Y0 + m.from * RH;
        const h = (m.to - m.from) * RH + 40;
        return (
          <g key={m.t} className="dg-pop" style={d(1.4 + i * 0.15)}>
            <rect x={700} y={y} width={240} height={h} rx={8} fill={m.c} />
            <text x={716} y={y + h / 2 + 5} fontSize={13} fontWeight={700} style={f("#fff")}>Mission {i + 1} · {m.t}</text>
          </g>
        );
      })}

      <text x={20} y={562} fontSize={13} style={f("var(--mut)")}>Pick the case closest to your product, then one a step harder. Every case pack runs the same six missions.</text>
    </Diagram>
  );
}
