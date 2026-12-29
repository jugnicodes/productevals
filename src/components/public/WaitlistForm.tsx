"use client";
import { useState } from "react";
import { api } from "@/lib/client";

const ROLES = ["Consumer PM moving into AI", "AI PM", "AI engineer", "Career switcher", "Founder or student", "Team lead"];

export default function WaitlistForm() {
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  const [err, setErr] = useState<string | null>(null);
  const [already, setAlready] = useState(false);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setState("busy"); setErr(null);
    try {
      const r = await api<{ already: boolean }>("/api/waitlist", Object.fromEntries(new FormData(e.currentTarget)));
      setAlready(r.already); setState("done");
    } catch (e: any) { setErr(e.message); setState("idle"); }
  }
  if (state === "done") {
    return (
      <div className="card pad col g8" role="status" style={{ borderColor: "var(--ink)" }}>
        <span className="lbl">{already ? "Already on the list" : "You're on the list"}</span>
        <h3>{already ? "We already have you. Invites go out in batches." : "Thanks. Your invite comes by email."}</h3>
        <p className="mut small">Meanwhile, try Station 1 of the hero case. No account needed.</p>
        <a className="btn acc" href="/cases/listing/s/1">Try station 1 now</a>
      </div>
    );
  }
  return (
    <form className="card pad col g16" onSubmit={submit} noValidate>
      <label className="f">Work email<input className="in" name="email" type="email" autoComplete="email" required placeholder="you@company.com" /></label>
      <label className="f">Your role
        <select className="in" name="role" defaultValue={ROLES[0]}>{ROLES.map((r) => <option key={r}>{r}</option>)}</select>
      </label>
      <label className="f">What AI feature are you building? <span className="hint">Optional</span>
        <textarea className="ta" name="building" rows={3} maxLength={300} placeholder="A support agent that issues refunds…" />
      </label>
      {err && <div className="notice bad" role="alert">{err}</div>}
      <button className="btn acc cb" disabled={state === "busy"}>{state === "busy" ? <span className="spin" /> : null}Join the waitlist</button>
      <p className="hint">Invites go out in batches. One-click unsubscribe in every email.</p>
    </form>
  );
}
