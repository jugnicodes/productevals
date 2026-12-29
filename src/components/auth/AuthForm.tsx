"use client";
import { useState } from "react";
import Link from "next/link";
import { api } from "@/lib/client";

type Mode = "signin" | "signup" | "forgot" | "reset";

function OAuthButtons({ providers, next }: { providers: { google: boolean; github: boolean }; next: string }) {
  const btn = (p: "google" | "github", label: string, path: string) =>
    providers[p] ? (
      <a className="btn alt block" href={`/api/auth/oauth/${p}?next=${encodeURIComponent(next)}`}>
        <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d={path} fill="currentColor" /></svg>Continue with {label}
      </a>
    ) : (
      <span title="Not configured on this server: set the client id and secret in .env" style={{ display: "block" }}>
        <button className="btn alt block" disabled aria-disabled="true">
          <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d={path} fill="currentColor" /></svg>Continue with {label}
        </button>
      </span>
    );
  return (
    <div className="col g8">
      {btn("google", "Google", "M21.6 12.2c0-.7-.1-1.4-.2-2H12v3.8h5.4a4.6 4.6 0 01-2 3v2.5h3.2c1.9-1.7 3-4.3 3-7.3zM12 22c2.7 0 5-.9 6.6-2.4l-3.2-2.5c-.9.6-2 1-3.4 1-2.6 0-4.8-1.8-5.6-4.1H3.1v2.6A10 10 0 0012 22zM6.4 14c-.2-.6-.3-1.3-.3-2s.1-1.4.3-2V7.4H3.1A10 10 0 002 12c0 1.6.4 3.2 1.1 4.6zM12 5.9c1.5 0 2.8.5 3.8 1.5l2.9-2.9A10 10 0 003.1 7.4L6.4 10c.8-2.3 3-4.1 5.6-4.1z")}
      {btn("github", "GitHub", "M12 2a10 10 0 00-3.2 19.5c.5.1.7-.2.7-.5v-1.7c-2.8.6-3.4-1.3-3.4-1.3-.5-1.2-1.1-1.5-1.1-1.5-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.6 2.4 1.1 3 .9.1-.7.4-1.1.6-1.4-2.2-.3-4.6-1.1-4.6-5 0-1.1.4-2 1-2.7-.1-.3-.4-1.3.1-2.7 0 0 .8-.3 2.8 1a9.5 9.5 0 015 0c1.9-1.3 2.8-1 2.8-1 .5 1.4.2 2.4.1 2.7.6.7 1 1.6 1 2.7 0 3.9-2.3 4.7-4.6 4.9.4.3.7 1 .7 2v2.9c0 .3.2.6.7.5A10 10 0 0012 2z")}
      {!providers.google && !providers.github && <p className="hint">Google and GitHub sign-in appear once the server is configured.</p>}
    </div>
  );
}

export default function AuthForm({ mode, next = "/home", token, providers, error }: { mode: Mode; next?: string; token?: string; providers?: { google: boolean; github: boolean }; error?: string }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(error ?? null);
  const [field, setField] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    setBusy(true); setErr(null); setField(null);
    try {
      const path = { signin: "/api/auth/signin", signup: "/api/auth/signup", forgot: "/api/auth/forgot", reset: "/api/auth/reset" }[mode];
      const r = await api<{ redirect?: string }>(path, { ...f, next, token });
      if (mode === "forgot") { setDone(true); return; }
      window.location.assign(r.redirect ?? next);
    } catch (e: any) {
      setErr(e.message); setField(e.data?.field ?? null);
    } finally { setBusy(false); }
  }

  async function guest() {
    setBusy(true); setErr(null);
    try {
      const r = await api<{ redirect?: string }>("/api/auth/guest", { next });
      window.location.assign(r.redirect ?? next);
    } catch (e: any) { setErr(e.message); setBusy(false); }
  }

  if (mode === "forgot" && done) {
    return (
      <div className="col g16" role="status">
        <h1 style={{ fontSize: 28 }}>Check your email</h1>
        <p className="mut">If that address has an account, a reset link is on its way. It works for one hour.</p>
        {process.env.NODE_ENV !== "production" && <p className="notice small">Running locally: emails land in the <Link href="/dev/mail">dev mailbox</Link>.</p>}
        <Link href="/signin" className="btn alt">Back to sign in</Link>
      </div>
    );
  }

  const title = { signin: "Welcome back", signup: "Create your account", forgot: "Reset your password", reset: "Choose a new password" }[mode];
  const sub = {
    signin: "Sign in to pick up at the exact trace you left.",
    signup: "Free forever for four complete cases. No card needed.",
    forgot: "We'll email you a link to choose a new one.",
    reset: "At least 8 characters. You'll be signed in afterwards.",
  }[mode];
  return (
    <div className="col g16">
      {(mode === "signin" || mode === "signup") && (
        <nav className="tabs" aria-label="Account">
          <Link aria-current={mode === "signin" ? "page" : undefined} className={mode === "signin" ? "on" : ""} href={`/signin?next=${encodeURIComponent(next)}`}>Sign in</Link>
          <Link aria-current={mode === "signup" ? "page" : undefined} className={mode === "signup" ? "on" : ""} href={`/signup?next=${encodeURIComponent(next)}`}>Create account</Link>
        </nav>
      )}
      <div className="col g4">
        <h1 style={{ fontSize: 30 }}>{title}</h1>
        <p className="mut">{sub}</p>
      </div>
      {mode === "signin" && (
        <div className="col g8">
          <button type="button" className="btn acc block" onClick={guest} disabled={busy}>{busy ? <span className="spin" /> : null}Join as a guest</button>
          <p className="hint" style={{ textAlign: "center" }}>No sign-in needed. You'll use the shared demo account.</p>
          <div className="row mut xs" style={{ gap: 10 }}><hr className="divider grow" /> or sign in <hr className="divider grow" /></div>
        </div>
      )}
      {(mode === "signin" || mode === "signup") && providers && (
        <>
          <OAuthButtons providers={providers} next={next} />
          <div className="row mut xs" style={{ gap: 10 }}><hr className="divider grow" /> or with email <hr className="divider grow" /></div>
        </>
      )}
      <form className="col g16" onSubmit={submit} noValidate>
        {mode === "signup" && (
          <label className="f">Your name
            <input className="in" name="name" autoComplete="name" required aria-invalid={field === "name"} />
          </label>
        )}
        {mode !== "reset" && (
          <label className="f">Email
            <input className="in" name="email" type="email" autoComplete="email" required aria-invalid={field === "email"} />
          </label>
        )}
        {mode !== "forgot" && (
          <label className="f">
            <span className="row between">{mode === "reset" ? "New password" : "Password"}{mode === "signin" && <Link href="/forgot" className="xs">Forgot password?</Link>}</span>
            <input className="in" name="password" type="password" autoComplete={mode === "signin" ? "current-password" : "new-password"} required minLength={8} aria-invalid={field === "password"} />
            {mode !== "signin" && <span className="hint">At least 8 characters.</span>}
          </label>
        )}
        {err && <div className="notice bad" role="alert">{err}</div>}
        <button className="btn acc block" disabled={busy}>{busy ? <span className="spin" /> : null}{{ signin: "Sign in", signup: "Create account", forgot: "Email me a link", reset: "Save and sign in" }[mode]}</button>
      </form>
      {mode === "signup" && <p className="hint">By creating an account you agree to the <Link href="/terms">terms</Link> and <Link href="/privacy">privacy notice</Link>. A verification email arrives in under a minute.</p>}
      {mode === "signin" && <p className="small mut">New here? <Link href={`/signup?next=${encodeURIComponent(next)}`}>Create an account</Link> or <Link href="/cases/listing/s/1">try the first station</Link> without one.</p>}
    </div>
  );
}
