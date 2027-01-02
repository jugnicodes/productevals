"use client";
import { useEffect, useRef, useState } from "react";

/**
 * Debounced autosave with an offline queue: drafts are written to localStorage first, then synced
 * to the server; if the network is down they sync when the connection returns.
 */
export function useAutosave(caseId: string, station: number, draft: unknown, enabled = true) {
  const [state, setState] = useState<{ at: number | null; status: "idle" | "saving" | "saved" | "offline" }>({ at: null, status: "idle" });
  const first = useRef(true);
  const key = `el-draft:${caseId}:${station}`;
  const sync = async (payload: string) => {
    setState((s) => ({ ...s, status: "saving" }));
    try {
      const res = await fetch("/api/lab/draft", { method: "POST", headers: { "Content-Type": "application/json" }, body: payload });
      if (!res.ok) throw new Error(String(res.status));
      localStorage.removeItem(key + ":pending");
      setState({ at: Date.now(), status: "saved" });
    } catch {
      localStorage.setItem(key + ":pending", payload);
      setState((s) => ({ ...s, status: "offline" }));
    }
  };
  useEffect(() => {
    if (!enabled) return;
    if (first.current) { first.current = false; return; }
    const payload = JSON.stringify({ caseId, station, draft });
    localStorage.setItem(key, payload);
    const t = setTimeout(() => sync(payload), 1200);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(draft), enabled]);
  useEffect(() => {
    const retry = () => { const p = localStorage.getItem(key + ":pending"); if (p) sync(p); };
    window.addEventListener("online", retry);
    retry();
    return () => window.removeEventListener("online", retry);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return state;
}

export function SaveStatus({ s }: { s: { at: number | null; status: string } }) {
  const [, tick] = useState(0);
  useEffect(() => { const i = setInterval(() => tick((x) => x + 1), 5000); return () => clearInterval(i); }, []);
  if (s.status === "offline") return <span className="chip warn">Offline — saved on this device, will sync</span>;
  if (s.status === "saving") return <span className="save-chip" role="status">Saving…</span>;
  if (!s.at) return <span className="save-chip" role="status">Autosaves as you work · works offline</span>;
  const sec = Math.round((Date.now() - s.at) / 1000);
  return <span className="save-chip" role="status">Saved {sec < 5 ? "just now" : sec < 60 ? `${sec} s ago` : `${Math.round(sec / 60)} min ago`} · works offline</span>;
}
