import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import AppShell from "@/components/AppShell";
import { getUser } from "@/lib/auth";
import { getProto, loadAll } from "@/lib/build/engine";
import ReportView from "../../ReportView";
import PrintButton from "../../PrintButton";

export const metadata = { title: "Eval report" };

export default async function ReportPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await getUser();
  if (!user || user.is_guest) redirect(`/signin?next=/build/${id}/report`);
  const p = await getProto(user, id);
  if (!p) notFound();
  const all = await loadAll(p.id);
  return (
    <AppShell user={user} crumbs={[{ label: "Build Studio", href: "/build" }, { label: p.name, href: `/build/${p.id}` }, { label: "Eval report" }]}>
      <div className="row wrap no-print"><Link className="btn ghost sm" href={`/build/${p.id}`}>Back to studio</Link><PrintButton />{p.share_slug && <Link className="btn ghost sm" href={`/p/${p.share_slug}`}>Public demo page</Link>}</div>
      <ReportView p={p} {...all} />
    </AppShell>
  );
}
