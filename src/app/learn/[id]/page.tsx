import { sectionOff } from "@/lib/access";
import Link from "next/link";
import { notFound } from "next/navigation";
import AppShell from "@/components/AppShell";
import Icon from "@/components/Icon";
import { getUser } from "@/lib/auth";
import { one } from "@/lib/db";
import { LEARN, learnById } from "@/content/learn";
import { caseMeta, SKILLS } from "@/content/catalog";
import { GLOSSARY } from "@/content/glossary";
import Quiz from "./Quiz";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return { title: learnById(id)?.title ?? "Learn" };
}

export default async function LearnModulePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const m = learnById(id);
  if (!m) notFound();
  const user = await getUser();
  const c = m.unlockAfter ? caseMeta(m.unlockAfter.caseId) : undefined;
  const hit = user && m.unlockAfter ? await one(`select 1 from station_work where user_id=$1 and case_id=$2 and station>=$3 and status='submitted'`, [user.id, m.unlockAfter.caseId, m.unlockAfter.station]) : null;
  const rv = user ? await one<{ due_day: string | Date; streak: number }>(`select due_day, streak from reviews where user_id=$1 and item_id=$2`, [user.id, `learn:${m.id}`]) : null;
  const idx = LEARN.findIndex((x) => x.id === m.id);
  const next = LEARN[idx + 1];
  const terms = GLOSSARY.filter((g) => g.learn === m.id);
  return (
    <AppShell user={user} crumbs={[{ label: "Learn", href: "/learn" }, { label: m.title }]}>
      <article className="col g24" style={{ maxWidth: 780 }}>
        <header className="col g8">
          <span className="lbl">{SKILLS[m.skill]?.name} · {m.minutes} min</span>
          <h1>{m.title}</h1>
          <p className="mut" style={{ fontSize: 16 }}>{m.summary}</p>
          {m.unlockAfter && c && (
            <div className={`notice ${hit ? "good" : ""} small row`} style={{ gap: 10 }}>
              <Icon name={hit ? "check" : "flask"} size={16} />
              {hit ? <span>You've reached this moment: {c.title}, Station {m.unlockAfter.station}, {m.unlockAfter.moment}.</span>
                : <span>This comes up in {sectionOff("/cases", user?.role) ? <b>{c.title}</b> : <Link href={`/cases/${c.id}`}>{c.title}</Link>}, Station {m.unlockAfter.station}, {m.unlockAfter.moment}. Reading it first is fine; it lands harder after you've hit the failure yourself.</span>}
            </div>
          )}
        </header>
        {m.body.map((s, i) => (
          <section key={i} className="col g8">
            <h2 style={{ fontSize: 21 }}>{s.h}</h2>
            {s.p?.map((p, j) => <p key={j} style={{ fontSize: 15, lineHeight: 1.65 }}>{p}</p>)}
            {s.bullets && <ul style={{ margin: 0, paddingLeft: 20, display: "grid", gap: 6, fontSize: 15, lineHeight: 1.6 }}>{s.bullets.map((b) => <li key={b}>{b}</li>)}</ul>}
            {s.example && <div className="col g4"><span className="lbl">{s.example.title}</span><pre className="code" style={{ margin: 0 }}>{s.example.body}</pre></div>}
          </section>
        ))}
        {terms.length > 0 && (
          <section className="panel col g8" style={{ padding: 16 }}>
            <span className="lbl">Terms</span>
            {terms.map((t) => <p key={t.term} className="small"><b>{t.term}.</b> {t.def}</p>)}
          </section>
        )}
        <section id="check" className="card pad col g16" style={{ borderColor: "var(--ink)" }}>
          <div className="row between wrap"><h3>Check yourself</h3>{rv && <span className="chip good">Passed {rv.streak}× · next review {(typeof rv.due_day === "string" ? rv.due_day : rv.due_day.toISOString()).slice(0, 10)}</span>}</div>
          <Quiz id={m.id} questions={m.quiz.map((x) => ({ q: x.q, options: x.options }))} />
        </section>
        {next && <Link href={`/learn/${next.id}`} className="card pad row between"><span><span className="lbl">Next</span><br /><b>{next.title}</b></span><Icon name="arrow" /></Link>}
      </article>
    </AppShell>
  );
}
