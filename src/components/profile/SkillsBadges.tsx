import Icon from "@/components/Icon";
import type { Progress } from "@/lib/progress";

export function SkillBars({ skills }: { skills: Progress["skills"] }) {
  return (
    <div className="col g16">
      {skills.map((s) => (
        <div key={s.id} className="col g4">
          <div className="row between"><span className="b small">{s.name}</span><span className="mono xs mut">{s.level} · {s.pct}%</span></div>
          <div className="bar"><i style={{ width: `${Math.max(1, s.pct)}%` }} /></div>
          <span className="hint">{s.evidence === 0 ? "No evidence yet" : `${s.evidence} graded submission${s.evidence === 1 ? "" : "s"}`}</span>
        </div>
      ))}
      <p className="hint">Levels come only from graded station work. Reading, watching and &quot;just tell me&quot; never count.</p>
    </div>
  );
}

export function BadgeGrid({ badges }: { badges: Progress["badges"] }) {
  return (
    <div className="grid" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))", gap: 10 }}>
      {badges.map((b) => (
        <div key={b.id} className="panel col g4" style={{ padding: 14, opacity: b.earned ? 1 : 0.55, borderColor: b.earned ? "var(--ink)" : undefined }} title={b.desc}>
          <span className={b.earned ? "stamp" : ""} style={{ color: b.earned ? "var(--acc)" : "var(--mut-2)", alignSelf: "flex-start" }}><Icon name={b.earned ? "target" : "lock"} size={22} /></span>
          <b className="small">{b.name}</b>
          <span className="hint">{b.desc}</span>
        </div>
      ))}
    </div>
  );
}
