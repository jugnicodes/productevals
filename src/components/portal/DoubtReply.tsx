"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/client";
import Icon from "../Icon";

/** Reply box for a doubt thread. Staff get saved replies + "publish as FAQ" + "resolve". */
export default function DoubtReply({
  doubtId, staff, saved = [], status, isPublic, isOwner,
}: { doubtId: string; staff: boolean; saved?: { id: string; title: string; body: string }[]; status: string; isPublic: boolean; isOwner: boolean }) {
  const router = useRouter();
  const [text, setText] = useState("");
  const [pub, setPub] = useState(isPublic);
  const [resolve, setResolve] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const send = async () => {
    setBusy(true); setErr(null);
    try {
      await api(`/api/doubts/${doubtId}/messages`, { body: text, resolve: staff && resolve, makePublic: staff && pub });
      setText(""); setSent(true); router.refresh();
    } catch (e: any) { setErr(e.message); } finally { setBusy(false); }
  };
  const act = async (action: string) => {
    setBusy(true);
    try { await api(`/api/doubts/${doubtId}`, { action }); router.refresh(); } catch (e: any) { setErr(e.message); } finally { setBusy(false); }
  };

  return (
    <div className="card pad col g8" style={{ animation: "none" }}>
      <span className="lbl">{staff && !isOwner ? "Reply" : "Add a follow-up"}</span>
      {staff && saved.length > 0 && (
        <div className="row wrap" style={{ gap: 6 }}>
          {saved.map((s) => (
            <button key={s.id} type="button" className="chip" style={{ cursor: "pointer", border: 0 }} title={s.body}
              onClick={() => setText((t) => (t ? t + "\n\n" : "") + s.body)}>Saved: {s.title}</button>
          ))}
        </div>
      )}
      <label className="sr" htmlFor={`reply-${doubtId}`}>Reply</label>
      <textarea id={`reply-${doubtId}`} className="ta" rows={staff ? 7 : 4} value={text} onChange={(e) => { setText(e.target.value); setSent(false); }}
        placeholder={staff ? "Answer the question, then point to the next right move." : "Add detail, or tell the mentor what worked."} />
      {staff && !isOwner && (
        <div className="row wrap" style={{ gap: 18 }}>
          <label className="row small" style={{ gap: 6 }}><input type="checkbox" checked={pub} onChange={(e) => setPub(e.target.checked)} /> Publish as FAQ on this station, name hidden</label>
          <label className="row small" style={{ gap: 6 }}><input type="checkbox" checked={resolve} onChange={(e) => setResolve(e.target.checked)} /> Mark resolved</label>
        </div>
      )}
      {err && <div className="notice bad small">{err}</div>}
      {sent && <div className="notice good small">Sent.{staff && !isOwner ? " The learner gets an email and an in-app notification." : " The mentor has been notified."}</div>}
      <div className="row wrap">
        <button className="btn acc" disabled={busy || text.trim().length < 2} onClick={send}>{busy ? <span className="spin" /> : <Icon name="chat" size={16} />} Send reply</button>
        <span className="spacer" />
        {status !== "resolved" ? (
          <button className="btn alt sm" disabled={busy} onClick={() => act("resolve")}>Mark resolved</button>
        ) : (
          <button className="btn alt sm" disabled={busy} onClick={() => act("reopen")}>Reopen</button>
        )}
        {(isOwner || staff) && (
          <button className="btn ghost sm" disabled={busy} onClick={() => act(isPublic ? "private" : "public")}
            title="Public doubts appear as an FAQ on that station for other learners, without your name.">
            {isPublic ? "Make private" : "Make public (FAQ)"}
          </button>
        )}
      </div>
    </div>
  );
}
