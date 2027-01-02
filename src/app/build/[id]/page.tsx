import { notFound, redirect } from "next/navigation";
import AppShell from "@/components/AppShell";
import { getUser } from "@/lib/auth";
import { entitlements } from "@/lib/plans";
import { getMeter, LIVE } from "@/lib/gateway";
import { getProto, loadAll } from "@/lib/build/engine";
import { defaultDimsFor } from "@/lib/build/simulator";
import { datasetCard } from "@/content/datasets";
import Studio from "./Studio";

export const metadata = { title: "Build Studio" };

export default async function ProtoPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ tab?: string }> }) {
  const { id } = await params;
  const { tab } = await searchParams;
  const user = await getUser();
  if (!user || user.is_guest) redirect(`/signin?next=/build/${id}`);
  if (!entitlements(user.plan).buildStudio && user.role === "learner") redirect("/build");
  const p = await getProto(user, id);
  if (!p) notFound();
  const [all, meter] = await Promise.all([loadAll(p.id), getMeter(user.id)]);
  const card = p.idea.dataset ? datasetCard(p.idea.dataset) : undefined;
  const dims = card?.dims ?? defaultDimsFor(p.idea);
  const plain = JSON.parse(JSON.stringify({ proto: p, ...all }));
  return (
    <AppShell user={user} crumbs={[{ label: "Build Studio", href: "/build" }, { label: p.name }]}>
      <Studio {...plain} meter={meter} simulated={!LIVE} owner={p.user_id === user.id} defaultDims={dims} initialTab={tab} />
    </AppShell>
  );
}
