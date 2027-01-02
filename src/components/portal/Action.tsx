"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/client";

/** Button that POSTs a payload (default endpoint /api/admin) then refreshes the page. */
export function ActionButton({
  payload, endpoint = "/api/admin", confirm, children, className = "btn alt sm", done,
}: { payload: Record<string, unknown>; endpoint?: string; confirm?: string; children: React.ReactNode; className?: string; done?: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ t: string; bad?: boolean } | null>(null);
  return (
    <span className="row" style={{ gap: 8, display: "inline-flex" }}>
      <button type="button" className={className} disabled={busy}
        onClick={async () => {
          if (confirm && !window.confirm(confirm)) return;
          setBusy(true); setMsg(null);
          try { await api(endpoint, payload); if (done) setMsg({ t: done }); router.refresh(); }
          catch (e: any) { setMsg({ t: e.message, bad: true }); }
          finally { setBusy(false); }
        }}>
        {busy ? <span className="spin" /> : null}{children}
      </button>
      {msg && <span className={`xs ${msg.bad ? "" : "mut"}`} style={msg.bad ? { color: "var(--bad-ink)" } : undefined} role="status">{msg.t}</span>}
    </span>
  );
}

/**
 * Form whose named fields are merged into `base` and POSTed. Checkboxes become booleans,
 * fields with data-num become numbers.
 */
export function ActionForm({
  base, endpoint = "/api/admin", children, submit = "Save", className = "col g8", reset, done = "Saved",
}: { base: Record<string, unknown>; endpoint?: string; children: React.ReactNode; submit?: string; className?: string; reset?: boolean; done?: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ t: string; bad?: boolean } | null>(null);
  return (
    <form className={className}
      onSubmit={async (e) => {
        e.preventDefault();
        const form = e.currentTarget;
        const data: Record<string, unknown> = { ...base };
        for (const el of Array.from(form.elements) as HTMLInputElement[]) {
          if (!el.name) continue;
          if (el.type === "checkbox") data[el.name] = el.checked;
          else if (el.type === "radio") { if (el.checked) data[el.name] = el.value; }
          else data[el.name] = el.value;
        }
        setBusy(true); setMsg(null);
        try { await api(endpoint, data); setMsg({ t: done }); if (reset) form.reset(); router.refresh(); }
        catch (x: any) { setMsg({ t: x.message, bad: true }); }
        finally { setBusy(false); }
      }}>
      {children}
      <div className="row wrap">
        <button className="btn sm" disabled={busy}>{busy && <span className="spin" />}{submit}</button>
        {msg && <span className="xs" role="status" style={{ color: msg.bad ? "var(--bad-ink)" : "var(--mut)" }}>{msg.t}</span>}
      </div>
    </form>
  );
}
