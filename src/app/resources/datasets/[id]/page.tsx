import Link from "next/link";
import { notFound } from "next/navigation";
import AppShell from "@/components/AppShell";
import { loadDataset } from "@/lib/datasets";
import { caseMeta } from "@/content/catalog";
import { getUser } from "@/lib/auth";
import { sectionOff } from "@/lib/access";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return { title: `${loadDataset(id)?.name ?? "Dataset"} · data card` };
}

export default async function DatasetPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const d = loadDataset(id);
  if (!d) notFound();
  const c = caseMeta(id);
  const role = (await getUser())?.role;
  const casesOff = sectionOff("/cases", role), buildOff = sectionOff("/build", role);
  const lic = d.commercial === "yes" ? ["good", "Commercial use OK with attribution"] : d.commercial === "share-alike" ? ["warn", "Commercial use OK; derived data must keep the same license"] : ["bad", "Research and education only: not for commercial use"];
  return (
    <AppShell crumbs={[{ label: "Resources", href: "/resources" }, { label: "Datasets", href: "/resources?tab=datasets" }, { label: d.name }]}>
      <div className="row wrap between top">
        <div className="col g8" style={{ maxWidth: 760 }}>
          <span className="lbl">Data card · {d.modality}</span>
          <h1>{d.name}</h1>
          <p className="mut">{d.short}</p>
        </div>
        <div className="row wrap">
          {c && !casesOff && <Link className="btn alt" href={`/cases/${c.id}`}>Case {String(c.num).padStart(2, "0")}: {c.title}</Link>}
          {!buildOff && <Link className="btn acc" href={`/build/new?dataset=${d.id}&name=${encodeURIComponent(d.ideas[0]?.name ?? "")}&idea=${encodeURIComponent(d.ideas[0]?.idea ?? "")}`}>Start a prototype with this</Link>}
        </div>
      </div>

      <div className="grid g4c">
        <div className="card pad col g4"><span className="lbl">Records</span><div className="num-l">{d.count.toLocaleString()}</div><span className="xs mut">in this curated extract</span></div>
        <div className="card pad col g4"><span className="lbl">Size</span><div className="num-l">{(d.bytes / 1024 / 1024).toFixed(2)} MB</div><span className="xs mut">JSON{d.images.length ? " + resized images" : ""}</span></div>
        <div className="card pad col g4"><span className="lbl">License</span><div className="small b">{d.source.license}</div><span className={`chip ${lic[0]}`} style={{ alignSelf: "flex-start", marginTop: 4 }}>{lic[1]}</span></div>
        <div className="card pad col g4"><span className="lbl">Retrieved</span><div className="num-l">{d.source.retrieved}</div><span className="xs mut">fixed-seed sample</span></div>
      </div>

      <div className="grid g2">
        <div className="card pad col g16">
          <h3>Problem statement</h3>
          <p>{d.problem}</p>
          <h3>Known issues</h3>
          <ul className="small" style={{ margin: 0, paddingLeft: 18, display: "grid", gap: 6 }}>{d.knownIssues.map((k) => <li key={k}>{k}</li>)}</ul>
          {d.source.notes && <><h4>Collection notes</h4><p className="small mut">{d.source.notes}</p></>}
        </div>
        <div className="card pad col g16">
          <h3>Source and citation</h3>
          <p className="small">{d.source.url ? <a href={d.source.url} target="_blank" rel="noreferrer">{d.source.name}</a> : d.source.name}</p>
          {d.source.licenseUrl && <p className="small">License: <a href={d.source.licenseUrl} target="_blank" rel="noreferrer">{d.source.license}</a></p>}
          {d.source.citation && <pre className="code light" style={{ margin: 0, fontSize: 12 }}>{d.source.citation}</pre>}
          <h3>Fields</h3>
          <div className="col g4">
            {d.fields.map((f) => (
              <div key={f.name} className="row between"><span className="mono small">{f.name}</span><span className="row" style={{ gap: 8 }}><span className="bar thin" style={{ width: 90 }}><i className={f.filled < 60 ? "warn" : "ink"} style={{ width: `${f.filled}%` }} /></span><span className="mono xs mut" style={{ width: 36, textAlign: "right" }}>{f.filled}%</span></span></div>
            ))}
            {d.extras.length > 0 && <p className="xs mut" style={{ marginTop: 6 }}>Also included: {d.extras.join(", ")}</p>}
          </div>
        </div>
      </div>

      {d.images.length > 0 && (
        <div className="card pad col g8">
          <h3>Image preview</h3>
          <div className="row wrap" style={{ gap: 8 }}>{d.images.map((src) => <img key={src} src={src} alt="Dataset sample" loading="lazy" style={{ width: 120, height: 120, objectFit: "contain", background: "#fff", border: "1px solid var(--line-2)", borderRadius: 4 }} />)}</div>
        </div>
      )}

      <div className="card pad col g8">
        <h3>Sample records</h3>
        <p className="xs mut">The first 5 records, long fields trimmed.</p>
        {d.sample.map((r, i) => <pre key={i} className="code light" style={{ margin: 0, fontSize: 12, maxHeight: 220, overflow: "auto" }}>{JSON.stringify(r, null, 2)}</pre>)}
      </div>

      <div className="card pad col g8">
        <h3>Build ideas</h3>
        <div className="grid g2">
          {d.ideas.map((i) => (
            buildOff
              ? <div key={i.name} className="panel col g4" style={{ padding: 14 }}><b>{i.name}</b><span className="small mut">{i.idea}</span></div>
              : <Link key={i.name} className="panel col g4" style={{ padding: 14, textDecoration: "none", color: "inherit" }} href={`/build/new?dataset=${d.id}&name=${encodeURIComponent(i.name)}&idea=${encodeURIComponent(i.idea)}`}>
                <b>{i.name}</b><span className="small mut">{i.idea}</span>
              </Link>
          ))}
        </div>
        <span className="lbl" style={{ marginTop: 8 }}>Suggested test dimensions</span>
        <div className="row wrap" style={{ gap: 6 }}>{d.dims.map((x) => <span key={x.name} className="chip">{x.name}: {x.values.join(" / ")}</span>)}</div>
      </div>
    </AppShell>
  );
}
