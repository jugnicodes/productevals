import Link from "next/link";
import type { Metadata } from "next";
import AppShell from "@/components/AppShell";
import { getUser } from "@/lib/auth";
import { STORIES } from "@/content/play/stories";
import { CaseCard, PathCard, StepArt } from "./story-art";
import "./story.css";

export const metadata: Metadata = { title: "Story mode" };

// Public: every step of Ask Ecomz plays without an account.
export default async function StoryMode() {
  const user = await getUser();
  const story = STORIES[0];
  const steps = story.acts ?? [];
  const total = steps.reduce((t, a) => t + (a.minutes ?? 0), 0);
  return (
    <AppShell crumbs={[{ label: "Story mode" }]} user={user} flush>
      <div className="sm">
        <section className="sm-band sm-top">
          <div className="sm-head">
            <h1>Learn by doing: your first case study</h1>
            <p>Ecomz is a shopping site. Its AI reads what a shopper types and turns it into a search. One shopper typed “coach purse outlet brown leather crossbody”. The AI read <b>couch</b>.</p>
            <p className="sm-q">The dashboard says the AI is right <b>97.6%</b> of the time. Experts checked the same searches and found <b>67%</b>. Which number do you trust, and how would you prove it?</p>
            <div className="sm-lists">
              <div>
                <h3>What&apos;s inside</h3>
                <ul>
                  <li>30 real AI answers to read, field by field</li>
                  <li>500 searches already checked by experts</li>
                  <li>Four steps, about {Math.round(total / 60)} hours, in short sittings</li>
                </ul>
              </div>
              <div>
                <h3>What you&apos;ll learn</h3>
                <ul>
                  <li>Spot where an AI answer goes wrong</li>
                  <li>Turn mistakes into clear pass-or-fail metrics</li>
                  <li>Build an LLM judge and check it against experts</li>
                  <li>Make a launch call you can defend</li>
                </ul>
              </div>
            </div>
            <div className="sm-cta">
              <Link href={steps[0]?.href ?? "/play"} className="sm-btn">Start step 1<span className="sm-btn-ar" aria-hidden="true">→</span></Link>
              <span>No sign-up · progress saves as you go</span>
            </div>
          </div>
          <div className="sm-grid">
            <CaseCard />
            <PathCard steps={steps.map((a) => ({ n: a.n, name: a.name }))} />
          </div>
        </section>

        <section className="sm-band sm-gold">
          <div className="sm-head">
            <h2>The four steps</h2>
            <p>Each step teaches one part of an eval, then asks you to build it on real Ask Ecomz outputs.</p>
          </div>
          <div className="sm-grid">
            {steps.map((a) => (
              <Link key={a.n} href={a.href ?? "/play"} className={`sm-card sm-step t${a.n}`} aria-label={`Step ${a.n}: ${a.name}. ${a.sub ?? ""}`}>
                <div className="sm-meta"><span className="sm-num">Step {a.n}</span><span>About {a.minutes} min</span></div>
                <h3>{a.name}</h3>
                <p className="sm-sub">{a.sub}</p>
                <div className="sm-art"><StepArt n={a.n} /></div>
                <ul className="sm-does">{(a.does ?? []).map((d) => <li key={d}><span aria-hidden="true">✓</span>{d}</li>)}</ul>
                <div className="sm-why"><b>Why it matters:</b> {a.why}</div>
                <span className="sm-go">Play step {a.n} <span aria-hidden="true">→</span></span>
              </Link>
            ))}
          </div>
        </section>

        <section className="sm-band sm-blue">
          <div className="sm-head">
            <h2>What you take home</h2>
            <p>Every step ends with something you made, the way you would hand it to a team.</p>
          </div>
          <ol className="sm-outs">
            {steps.map((a) => (
              <li key={a.n}><span className="sm-num">Step {a.n}</span><b>{a.out}</b><small>{a.name}</small></li>
            ))}
          </ol>
        </section>

        <section className="sm-band sm-top sm-end">
          <div className="sm-head">
            <h2>Ready to read the first search?</h2>
            <p>Step 1 takes about {steps[0]?.minutes} minutes. No sign-up, and your progress saves as you go.</p>
          </div>
          <Link href={steps[0]?.href ?? "/play"} className="sm-btn">Start step 1<span className="sm-btn-ar" aria-hidden="true">→</span></Link>
        </section>
      </div>
    </AppShell>
  );
}
