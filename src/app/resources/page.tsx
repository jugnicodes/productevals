import { sectionOff } from "@/lib/access";
import Link from "next/link";
import AppShell from "@/components/AppShell";
import Icon from "@/components/Icon";
import { getUser } from "@/lib/auth";
import { q } from "@/lib/db";
import { entitlements } from "@/lib/plans";
import { allDatasets } from "@/lib/datasets";
import { JUDGES } from "@/content/judges";
import { TEMPLATES } from "@/content/templates";
import { GLOSSARY } from "@/content/glossary";
import { LEARN } from "@/content/learn";
import { CopyButton, DownloadButton, UseJudge, GlossarySearch } from "./ResourceClient";
import "./resources.css";

export const metadata = { title: "Resources" };
const TABS = [
  { id: "datasets", label: "Datasets" },
  { id: "judges", label: "Judges" },
  { id: "templates", label: "Templates" },
  { id: "glossary", label: "Glossary" },
];

const LicenseChip = ({ c }: { c: "yes" | "share-alike" | "no" }) =>
  c === "yes" ? <span className="chip good">Commercial use OK</span> : c === "share-alike" ? <span className="chip warn">Share-alike</span> : <span className="chip bad">Not for commercial use</span>;

export default async function Resources({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const { tab: t } = await searchParams;
  const tab = TABS.find((x) => x.id === t)?.id ?? "datasets";
  const user = await getUser();
  const pro = !!user && (entitlements(user.plan).buildStudio || user.role !== "learner");
  const protos = user && !user.is_guest ? await q<{ id: string; name: string }>(`select id, name from prototypes where user_id=$1 order by updated_at desc`, [user.id]) : [];
  const datasets = tab === "datasets" ? allDatasets() : [];

  return (
    <AppShell user={user} crumbs={[{ label: "Resources" }]}>
      <div className="col g8">
        <h1>Resources</h1>
        <p className="mut">Apply the same methods to your own work. Free: all datasets, three judges and the rubric and taxonomy templates. Pro: everything.</p>
      </div>
      <nav className="ptabs" aria-label="Resource types">
        {TABS.map((x) => <Link key={x.id} href={`/resources?tab=${x.id}`} className={tab === x.id ? "on" : ""} aria-current={tab === x.id ? "page" : undefined}>{x.label}</Link>)}
        <Link href="/learn">Learn modules ({LEARN.length})</Link>
      </nav>

      {tab === "datasets" && (
        <div className="grid g2">
          {datasets.map((d) => (
            <div key={d.id} className="card pad col g8">
              <div className="row between wrap"><h3>{d.name}</h3><span className="chip free">Free</span></div>
              <p className="small mut">{d.short} · {d.modality} · {d.count.toLocaleString()} records</p>
              {d.images.length > 0 && (
                <div className="row" style={{ gap: 6, overflow: "hidden" }}>
                  {d.images.slice(0, 5).map((src) => <img key={src} src={src} alt="" loading="lazy" style={{ width: 64, height: 64, objectFit: "cover", borderRadius: 4, border: "1px solid var(--line-2)", background: "#fff" }} />)}
                </div>
              )}
              <p className="small">{d.problem}</p>
              <div className="row wrap" style={{ gap: 6 }}><LicenseChip c={d.commercial} /><span className="chip mono" title={d.source.license}>{(d.source.license ?? "").split(/[;(]/)[0].trim().slice(0, 34)}</span></div>
              <div className="row wrap" style={{ marginTop: "auto", paddingTop: 6 }}>
                <Link className="btn alt sm" href={`/resources/datasets/${d.id}`}>Data card</Link>
                {!sectionOff("/build", user?.role) && <Link className="btn sm" href={`/build/new?dataset=${d.id}&name=${encodeURIComponent(d.ideas[0]?.name ?? "")}&idea=${encodeURIComponent(d.ideas[0]?.idea ?? "")}`}>Start a prototype</Link>}
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === "judges" && (
        <div className="col g16">
          <div className="notice small">Agreement and recall are measured against human labels on a labeled sample; each card says which. Treat them as a starting point: <b>re-measure on your own labels</b> before using any judge as a release gate. <Link href="/learn/judge-calibration">How to calibrate</Link></div>
          {JUDGES.map((j) => {
            const locked = !j.free && !pro;
            return (
              <div key={j.id} className="card pad col g16" id={j.id}>
                <div className="row between wrap top">
                  <div className="col g4"><div className="row wrap"><h3>{j.name}</h3>{j.free ? <span className="chip free">Free</span> : <span className="chip pro">Pro</span>}<span className="chip mono">{j.model}</span></div><p className="small mut">{j.checks}</p></div>
                  <div className="row" style={{ gap: 20 }}>
                    <div><span className="lbl">Agreement</span><div className="num-l">{Math.round(j.agreement * 100)}%</div></div>
                    <div><span className="lbl">Recall</span><div className="num-l" style={{ color: j.recall < 0.8 ? "var(--bad)" : undefined }}>{Math.round(j.recall * 100)}%</div></div>
                  </div>
                </div>
                {locked ? (
                  <div className="panel row between wrap" style={{ padding: 14 }}><span className="small"><Icon name="lock" size={14} /> The prompt, failure modes and one-click use are part of Pro.</span><Link className="btn acc sm" href="/pricing">See Pro</Link></div>
                ) : (
                  <>
                    <pre className="code light" style={{ margin: 0, maxHeight: 260, overflow: "auto", fontSize: 12 }}>{j.prompt}</pre>
                    <div className="grid g2" style={{ gap: 12 }}>
                      <div className="col g4"><span className="lbl">Known failure modes</span><ul className="small" style={{ margin: 0, paddingLeft: 18 }}>{j.failureModes.map((f) => <li key={f}>{f}</li>)}</ul></div>
                      <div className="col g4"><span className="lbl">Run this code check first</span><p className="small">{j.pairWith}</p><span className="lbl" style={{ marginTop: 8 }}>Measured on</span><p className="xs mut">{j.measuredOn}</p></div>
                    </div>
                    <div className="row wrap"><CopyButton text={j.prompt} label="Copy prompt" />{!sectionOff("/build", user?.role) && <UseJudge prompt={j.prompt} protos={protos} pro={pro} />}</div>
                  </>
                )}
              </div>
            );
          })}
        </div>
      )}

      {tab === "templates" && (
        <div className="col g16">
          {TEMPLATES.map((t) => {
            const locked = !t.free && !pro;
            return (
              <details key={t.id} className="card" id={t.id} open={t.id === "rubric"}>
                <summary className="row between wrap" style={{ padding: "16px 20px", cursor: "pointer", listStyle: "none" }}>
                  <div className="col g4"><div className="row"><h3>{t.name}</h3>{t.free ? <span className="chip free">Free</span> : <span className="chip pro">Pro</span>}</div><span className="small mut">{t.desc}</span></div>
                  <Icon name="arrow" size={16} style={{ transform: "rotate(90deg)" }} />
                </summary>
                <div style={{ padding: "0 20px 20px" }} className="col g16">
                  {locked ? (
                    <div className="panel row between wrap" style={{ padding: 14 }}><span className="small"><Icon name="lock" size={14} /> Part of Pro.</span><Link className="btn acc sm" href="/pricing">See Pro</Link></div>
                  ) : (
                    <>
                      <pre className="code light" style={{ margin: 0, maxHeight: 420, overflow: "auto", fontSize: 12 }}>{t.body}</pre>
                      <div className="row"><CopyButton text={t.body} label="Copy Markdown" /><DownloadButton text={t.body} filename={`evals-lab-${t.id}.md`} /></div>
                    </>
                  )}
                </div>
              </details>
            );
          })}
        </div>
      )}

      {tab === "glossary" && <GlossarySearch items={GLOSSARY} />}
    </AppShell>
  );
}
