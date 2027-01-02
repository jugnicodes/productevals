// GitHub-style activity heatmap: 53 weeks x 7 days, five shades by count of qualifying actions.
const SHADES = ["#E9E7DF", "#C5D3F5", "#8EA5EB", "#5A73DB", "#2433A8"];
const KIND: Record<string, string> = { station: "station submitted", labels10: "10 traces labeled", daily: "Daily Trace", review: "review passed", tutor: "tutor question", solved: "solved-case step", build: "prototype run", doubt: "doubt asked" };
export default function Heatmap({ heat, small }: { heat: { day: string; n: number; kinds: Record<string, number> }[]; small?: boolean }) {
  const level = (n: number) => (n === 0 ? 0 : n === 1 ? 1 : n <= 3 ? 2 : n <= 5 ? 3 : 4);
  const today = new Date().toISOString().slice(0, 10);
  const months: { col: number; label: string }[] = [];
  heat.forEach((h, i) => {
    if (i % 7 === 0) {
      const d = new Date(h.day + "T00:00:00Z");
      if (d.getUTCDate() <= 7) months.push({ col: i / 7, label: d.toLocaleString("en", { month: "short", timeZone: "UTC" }) });
    }
  });
  const size = small ? 9 : 11;
  return (
    <div style={{ overflowX: "auto", paddingBottom: 4 }}>
      <div style={{ position: "relative", height: 16, width: 53 * (size + 3) }} aria-hidden>
        {months.map((m) => (
          <span key={m.col} className="mono" style={{ position: "absolute", left: m.col * (size + 3), fontSize: 10, color: "var(--mut)" }}>{m.label}</span>
        ))}
      </div>
      <div className="heat" role="img" aria-label={`Activity heatmap: ${heat.filter((h) => h.n).length} active days in the last year`}
        style={{ gridTemplateRows: `repeat(7, ${size}px)`, gridAutoColumns: `${size}px` }}>
        {heat.map((h, i) => {
          const desc = Object.entries(h.kinds).map(([k, v]) => `${v} ${KIND[k] ?? k}`).join(", ");
          return (
            <i key={h.day} title={h.day > today ? "" : `${h.day}: ${h.n ? desc : "no qualifying actions"}`}
              style={{ background: h.day > today ? "transparent" : SHADES[level(h.n)], animationDelay: `${Math.min(i * 1.5, 500)}ms`, outline: h.day === today ? "1.5px solid var(--ink)" : undefined }} />
          );
        })}
      </div>
    </div>
  );
}
export function HeatLegend() {
  return (
    <span className="row mut xs" style={{ gap: 5 }}>
      Less {SHADES.map((s) => <i key={s} style={{ width: 11, height: 11, borderRadius: 2, background: s, display: "inline-block" }} />)} More
    </span>
  );
}
