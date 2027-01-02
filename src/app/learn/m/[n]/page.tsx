import { sectionOff } from "@/lib/access";
import Link from "next/link";
import { notFound } from "next/navigation";
import AppShell from "@/components/AppShell";
import Icon from "@/components/Icon";
import { getUser } from "@/lib/auth";
import { one } from "@/lib/db";
import { COURSE_META, courseDoc, courseDocs, courseExtra, loadTutorState, publicQ } from "@/lib/course";
import { STAGES } from "@/content/course/types";
import Md, { inline } from "@/components/learn/Md";
import Tutor, { type TutorState } from "@/components/learn/Tutor";
import Quiz from "@/app/learn/[id]/Quiz";
import "@/components/learn/course.css";
import "@/components/learn/course-page.css";

export async function generateMetadata({ params }: { params: Promise<{ n: string }> }) {
  const { n } = await params;
  const d = courseDoc(Number(n));
  return { title: d ? `Module ${d.n}: ${d.title}` : "Learn" };
}

async function loadDiagram(n: number) {
  try { return (await import(`@/components/learn/diagrams/D${n}.tsx`)).default as () => React.ReactElement; } catch { return null; }
}

export default async function CourseModulePage({ params }: { params: Promise<{ n: string }> }) {
  const { n: raw } = await params;
  const n = Number(raw);
  const doc = courseDoc(n);
  if (!doc) notFound();
  const [x, Fig, user] = await Promise.all([courseExtra(n), loadDiagram(n), getUser()]);
  const meta = COURSE_META[n - 1];
  const stage = STAGES.find((s) => s.id === meta.stage)!;
  const all = courseDocs();
  const prev = all.find((d) => d.n === n - 1);
  const next = all.find((d) => d.n === n + 1);
  const state = user ? ((await loadTutorState(user.id, n)) as TutorState | null) : null;
  const rv = user ? await one<{ due_day: string | Date; streak: number }>(`select due_day, streak from reviews where user_id=$1 and item_id=$2`, [user.id, `learn:m${n}`]) : null;
  const levels = state?.levels ? Object.values(state.levels) : [];
  const mastery = levels.length ? Math.round((levels.reduce((a, b) => a + Math.min(b, 4), 0) / (levels.length * 4)) * 100) : 0;

  return (
    <AppShell user={user} crumbs={[{ label: "Learn", href: "/learn" }, { label: `Module ${n}` }]}>
      <div className="cm" style={{ "--stage": stage.color } as React.CSSProperties}>
        <header className="cm-hero">
          <div className="cm-hero-top">
            <span className="cm-num">{String(n).padStart(2, "0")}</span>
            <div className="col g8" style={{ minWidth: 0 }}>
              <div className="row wrap g8">
                <span className="cm-stage">{stage.name}</span>
                <span className="lbl">{meta.skill}</span>
                {x && <span className="lbl">{x.minutes} min read</span>}
              </div>
              <h1 className="cm-title">{doc.title}</h1>
            </div>
          </div>
          <p className="cm-lead">{inline(doc.lead)}</p>
          <div className="cm-progress">
            <span><b>{mastery}%</b> mastered</span>
            <span className="cm-pbar"><i style={{ width: `${mastery}%` }} /></span>
            {rv ? <span className="chip good">Check passed · next review {(typeof rv.due_day === "string" ? rv.due_day : rv.due_day.toISOString()).slice(0, 10)}</span> : <span className="chip">Check not taken</span>}
            <a className="btn alt sm" href="#tutor">Tutor me</a>
          </div>
        </header>

        <section id="glance" className="cm-sec cm-glance">
          <span className="lbl">At a glance</span>
          {Fig ? <Fig /> : doc.figure && <div className="dg"><b>{doc.figure.title}</b><div className="dg-cap">{doc.figure.caption}</div></div>}
        </section>

        <div className="cm-grid">
          <nav className="cm-toc" aria-label="On this page">
            <span className="lbl">On this page</span>
            <a href="#glance">At a glance</a>
            {doc.sections.map((s, i) => <a key={i} href={`#s${i}`}><span className="mono">{s.num || "·"}</span>{s.title}</a>)}
            <a href="#takeaways">Key takeaways</a>
            <a href="#check">Check yourself</a>
            <a href="#tutor">Tutor me on this module</a>
            <a href="#lab">In the lab</a>
          </nav>

          <article className="cm-body">
            {doc.sections.map((s, i) => (
              <section key={i} id={`s${i}`} className="cm-sec">
                <h2 className="cm-h2">{s.num && <span className="cm-snum">{s.num}</span>}{s.title}</h2>
                <Md text={s.md} />
              </section>
            ))}

            <section id="takeaways" className="cm-sec cm-take">
              <h2 className="cm-h2">Key takeaways</h2>
              <ol className="cm-tl">{doc.takeaways.map((t, i) => <li key={i} style={{ "--i": i } as React.CSSProperties}><span>{i + 1}</span><p>{inline(t)}</p></li>)}</ol>
              {doc.principle && <blockquote className="cm-principle"><span className="lbl">The central principle</span><p>{inline(doc.principle)}</p></blockquote>}
            </section>

            {x && (
              <section id="check" className="cm-sec card pad col g16" style={{ borderColor: "var(--ink)" }}>
                <div className="row between wrap"><h2 className="cm-h2" style={{ margin: 0 }}>Check yourself</h2><span className="xs mut">Pass 4 of 5 to schedule reviews in 1, 3, 7 and 21 days</span></div>
                <Quiz id={`m${n}`} questions={x.quiz.map((qq) => ({ q: qq.q, options: qq.options }))} />
              </section>
            )}

            <section id="tutor" className="cm-sec">
              <div className="row between wrap g8">
                <h2 className="cm-h2" style={{ margin: 0 }}>Tutor me on this module</h2>
                {x && <span className="xs mut">Practices: {x.subskills.map((s) => s.name).join(" · ")}</span>}
              </div>
              {x ? (
                <div className="card tu-card">
                  <Tutor n={n} subs={x.subskills} diagnostic={x.diagnostic.map(publicQ)} bank={x.bank.map(publicQ)} edge={publicQ(x.edge)} teachBack={publicQ(x.teachBack)} initial={state} />
                </div>
              ) : <div className="notice small">The tutor for this module is being prepared.</div>}
            </section>

            <section id="lab" className="cm-sec cm-lab">
              <div className="row g8"><Icon name="flask" /><h2 className="cm-h2" style={{ margin: 0 }}>In the lab</h2></div>
              <Md text={doc.inLab} />
              {x && (
                <div className="cm-cards">
                  {x.cards.map((c, i) => (
                    <div key={i} className="cm-concept" style={{ "--i": i } as React.CSSProperties}>
                      <span className="lbl">Concept card</span>
                      <b>{c.title}</b>
                      <p className="small">{c.body}</p>
                    </div>
                  ))}
                </div>
              )}
              <div className="row wrap g8">{!sectionOff("/cases", user?.role) && <Link className="btn" href="/cases/listing">Open Photo-to-Listing</Link>}<span className="xs mut">Practised in: {meta.lab}</span></div>
            </section>

            <nav className="cm-pn" aria-label="Modules">
              {prev ? <Link href={`/learn/m/${prev.n}`} className="card pad-s col g4"><span className="lbl">Previous · Module {prev.n}</span><b>{prev.title}</b></Link> : <span />}
              {next ? <Link href={`/learn/m/${next.n}`} className="card pad-s col g4" style={{ textAlign: "right" }}><span className="lbl">Next · Module {next.n}</span><b>{next.title}</b></Link> : <span />}
            </nav>
          </article>
        </div>
      </div>
    </AppShell>
  );
}
