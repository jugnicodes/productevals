import { notFound } from "next/navigation";
import Link from "next/link";
import Logo from "@/components/Logo";
import { one } from "@/lib/db";
import { loadAll, type Prototype } from "@/lib/build/engine";
import ReportView from "@/app/build/ReportView";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = await one<{ name: string }>(`select name from prototypes where share_slug=$1`, [slug]);
  return { title: p ? `${p.name} · demo` : "Demo", robots: { index: false } };
}

export default async function PublicDemo({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!/^[a-z0-9]{4,20}$/.test(slug)) notFound();
  const p = await one<Prototype & { author: string; handle: string | null; public_portfolio: boolean }>(
    `select p.*, u.name as author, u.handle, u.public_portfolio from prototypes p join users u on u.id=p.user_id where p.share_slug=$1`, [slug],
  );
  if (!p) notFound();
  const all = await loadAll(p.id);
  return (
    <div className="dots" style={{ minHeight: "100vh" }}>
      <header className="topbar" style={{ position: "static" }}>
        <Logo />
        <span className="small mut">Read-only demo by {p.public_portfolio && p.handle ? <Link href={`/u/${p.handle}`}>{p.author}</Link> : p.author}</span>
        <Link href="/signup" className="btn acc sm">Learn to evaluate AI products</Link>
      </header>
      <main className="content" style={{ margin: "0 auto" }}>
        <ReportView p={p} {...all} publicView />
      </main>
    </div>
  );
}
