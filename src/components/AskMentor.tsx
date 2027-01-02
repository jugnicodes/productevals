"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Icon from "./Icon";
import { api } from "@/lib/client";
import { CATALOG, STATIONS } from "@/content/catalog";

/**
 * "Ask a mentor" from any trace, station, solved-case step or Learn section.
 * Props contract is stable: other areas embed this.
 * Shows similar answered doubts BEFORE the learner posts (to cut repeats), then posts the doubt
 * with its context attached automatically.
 */
export interface AskMentorProps {
  caseId?: string;
  station?: number;
  traceId?: string;
  draft?: unknown;
  label?: string;
  variant?: "button" | "link" | "card";
  source?: string;
}

interface Sim { id: string; title: string; answer: string; caseId: string | null; station: number | null }

export default function AskMentor(props: AskMentorProps) {
  const [open, setOpen] = useState(false);
  const label = props.label ?? "Ask a mentor";
  const trigger =
    props.variant === "link" ? (
      <button type="button" onClick={() => setOpen(true)} className="row" style={{ gap: 6, border: 0, background: "none", color: "var(--acc-ink)", cursor: "pointer", padding: 0, font: "inherit", fontWeight: 600 }}>
        <Icon name="chat" size={16} /> {label}
      </button>
    ) : props.variant === "card" ? (
      <div className="card pad-s col g8" style={{ animation: "none" }}>
        <div className="row" style={{ gap: 8 }}><Icon name="chat" /><b>{label}</b></div>
        <p className="mut small">Sends the case, station, trace and your draft with your question. Similar answered doubts show first.</p>
        <button type="button" className="btn alt sm" onClick={() => setOpen(true)}>{label}</button>
      </div>
    ) : (
      <button type="button" className="btn alt sm" onClick={() => setOpen(true)}><Icon name="chat" size={15} /> {label}</button>
    );
  return (
    <>
      {trigger}
      {open && <Drawer {...props} onClose={() => setOpen(false)} />}
    </>
  );
}

function describeDraft(d: unknown): string | null {
  if (d == null) return null;
  if (typeof d === "string") return d.slice(0, 160);
  if (typeof d === "object") {
    const o = d as Record<string, unknown>;
    const parts = [o.verdict, o.failure ?? o.failureType, o.severity].filter(Boolean).map(String);
    const note = typeof o.note === "string" ? `“${o.note.slice(0, 80)}”` : "";
    const s = [parts.join(" · "), note].filter(Boolean).join(" ");
    return s || "attached";
  }
  return String(d).slice(0, 160);
}

/** The same ask flow, rendered inline on a page (used by /doubts/new). */
export function AskInline(props: AskMentorProps) {
  return <Drawer {...props} inline onClose={() => history.back()} />;
}

function Drawer({ caseId, station, traceId, draft, source, onClose, inline }: AskMentorProps & { onClose: () => void; inline?: boolean }) {
  const [title, setTitle] = useState("");
  const [text, setText] = useState("");
  const [sim, setSim] = useState<Sim[]>([]);
  const [openSim, setOpenSim] = useState<string | null>(null);
  const [quota, setQuota] = useState<{ signedIn: boolean; plan: string; used: number; limit: number | null; left: number | null } | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<{ msg: string; upgrade?: boolean; signup?: boolean } | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const titleRef = useRef<HTMLInputElement>(null);
  const caseTitle = caseId ? CATALOG.find((c) => c.id === caseId)?.title ?? caseId : null;
  const st = station ? STATIONS.find((s) => s.n === station) : null;
  const draftText = describeDraft(draft);

  useEffect(() => {
    titleRef.current?.focus();
    api("/api/doubts/quota", undefined, "GET").then(setQuota).catch(() => {});
  }, []);

  useEffect(() => {
    const qtext = `${title} ${text}`.trim();
    const t = setTimeout(() => {
      const p = new URLSearchParams({ q: qtext });
      if (caseId) p.set("caseId", caseId);
      if (station) p.set("station", String(station));
      if (qtext.length < 4) { setSim([]); return; }
      api<{ similar: Sim[] }>(`/api/doubts/similar?${p}`, undefined, "GET").then((r) => setSim(r.similar)).catch(() => {});
    }, 350);
    return () => clearTimeout(t);
  }, [title, text, caseId, station]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErr(null);
    try {
      const r = await api<{ id: string }>("/api/doubts", { caseId, station, traceId, draft, title, body: text, source });
      setDone(r.id);
    } catch (x: any) {
      setErr({ msg: x.message, upgrade: x.data?.upgrade, signup: x.data?.signup });
    } finally {
      setBusy(false);
    }
  };

  const outOfQuota = quota?.limit != null && quota.left === 0;

  const wrap = (children: React.ReactNode) =>
    inline ? (
      <div className="card" style={{ animation: "none", maxWidth: 760 }}>{children}</div>
    ) : (
      <>
        <div className="drawer-bg" onClick={onClose} />
        <div className="drawer" role="dialog" aria-modal="true" aria-labelledby="ask-title" onKeyDown={(e) => e.key === "Escape" && onClose()}>{children}</div>
      </>
    );
  return wrap(
    <>
        <div className="hd" style={inline ? { padding: "16px 20px", borderBottom: "1px solid var(--line-2)", display: "flex", justifyContent: "space-between" } : undefined}>
          <div className="col g4">
            <span className="lbl">Mentor support</span>
            <h3 id="ask-title">Ask a mentor</h3>
          </div>
          {!inline && <button className="btn ghost sm" onClick={onClose} aria-label="Close"><Icon name="x" /></button>}
        </div>
        <div className="bd" style={inline ? { padding: 20, display: "flex", flexDirection: "column", gap: 16 } : undefined}>
          {done ? (
            <div className="col g16">
              <div className="notice good"><b>Sent.</b> A mentor replies within 48 hours. You'll get an email and a notification here when they do.</div>
              <div className="row wrap">
                <Link className="btn acc" href={`/doubts/${done}`}>Open the thread <Icon name="arrow" size={16} /></Link>
                <button className="btn alt" onClick={onClose}>Back to work</button>
              </div>
            </div>
          ) : (
            <>
              {(caseTitle || st || traceId || draftText) && (
                <div className="col g8">
                  <span className="lbl">Context, attached automatically</span>
                  <div className="row wrap" style={{ gap: 6 }}>
                    {caseTitle && <span className="chip mono">case: {caseTitle}</span>}
                    {st && <span className="chip mono">station: {st.n} · {st.short}</span>}
                    {traceId && <span className="chip mono">trace: {traceId}</span>}
                    {draftText && <span className="chip ok mono" title={draftText} style={{ maxWidth: "100%", overflow: "hidden", textOverflow: "ellipsis" }}>your draft: {draftText}</span>}
                  </div>
                </div>
              )}

              {sim.length > 0 && (
                <div className="col g8">
                  <span className="lbl">Answered before — does one of these help?</span>
                  {sim.map((s) => (
                    <div key={s.id} className="card" style={{ animation: "none" }}>
                      <button type="button" className="opt" style={{ border: 0 }} aria-expanded={openSim === s.id} onClick={() => setOpenSim(openSim === s.id ? null : s.id)}>
                        <Icon name="check" size={16} /> <span className="grow">{s.title}</span>
                        <span className="mut xs mono">{openSim === s.id ? "hide" : "answer"}</span>
                      </button>
                      {openSim === s.id && <p className="small" style={{ padding: "0 14px 14px", whiteSpace: "pre-wrap" }}>{s.answer}</p>}
                    </div>
                  ))}
                </div>
              )}

              <form className="col g16" onSubmit={submit}>
                <label className="f">Your question in one line
                  <input ref={titleRef} className="in" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={200} required minLength={5}
                    placeholder="e.g. Is a creased jacket a condition failure or a photo issue?" />
                </label>
                <label className="f">What have you tried, and where are you stuck?
                  <textarea className="ta" value={text} onChange={(e) => setText(e.target.value)} required minLength={10} rows={6}
                    placeholder="The more specific, the faster the answer. Your draft is already attached." />
                </label>
                {quota && quota.signedIn && quota.limit != null && (
                  <p className="hint">{quota.used} of {quota.limit} free doubts used this month. <Link href="/pricing">Pro</Link> has unlimited doubts.</p>
                )}
                {quota && !quota.signedIn && <div className="notice warn small">Sign up free to ask — your question and the answer are kept in your account. <Link href="/signup">Sign up</Link></div>}
                {err && (
                  <div className={`notice ${err.upgrade ? "warn" : "bad"} small row wrap`}>
                    <span className="grow">{err.msg}</span>
                    {err.upgrade && <Link className="btn acc sm" href="/pricing">See Pro</Link>}
                    {err.signup && <Link className="btn acc sm" href="/signup">Sign up free</Link>}
                  </div>
                )}
                <div className="row wrap">
                  <button className="btn acc" disabled={busy || outOfQuota || (quota != null && !quota.signedIn)}>{busy ? <span className="spin" /> : <Icon name="chat" size={16} />} Send to mentor</button>
                  <span className="hint">Reply target: 48 hours.</span>
                </div>
              </form>
            </>
          )}
        </div>
    </>
  );
}
