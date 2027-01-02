import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { one, q } from "@/lib/db";
import { getUser } from "@/lib/auth";
import { getStreak } from "@/lib/activity";
import { getProgress } from "@/lib/progress";
import Heatmap, { HeatLegend } from "@/components/Heatmap";
import { SkillBars, BadgeGrid } from "@/components/profile/SkillsBadges";
import { PublicHeader, PublicFooter } from "@/components/public/PublicHeader";

type P = { params: Promise<{ handle: string }> };

async function load(handle: string) {
  return one<{ id: string; name: string; job_role: string | null; company: string | null; avatar_color: string; show_heatmap: boolean; public_portfolio: boolean; created_at: string }>(
    `select id, name, job_role, company, avatar_color, show_heatmap, public_portfolio, created_at from users where handle=$1 and not is_guest`, [handle]);
}

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const u = await load((await params).handle);
  return u?.public_portfolio ? { title: `${u.name} · AI evals portfolio` } : { title: "Portfolio" };
}

export default async function Portfolio({ params }: P) {
  const { handle } = await params;
  const u = await load(handle);
  const viewer = await getUser();
  if (!u || (!u.public_portfolio && viewer?.id !== u.id)) notFound();
  const [progress, streak, calls, protos, cert] = await Promise.all([
    getProgress(u.id),
    u.show_heatmap ? getStreak(u.id) : Promise.resolve(null),
    q<{ case_id: string; call: string | null }>(`select case_id, coalesce(submission->>'call', result->>'call') as call from station_work where user_id=$1 and station=10 and status='submitted'`, [u.id]),
    q<{ name: string; share_slug: string; updated_at: string }>(`select name, share_slug, updated_at from prototypes where user_id=$1 and share_slug is not null order by updated_at desc`, [u.id]),
    one<{ id: string; issued_at: string }>(`select id, issued_at from certificates where user_id=$1 order by issued_at desc limit 1`, [u.id]),
  ]);
  const done = progress.cases.filter((c) => c.done);
  const initials = u.name.split(/\s+/).map((s) => s[0]).join("").slice(0, 2).toUpperCase();
  return (
    <div style={{ background: "var(--paper)", minHeight: "100vh" }}>
      <PublicHeader />
      <main className="lp-wrap col g24" style={{ padding: "48px 20px 80px", maxWidth: 1000 }}>
        {!u.public_portfolio && <div className="notice warn">Only you can see this page. Turn on your public portfolio in <Link href="/profile">Profile</Link> to share it.</div>}
        <div className="row wrap" style={{ gap: 20 }}>
          <span className="avatar l soft" aria-hidden>{initials}</span>
          <div className="col g4">
            <span className="lbl">AI product evals portfolio</span>
            <h1>{u.name}</h1>
            <span className="mut">{[u.job_role, u.company].filter(Boolean).join(" · ")}</span>
          </div>
          {cert && <Link href={`/certificate/${cert.id}`} className="chip good" style={{ marginLeft: "auto", textDecoration: "none", height: 32 }}>Certified · verify</Link>}
        </div>
        <div className="grid g4c">
          {[["Cases finished", done.length], ["Stations submitted", progress.stationsSubmitted], ["Badges", progress.badges.filter((b) => b.earned).length], ["Longest streak", streak ? `${streak.longest} d` : "—"]].map(([l, v]) => (
            <div key={String(l)} className="card pad col g4"><span className="lbl">{l}</span><span className="num-l">{v}</span></div>
          ))}
        </div>
        <section className="card pad col g16"><h2 style={{ fontSize: 20 }}>Skills, from graded work</h2><SkillBars skills={progress.skills} /></section>
        <section className="card pad col g16">
          <h2 style={{ fontSize: 20 }}>Finished cases and ship calls</h2>
          {done.length === 0 ? <p className="mut">No finished cases yet.</p> : (
            <div className="tbl-wrap"><table><thead><tr><th>Case</th><th>Ship call</th><th className="num">Avg station score</th></tr></thead><tbody>
              {done.map((c) => {
                const call = calls.find((x) => x.case_id === c.id)?.call;
                const vals = Object.values(c.scores);
                return <tr key={c.id}><td>{c.title}</td><td>{call ? <span className={`chip ${call === "hold" ? "bad" : call === "canary" ? "warn" : "good"}`} style={{ textTransform: "capitalize" }}>{call}</span> : "—"}</td><td className="num">{vals.length ? Math.round((vals.reduce((a, b) => a + b, 0) / vals.length) * 100) + "%" : "—"}</td></tr>;
              })}
            </tbody></table></div>
          )}
        </section>
        {protos.length > 0 && (
          <section className="card pad col g16">
            <h2 style={{ fontSize: 20 }}>Prototypes built and evaluated</h2>
            <div className="grid g3">{protos.map((p) => <Link key={p.share_slug} href={`/p/${p.share_slug}`} className="card pad-s col g4"><b>{p.name}</b><span className="hint">Demo and eval report</span></Link>)}</div>
          </section>
        )}
        <section className="card pad col g16"><h2 style={{ fontSize: 20 }}>Badges</h2><BadgeGrid badges={progress.badges} /></section>
        {streak && (
          <section className="card pad col g16"><div className="row between wrap"><h2 style={{ fontSize: 20 }}>Practice, last 52 weeks</h2><HeatLegend /></div><div className="hm"><Heatmap heat={streak.heat} small /></div></section>
        )}
      </main>
      <PublicFooter />
    </div>
  );
}
