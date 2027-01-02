"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/client";

const ROLES = ["Consumer PM moving into AI", "AI PM", "AI engineer", "Career switcher", "Founder or student", "Team lead"];
const GOALS = [
  { id: "ship", t: "Evaluate an AI feature I'm shipping", d: "Start with the hero case and its ten stations." },
  { id: "portfolio", t: "Build a portfolio and certificate", d: "Finish cases end to end and publish your evidence." },
  { id: "build", t: "Prototype my own idea with Claude", d: "Go to Build Studio and evaluate what you build." },
  { id: "watch", t: "Watch an expert first", d: "Start with a solved case: predict, then reveal." },
];
const CONF = ["I've only heard of evals", "I know the words", "I've labeled some outputs", "I've built a judge", "I gate launches on evals"];

export default function WelcomeForm({ name, next, verified, email }: { name: string; next: string; verified: boolean; email: string }) {
  const [role, setRole] = useState(ROLES[0]);
  const [goal, setGoal] = useState("ship");
  const [conf, setConf] = useState(0);
  const [tz, setTz] = useState("UTC");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  useEffect(() => { try { setTz(Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC"); } catch {} }, []);

  async function go() {
    if (!conf) { setErr("Pick how confident you feel today. It's the baseline we measure your progress against."); return; }
    setBusy(true); setErr(null);
    try {
      const r = await api<{ redirect: string }>("/api/auth/welcome", { role, goal, timezone: tz, confidence: conf, next });
      window.location.assign(r.redirect);
    } catch (e: any) { setErr(e.message); setBusy(false); }
  }
  return (
    <div className="col g24">
      <div className="col g8">
        <span className="lbl">Welcome</span>
        <h1>Hi {name}. Three quick questions.</h1>
        <p className="mut">They set where you start. You can change all of it later.</p>
        {!verified && <p className="notice small">We sent a confirmation link to <b>{email}</b>. You can keep going meanwhile.</p>}
      </div>
      <fieldset className="card pad col g8" style={{ border: "1px solid var(--line)" }}>
        <legend className="b" style={{ padding: "0 6px" }}>1. Which describes you best?</legend>
        <div className="grid g3" style={{ gap: 8 }}>
          {ROLES.map((r) => <button type="button" key={r} className={`opt ${role === r ? "on" : ""}`} aria-pressed={role === r} onClick={() => setRole(r)}>{r}</button>)}
        </div>
      </fieldset>
      <fieldset className="card pad col g8" style={{ border: "1px solid var(--line)" }}>
        <legend className="b" style={{ padding: "0 6px" }}>2. What do you want first?</legend>
        <div className="grid g2" style={{ gap: 8 }}>
          {GOALS.map((g) => (
            <button type="button" key={g.id} className={`opt ${goal === g.id ? "on" : ""}`} aria-pressed={goal === g.id} onClick={() => setGoal(g.id)} style={{ flexDirection: "column", alignItems: "flex-start", gap: 2 }}>
              <span className="b">{g.t}</span><span className="mut xs">{g.d}</span>
            </button>
          ))}
        </div>
      </fieldset>
      <fieldset className="card pad col g8" style={{ border: "1px solid var(--line)" }}>
        <legend className="b" style={{ padding: "0 6px" }}>3. How confident are you to evaluate and ship an AI feature today?</legend>
        <div className="col g8">
          {CONF.map((c, i) => (
            <button type="button" key={c} className={`opt ${conf === i + 1 ? "on" : ""}`} aria-pressed={conf === i + 1} onClick={() => setConf(i + 1)}>
              <span className="mono b" style={{ width: 18 }}>{i + 1}</span>{c}
            </button>
          ))}
        </div>
        <p className="hint">We ask again after each case and 90 days after you finish. The goal is a rise of two points.</p>
      </fieldset>
      <div className="row wrap between">
        <span className="mut small">Timezone for your streak: <b className="mono">{tz}</b></span>
        <button className="btn acc cb" onClick={go} disabled={busy}>{busy ? <span className="spin" /> : null}Start learning</button>
      </div>
      {err && <div className="notice bad" role="alert">{err}</div>}
    </div>
  );
}
