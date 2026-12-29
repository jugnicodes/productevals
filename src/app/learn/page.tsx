import Link from "next/link";
import AppShell from "@/components/AppShell";
import Icon from "@/components/Icon";
import { getUser } from "@/lib/auth";
import { q } from "@/lib/db";
import { LEARN } from "@/content/learn";
import { SKILLS, caseMeta, STATIONS } from "@/content/catalog";
import { COURSE_META, courseDocs, courseExtra, allTutorStates } from "@/lib/course";
import { STAGES } from "@/content/course/types";
import "@/components/learn/course-page.css";
import "@/components/learn/learn-home.css";

export const metadata = { title: "Learn" };

export default async function LearnHome() {
  const user = await getUser();
  const reviews = user ? await q<{ item_id: string; due_day: string | Date; streak: number }>(`select item_id, due_day, streak from reviews where user_id=$1 and item_id like 'learn:%'`, [user.id]) : [];
  const subs = user ? await q<{ case_id: string; station: number }>(`select case_id, station from station_work where user_id=$1 and status='submitted'`, [user.id]) : [];
  const today = new Date().toISOString().slice(0, 10);
  const rv = new Map(reviews.map((r) => [r.item_id.slice(6), { due: (typeof r.due_day === "string" ? r.due_day : r.due_day.toISOString()).slice(0, 10), streak: r.streak }]));
  const due = LEARN.filter((m) => rv.get(m.id) && rv.get(m.id)!.due <= today);
  const docs = courseDocs();
  const extras = await Promise.all(docs.map((d) => courseExtra(d.n)));
  const states = user ? await allTutorStates(user.id) : new Map<number, any>();
  const mods = docs.map((d, i) => {
    const st = states.get(d.n);
    const lv: number[] = st?.levels ? Object.values(st.levels) : [];
    const mastery = lv.length ? Math.round((lv.reduce((a, b) => a + Math.min(b, 4), 0) / (lv.length * 4)) * 100) : 0;
    const r = rv.get(`m${d.n}`);
    const tutorDue = st?.reviews ? Object.values(st.reviews as Record<string, { due: string; last?: string }>).some((x) => x.due <= today && x.last !== today) : false;
    return { d, meta: COURSE_META[i], minutes: extras[i]?.minutes, mastery, started: !!st && st.phase !== "idle", passed: !!r, quizDue: !!r && r.due <= today, tutorDue };
  });
  const courseDue = mods.filter((m) => m.quizDue || m.tutorDue);
  const overall = Math.round(mods.reduce((a, m) => a + m.mastery, 0) / mods.length);
  const nextUp = mods.find((m) => m.mastery < 100) ?? mods[0];
  return (
    <AppShell user={user} crumbs={[{ label: "Learn" }]}>
      <header className="lh-hero">
        <div className="col g8" style={{ maxWidth: 720 }}>
          <span className="lbl">The course · 13 modules · eight stages, then apply</span>
          <h1>Learn</h1>
          <p className="mut" style={{ fontSize: 15.5, lineHeight: 1.6 }}>Thirteen modules take you from what an evaluation is to running one on a real launch. Every page opens with an animated infographic and ends with a quiz, a Socratic tutor and a lab mission. The tutor diagnoses first, asks one question at a time, and raises your level only on evidence.</p>
        </div>
        <div className="lh-ring" style={{ "--p": overall } as React.CSSProperties}>
          <svg viewBox="0 0 120 120" aria-hidden><circle cx="60" cy="60" r="50" className="bg" /><circle cx="60" cy="60" r="50" className="fg" pathLength={100} /></svg>
          <div><b>{overall}%</b><span className="xs mut">mastered</span></div>
        </div>
      </header>
      {(courseDue.length > 0 || due.length > 0) && (
        <div className="card pad row wrap between lh-due">
          <div className="row"><Icon name="refresh" /><div><b>{courseDue.length + due.length} review{courseDue.length + due.length > 1 ? "s" : ""} due today</b><div className="small mut">{[...courseDue.map((m) => `Module ${m.d.n}`), ...due.map((m) => m.title)].join(" · ")}</div></div></div>
          <Link className="btn acc" href={courseDue[0] ? `/learn/m/${courseDue[0].d.n}#${courseDue[0].tutorDue ? "tutor" : "check"}` : `/learn/${due[0].id}#check`}>Start review</Link>
        </div>
      )}
      <section className="lh-journey" aria-label="The learning journey">
        <div className="lh-track" aria-hidden><i /></div>
        {STAGES.map((stg, si) => {
          const ms = mods.filter((m) => m.meta.stage === stg.id);
          return (
            <div key={stg.id} className="lh-stage" style={{ "--stage": stg.color, "--i": si } as React.CSSProperties}>
              <div className="lh-stage-h"><span className="lh-dot" /><span className="lh-sname">{si < 8 ? `${si + 1} · ` : ""}{stg.name}</span></div>
              {ms.map((m) => (
                <Link key={m.d.n} href={`/learn/m/${m.d.n}`} className={`lh-mod ${m.d.n === nextUp.d.n ? "next" : ""}`}>
                  <span className="row between"><span className="lh-n">{String(m.d.n).padStart(2, "0")}</span>{m.passed ? <span className={`chip ${m.quizDue ? "warn" : "good"}`}>{m.quizDue ? "Review due" : "Check passed"}</span> : m.d.n === nextUp.d.n ? <span className="chip ok">Up next</span> : null}</span>
                  <b>{m.d.title}</b>
                  <span className="xs mut">{m.meta.skill}{m.minutes ? ` · ${m.minutes} min` : ""}</span>
                  <span className="lh-mbar"><i style={{ width: `${m.mastery}%` }} /></span>
                  <span className="xs mut">{m.started ? `${m.mastery}% mastered` : "Not started"}{m.tutorDue ? " · tutor review due" : ""}</span>
                </Link>
              ))}
            </div>
          );
        })}
      </section>
      <section className="lh-shape">
        <span className="lbl">Every module page</span>
        <div className="lh-steps">
          {["Lead", "At a glance", "Sections", "Key takeaways", "Check yourself", "Tutor me", "In the lab"].map((t, i) => <span key={t} style={{ "--i": i } as React.CSSProperties}><b>{i + 1}</b>{t}</span>)}
        </div>
      </section>
      <div className="col g8" style={{ marginTop: 8 }}>
        <span className="lbl">Quick reads</span>
        <h2>Short reads tied to lab moments</h2>
        <p className="mut" style={{ maxWidth: 700 }}>Short modules, each tied to the station moment where you'll need it. Read one when a lab sends you here, or browse. Pass the check at the end to schedule spaced reviews in 1, 3, 7 and 21 days.</p>
      </div>
      {SKILLS.map((s) => {
        const mods = LEARN.filter((m) => m.skill === s.id);
        if (!mods.length) return null;
        return (
          <section key={s.id} className="col g16">
            <div className="row between wrap"><h3>{s.name}</h3><span className="xs mut mono">Stations {s.stations.join(", ")}</span></div>
            <div className="grid g3">
              {mods.map((m) => {
                const r = rv.get(m.id);
                const unlocked = m.unlockAfter && subs.some((x) => x.case_id === m.unlockAfter!.caseId && x.station >= m.unlockAfter!.station);
                return (
                  <Link key={m.id} href={`/learn/${m.id}`} className="card pad col g8">
                    <div className="row between"><span className="mono xs mut">{m.minutes} min</span>{r ? <span className={`chip ${r.due <= today ? "warn" : "good"}`}>{r.due <= today ? "Review due" : `Passed · next ${r.due.slice(5)}`}</span> : unlocked ? <span className="chip ok">Unlocked</span> : null}</div>
                    <b style={{ fontSize: 16 }}>{m.title}</b>
                    <span className="small mut">{m.summary}</span>
                    {m.unlockAfter && <span className="xs mut" style={{ marginTop: "auto" }}>Comes up in {caseMeta(m.unlockAfter.caseId)?.title}, Station {m.unlockAfter.station} · {STATIONS[m.unlockAfter.station - 1]?.short}</span>}
                  </Link>
                );
              })}
            </div>
          </section>
        );
      })}
    </AppShell>
  );
}
