import Link from "next/link";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import AppShell from "@/components/AppShell";
import Icon from "@/components/Icon";
import Heatmap, { HeatLegend } from "@/components/Heatmap";
import { getUser } from "@/lib/auth";
import { getStreak, localDay } from "@/lib/activity";
import { getMeter } from "@/lib/gateway";
import { getProgress } from "@/lib/progress";
import { q, one } from "@/lib/db";
import { CATALOG } from "@/content/catalog";
import { availableCases } from "@/lib/cases";
import { isLimited, learnerCanOpen } from "@/lib/access";

export const metadata: Metadata = { title: "Home" };

function greeting(tz: string) {
  let h = 12;
  try { h = Number(new Intl.DateTimeFormat("en-GB", { hour: "numeric", hour12: false, timeZone: tz }).format(new Date())); } catch {}
  return h < 5 ? "Working late" : h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
}

export default async function Home() {
  const user = await getUser();
  if (!user) redirect("/signin?next=/home");
  if (user.is_guest) redirect("/cases/listing");
  const [streak, meter, prog, pos, reply, reviewsDue, daily, call] = await Promise.all([
    getStreak(user.id),
    getMeter(user.id),
    getProgress(user.id),
    one<{ href: string; label: string; updated_at: string }>(`select href, label, updated_at from positions where user_id=$1`, [user.id]),
    one<{ id: string; title: string; created_at: string }>(
      `select d.id, d.title, m.created_at from doubts d join doubt_messages m on m.doubt_id=d.id
       where d.user_id=$1 and m.author_id<>$1 order by m.created_at desc limit 1`, [user.id]),
    q<{ item_id: string }>(`select item_id from reviews where user_id=$1 and due_day <= $2::date order by due_day limit 5`, [user.id, localDay(user.timezone)]),
    one(`select 1 from daily_answers where user_id=$1 and day=$2`, [user.id, localDay(user.timezone)]),
    one<{ starts_at: string; topic: string }>(`select starts_at, topic from calls where user_id=$1 and status='booked' and starts_at>now() order by starts_at limit 1`, [user.id]),
  ]);
  const first = user.name.split(" ")[0] || "there";
  const built = new Set(availableCases());
  const inProgress = prog.cases.filter((c) => c.submitted.length > 0 && !c.done);
  const nextCase = CATALOG.find((c) => built.has(c.id) && (c.plan === "free" || user.plan === "pro") && !prog.cases.find((p) => p.id === c.id)?.done);
  const limited = isLimited(user.role, user.is_guest);
  const posOk = pos && (!limited || learnerCanOpen(pos.href)) ? pos : null;
  const resumeHref = posOk?.href ?? (limited ? "/play" : nextCase ? `/cases/${nextCase.id}` : "/cases");
  const resumeLabel = posOk?.label ?? (limited ? "Story mode · Ecomz search" : nextCase ? `${nextCase.title} · Station 1` : "Pick a case");
  const cur = inProgress[0] ?? prog.cases.find((c) => c.id === resumeHref.split("/")[2]);
  const pct = cur ? cur.submitted.length * 10 : 0;
  const fmtCall = call ? new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: user.timezone }).format(new Date(call.starts_at)) : "";

  return (
    <AppShell crumbs={[{ label: "Home" }]} user={user}>
      <div className="row wrap between" style={{ alignItems: "flex-end" }}>
        <div className="col g4">
          <h1>{greeting(user.timezone)}, {first}</h1>
          <p className="mut">{posOk ? <>You stopped at <b style={{ color: "var(--ink)" }}>{posOk.label}</b>.</> : limited ? "Your first story is waiting." : "Your first case is waiting. It takes about 15 minutes to see why the dashboard lies."}</p>
        </div>
        <Link className="btn alt" href={user.plan === "pro" ? "/account#billing" : "/pricing"}>{user.plan === "pro" ? "Manage plan" : "Upgrade to Pro"}</Link>
      </div>

      {streak.milestone && (
        <div className="notice good row" style={{ gap: 10 }}><span className="flame"><Icon name="flame" /></span><b>{streak.milestone}-day streak.</b> That's the habit forming. Keep going — one qualifying action a day.</div>
      )}

      <div className="row wrap" style={{ gap: 16, alignItems: "stretch" }}>
        <div className="card ink pad col g16" style={{ flex: "2 1 440px" }}>
          <span className="lbl">Resume</span>
          <div><h2 style={{ fontSize: 26 }}>{resumeLabel.split(" · ").slice(0, 2).join(" · ")}</h2><p className="mut" style={{ marginTop: 4 }}>{resumeLabel.split(" · ").slice(2).join(" · ") || "Pick up exactly where you left off — on any device."}</p></div>
          <div className="bar"><i className="live" style={{ width: `${Math.max(3, pct)}%` }} /></div>
          <div className="row wrap"><Link className="btn acc cb" href={resumeHref}>Resume <Icon name="arrow" size={16} /></Link><span className="mut small">{posOk ? `Saved ${new Date(posOk.updated_at).toLocaleString("en-GB", { timeZone: user.timezone, dateStyle: "medium", timeStyle: "short" })}` : ""}</span></div>
        </div>
        <Link href="/profile#activity" className="card pad col g8" style={{ flex: "1 1 220px" }}>
          <span className="lbl">Streak</span>
          <div className="row" style={{ gap: 8 }}><span className="flame"><Icon name="flame" size={28} /></span><span className="num-xl">{streak.current}</span><span className="mut">day{streak.current === 1 ? "" : "s"}</span></div>
          <span className="mut small">Longest {streak.longest} · {streak.freezesLeft} of {streak.freezesPerWeek} freeze{streak.freezesPerWeek === 1 ? "" : "s"} ready this week</span>
          {!streak.today && <span className="chip warn" style={{ alignSelf: "flex-start" }}>Today doesn't count yet</span>}
        </Link>
        <Link href="/account#tokens" className="card pad col g8" style={{ flex: "1 1 220px" }}>
          <span className="lbl">Tokens this month</span>
          <span className="num-xl">{meter.pct}%</span>
          <div className="bar"><i className={meter.pct >= 100 ? "bad" : meter.pct >= 80 ? "warn" : ""} style={{ width: `${Math.max(2, meter.pct)}%` }} /></div>
          <span className="mut small">{meter.left.toLocaleString()} of {meter.limit.toLocaleString()} left · resets {new Date(meter.resetsOn).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}</span>
        </Link>
      </div>

      <div className="card pad col g12" style={{ animation: "none" }} id="activity">
        <div className="row wrap between"><h3>Activity, last 52 weeks</h3><HeatLegend /></div>
        <div className="hm"><Heatmap heat={streak.heat} /></div>
        <span className="mut small">Qualifying actions: a submitted station, 10 labeled traces, a Daily Trace, a passed review, or a tutor question. Logging in alone doesn't count.</span>
      </div>

      <div className="grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", alignItems: "start" }}>
        <div className="card pad col g12" style={{ animation: "none" }}>
          <div className="row between"><h3>Five PM skills</h3><Link className="xs" href="/profile">Details</Link></div>
          {prog.skills.map((s) => (
            <div key={s.id} className="col g4">
              <div className="row between small"><span style={{ fontWeight: 500 }}>{s.name}</span><span className="mono mut xs">{s.level} · {s.pct}%</span></div>
              <div className="bar"><i style={{ width: `${Math.max(1, s.pct)}%` }} /></div>
            </div>
          ))}
          <span className="mut xs">Levels move only on submitted evidence, discounted until you have three pieces of it.</span>
        </div>
        <div className="col g16">
          {!limited && <>
          <div className="card pad col g8" style={{ animation: "none" }}>
            <div className="row between"><span className="lbl">Daily Trace · 2 min</span>{daily ? <span className="chip good">Done today</span> : <span className="pulse-dot" />}</div>
            <h3>{daily ? "Come back tomorrow for a new one." : "One real trace. Pass or fail?"}</h3>
            <p className="mut small">A fresh trace from a case you haven't seen, with instant feedback. Counts toward your streak.</p>
            <Link className={`btn ${daily ? "alt" : "acc"} sm`} href="/daily" style={{ alignSelf: "flex-start" }}>{daily ? "See today's answer" : "Do today's trace"}</Link>
          </div>
          <div className="card pad col g8" style={{ animation: "none" }}>
            <span className="lbl">Mentor</span>
            {reply ? (
              <><h4>Re: {reply.title}</h4><p className="mut small">Replied {new Date(reply.created_at).toLocaleDateString("en-GB")}. See the thread beside your work.</p><Link className="btn alt sm" style={{ alignSelf: "flex-start" }} href={`/doubts/${reply.id}`}>Open reply</Link></>
            ) : (
              <><h4>Stuck? Ask a mentor from any trace.</h4><p className="mut small">Your doubt carries its context — case, station, trace and your draft. Replies within 48 hours.</p><Link className="btn alt sm" style={{ alignSelf: "flex-start" }} href="/doubts/new">Ask a doubt</Link></>
            )}
            {call && <p className="small"><Icon name="calendar" size={14} /> Next call: <b>{fmtCall}</b> — {call.topic}</p>}
          </div>
          </>}
        </div>
        <div className="col g16">
          <div className="card pad col g8" style={{ animation: "none" }}>
            <span className="lbl">Reviews due</span>
            <h3>{reviewsDue.length ? `${reviewsDue.length} spaced review${reviewsDue.length > 1 ? "s" : ""} today` : "No reviews due"}</h3>
            <p className="mut small">Short recall checks on what you learned, spaced at 1, 3, 7 and 21 days so it sticks.</p>
            <Link className="btn alt sm" style={{ alignSelf: "flex-start" }} href="/learn">{reviewsDue.length ? "Review now" : "Browse Learn"}</Link>
          </div>
          {nextCase && !limited && (
            <Link href={`/cases/${nextCase.id}`} className="card pad col g8">
              <span className="lbl">Up next</span>
              <h3>{nextCase.title}</h3>
              <p className="mut small">{nextCase.tagline}</p>
              <span className="row wrap" style={{ gap: 6 }}><span className="chip">{nextCase.level}</span><span className={`chip ${nextCase.plan === "free" ? "free" : "pro"}`}>{nextCase.plan === "free" ? "Free" : "Pro"}</span></span>
            </Link>
          )}
        </div>
      </div>
    </AppShell>
  );
}
