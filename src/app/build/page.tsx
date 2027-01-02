import Link from "next/link";
import AppShell from "@/components/AppShell";
import Icon from "@/components/Icon";
import { getUser } from "@/lib/auth";
import { q } from "@/lib/db";
import { entitlements } from "@/lib/plans";
import { DATASET_CARDS } from "@/content/datasets";
import "./home.css";

export const metadata = { title: "Build Studio" };

export default async function BuildHome() {
  const user = await getUser();
  const pro = !!user && !user.is_guest && (entitlements(user.plan).buildStudio || user.role !== "learner");
  const protos = pro
    ? await q<any>(
        `select p.*, (select max(version) from prototype_versions v where v.prototype_id=p.id) as version,
                (select count(*)::int from proto_inputs i where i.prototype_id=p.id) as inputs,
                (select count(*)::int from runs r where r.prototype_id=p.id and r.status='done') as runs,
                (select count(*)::int from run_outputs o join runs r on r.id=o.run_id where r.prototype_id=p.id and o.verdict is not null) as labeled,
                (select count(*)::int from run_outputs o join runs r on r.id=o.run_id where r.prototype_id=p.id and o.verdict='fail') as fails
           from prototypes p where p.user_id=$1 order by p.updated_at desc`,
        [user!.id],
      )
    : [];
  const starters = DATASET_CARDS.flatMap((d) => d.ideas.slice(0, 1).map((i) => ({ ...i, dataset: d.id, dname: d.name })));

  return (
    <AppShell user={user} crumbs={[{ label: "Build Studio" }]}>
      <div className="row wrap between" style={{ alignItems: "flex-end" }}>
        <div className="col g8">
          <span className="lbl">Capstone · build your own with Claude</span>
          <h1>Build Studio</h1>
          <p className="mut" style={{ maxWidth: 680 }}>Turn your own idea into a working Claude prototype, run it on 50–200 messy inputs, and evaluate it with the same ten-station method you practiced in the labs. There are no planted answers here: your labels are the ground truth.</p>
        </div>
        {pro && <Link href="/build/new" className="btn acc cb"><Icon name="plus" size={15} />New prototype</Link>}
      </div>

      {!pro && <LockedPreview signedIn={!!user && !user.is_guest} />}

      {pro && (
        <>
          <section className="col g16">
            <h3>Your prototypes</h3>
            {protos.length === 0 ? (
              <div className="empty">
                <p style={{ marginBottom: 12 }}>No prototypes yet. Start from your own idea, or from one of the open datasets below.</p>
                <Link href="/build/new" className="btn acc">Start a prototype</Link>
              </div>
            ) : (
              <div className="bh-protos">
                {protos.map((p: any) => {
                  const rate = p.labeled > 0 ? Math.round((p.fails / p.labeled) * 100) : null;
                  return (
                    <Link key={p.id} href={`/build/${p.id}`} className="card bh-proto">
                      <div className="bh-proto-main">
                        <div className="bh-proto-top">
                          <h3>{p.name}</h3>
                          {p.capstone_status && <span className={`bh-pill ${p.capstone_status === "passed" ? "ok" : ""}`}>Capstone {p.capstone_status}</span>}
                        </div>
                        {p.idea?.description && <p>{p.idea.description}</p>}
                        <span className="bh-sub">{p.version ? `Version ${p.version}` : "Draft"} · updated {new Date(p.updated_at).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}</span>
                      </div>
                      <dl className="bh-proto-stats">
                        <div><dt>Inputs</dt><dd>{p.inputs}</dd></div>
                        <div><dt>Runs</dt><dd>{p.runs}</dd></div>
                        <div><dt>Labeled</dt><dd>{p.labeled}</dd></div>
                        <div><dt>Fail rate</dt><dd className={rate !== null && rate > 0 ? "bad" : ""}>{rate === null ? "–" : `${rate}%`}</dd>
                          {rate !== null && <span className="bh-bar"><i style={{ width: `${Math.max(3, rate)}%` }} /></span>}</div>
                      </dl>
                      <span className="bh-arrow" aria-hidden><Icon name="arrow" size={16} /></span>
                    </Link>
                  );
                })}
              </div>
            )}
          </section>
          <section className="col g16">
            <div className="row between wrap"><h3>Start from real data</h3><Link href="/resources" className="small">All datasets</Link></div>
            <div className="grid g3">
              {starters.map((s) => (
                <Link key={s.dataset} href={`/build/new?dataset=${s.dataset}&name=${encodeURIComponent(s.name)}&idea=${encodeURIComponent(s.idea)}`} className="card bh-card">
                  <span className="bh-eyebrow">{s.dname}</span>
                  <b className="bh-name">{s.name}</b>
                  <p>{s.idea}</p>
                  <span className="bh-arrow" aria-hidden><Icon name="arrow" size={15} /></span>
                </Link>
              ))}
            </div>
          </section>
        </>
      )}
    </AppShell>
  );
}

function LockedPreview({ signedIn }: { signedIn: boolean }) {
  const steps = ["Describe", "Build", "Inputs", "Run", "Evaluate", "Iterate"];
  return (
    <div className="grid" style={{ gridTemplateColumns: "minmax(0,1.5fr) minmax(280px,1fr)" }}>
      <div className="card bh-sample">
        <div>
          <div className="bh-eyebrow"><b>Sample prototype</b><span className="sep" /><span>v3</span><span className="sep" /><span>Money domain, human review before publish</span></div>
          <h2 className="bh-title">Resale listing helper</h2>
        </div>
        <ol className="bh-steps" aria-label="Progress: step 5 of 6, Evaluate">
          {steps.map((t, i) => <li key={t} className={i === 4 ? "on" : i > 4 ? "todo" : ""}>{t}</li>)}
        </ol>
        <div>
          <div className="bh-k">System prompt</div>
          <pre className="bh-prompt">{`You write marketplace listings for used items from a seller photo. Never invent a material, edition or condition grade. If the photo is dim, lower the grade and say why. Any price over $100 needs seller confirmation before publish.`}</pre>
        </div>
        <div>
          <div className="bh-k">v2 → v3 on 120 inputs</div>
          <div className="bh-stats">
            <div><div className="bh-num"><small>71% →</small>88%</div><span>pass rate</span></div>
            <div><div className="bh-num" style={{ color: "var(--ok)" }}>23</div><span>failures fixed</span></div>
            <div><div className="bh-num" style={{ color: "var(--bad)" }}>3</div><span>regressed, all dim photos</span></div>
          </div>
        </div>
        <p className="bh-foot">Judge recall on real failures: 82% (CI 66–92%)</p>
      </div>
      <div className="card bh-pro">
        <span className="bh-badge"><Icon name="lock" size={11} /> Pro</span>
        <h3>Build Studio is part of Pro</h3>
        <ul className="bh-list">
          {["Claude drafts your system prompt, schema and tools", "50–200 generated test inputs, or upload a CSV", "Run, label, build a judge and calibrate it", "Compare versions and catch regressions per slice", "Shareable demo link, eval report and capstone review", "About $6 of model spend a month, shown as tokens"].map((t) => (
            <li key={t}><Icon name="check" size={14} />{t}</li>
          ))}
        </ul>
        <Link href={signedIn ? "/pricing" : "/signup?next=/pricing"} className="btn acc">See Pro · 7-day free trial</Link>
        <p className="xs mut" style={{ margin: 0 }}>Free keeps all four free case labs, the tutor, Daily Trace and every dataset.</p>
      </div>
    </div>
  );
}
