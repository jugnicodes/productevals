import Link from "next/link";
import { q } from "@/lib/db";
import { loadCase, traceById } from "@/lib/cases";
import { caseTitle, stationName, fmtAge, hoursSince } from "@/lib/mentoring";
import Icon from "../Icon";
import "./thread.css";

export interface DoubtRow {
  id: string; user_id: string; title: string; status: string; is_public: boolean; case_id: string | null; station: number | null;
  trace_id: string | null; context: any; created_at: string; updated_at: string;
}

const statusChip = (s: string) =>
  s === "open" ? <span className="chip warn">Waiting on mentor</span> : s === "answered" ? <span className="chip ok">Answered</span> : <span className="chip good">Resolved</span>;
export { statusChip };

export async function Messages({ doubtId, viewerId }: { doubtId: string; viewerId: string }) {
  const msgs = await q<{ id: string; body: string; created_at: string; author_id: string; name: string; role: string; avatar_color: string }>(
    `select m.id, m.body, m.created_at, m.author_id, u.name, u.role, u.avatar_color from doubt_messages m join users u on u.id=m.author_id where m.doubt_id=$1 order by m.created_at`,
    [doubtId],
  );
  return (
    <div className="col g16 msgs">
      {msgs.map((m) => {
        const mentor = m.role === "mentor" || m.role === "admin";
        const me = m.author_id === viewerId;
        return (
          <div key={m.id} className={`msg ${me ? "me" : ""}`}>
            <span className="avatar s" style={{ background: m.avatar_color }} aria-hidden>{(m.name || "?").split(/\s+/).map((s) => s[0]).join("").slice(0, 2).toUpperCase()}</span>
            <div className="body">
              <div className="row xs meta" style={{ gap: 8 }}>
                <b>{me ? "You" : m.name || "Learner"}</b>
                {mentor && <span className="chip ink" style={{ height: 20, fontSize: 11 }}>Mentor</span>}
                <span className="mut mono">{fmtAge(hoursSince(m.created_at))} ago</span>
              </div>
              <div className={`bubble ${mentor ? "mentor" : me ? "me" : ""}`}>{m.body}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function ContextCard({ d, showTraceLink = true }: { d: DoubtRow; showTraceLink?: boolean }) {
  const draft = d.context?.draft;
  const hasDraft = draft && typeof draft === "object" && Object.keys(draft).length > 0;
  return (
    <div className="panel col g8" style={{ padding: 14 }}>
      <span className="lbl">Context, attached automatically</span>
      <div className="row wrap" style={{ gap: 6 }}>
        <span className="chip mono">case: {caseTitle(d.case_id)}</span>
        {d.station && <span className="chip mono">{stationName(d.station).toLowerCase()}</span>}
        {d.trace_id && <span className="chip mono">trace: {d.trace_id}</span>}
      </div>
      {hasDraft && (
        <div className="small"><b>Learner's draft:</b> <span className="mono xs">{draftLine(draft)}</span></div>
      )}
      {showTraceLink && d.case_id && (
        <Link className="small row" style={{ gap: 6 }} href={d.trace_id ? `/cases/${d.case_id}/s/${d.station ?? 5}?trace=${encodeURIComponent(d.trace_id)}` : `/cases/${d.case_id}${d.station ? `/s/${d.station}` : ""}`}>
          <Icon name="arrow" size={14} /> Open {d.trace_id ? "the trace" : "the station"}
        </Link>
      )}
    </div>
  );
}

export function draftLine(draft: any): string {
  if (!draft || typeof draft !== "object") return String(draft ?? "");
  const parts = [draft.verdict, draft.failure ?? draft.failureType, draft.severity].filter(Boolean).map(String);
  const note = draft.note ? `“${String(draft.note).slice(0, 200)}”` : "";
  const rest = parts.length || note ? "" : JSON.stringify(draft).slice(0, 240);
  return [parts.join(" · "), note, rest].filter(Boolean).join(" ");
}

/** The trace the doubt is about, rendered from the case pack. Staff-only: shows the answer key. */
export function TraceMini({ caseId, traceId }: { caseId: string; traceId: string }) {
  const pack = loadCase(caseId);
  const t = pack ? traceById(pack, traceId) : null;
  if (!pack || !t) return <div className="empty small">Trace {traceId} isn't in the current case pack.</div>;
  const ft = t.gold.failure ? pack.failureTypes.find((f) => f.id === t.gold.failure) : null;
  return (
    <div className="card col g8" style={{ padding: 16, animation: "none" }}>
      <div className="row between wrap">
        <b>Trace {t.id}</b>
        <span className="row" style={{ gap: 6 }}>{t.slices.slice(0, 3).map((s) => <span key={s} className="chip xs">{pack.slices.find((x) => x.id === s)?.name ?? s}</span>)}</span>
      </div>
      <div className="row top" style={{ gap: 12 }}>
        {t.input.img && <img src={t.input.img} alt={t.input.imgAlt ?? "Input image"} style={{ width: 120, height: 120, objectFit: "cover", borderRadius: 4, border: "1px solid var(--line-2)" }} />}
        <p className="small" style={{ whiteSpace: "pre-wrap" }}>{t.input.text}</p>
      </div>
      <div>
        {t.steps.map((s, i) => (
          <div key={i} className={`step ${t.gold.step === i + 1 ? "hl" : ""}`}>
            <span className="k">{i + 1}</span>
            <div><span className="fn">{s.tool}{s.args ? `(${s.args})` : "()"}</span><pre>{s.out}</pre></div>
          </div>
        ))}
      </div>
      <div className="notice warn small col g4">
        <span className="lbl" style={{ color: "var(--warn-ink)" }}>Answer key · mentors only</span>
        <span><b>{t.gold.verdict.toUpperCase()}</b>{ft ? ` · ${ft.name}` : ""}{t.gold.severity ? ` · ${t.gold.severity}` : ""}{t.gold.step ? ` · step ${t.gold.step}` : ""}</span>
        {t.gold.which && <span>Which: {t.gold.which}</span>}
        {t.gold.impact && <span>Impact: {t.gold.impact}</span>}
        {t.gold.next && <span>Next move: {t.gold.next}</span>}
      </div>
    </div>
  );
}
