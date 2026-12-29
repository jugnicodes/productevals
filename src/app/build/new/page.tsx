import { redirect } from "next/navigation";
import AppShell from "@/components/AppShell";
import { getUser } from "@/lib/auth";
import { entitlements } from "@/lib/plans";
import { DATASET_CARDS } from "@/content/datasets";
import NewForm from "./NewForm";

export const metadata = { title: "New prototype" };

export default async function NewPrototype({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const user = await getUser();
  if (!user || user.is_guest) redirect("/signin?next=/build/new");
  if (!entitlements(user.plan).buildStudio && user.role === "learner") redirect("/build");
  const sp = await searchParams;
  return (
    <AppShell user={user} crumbs={[{ label: "Build Studio", href: "/build" }, { label: "New prototype" }]}>
      <div className="col g8"><span className="lbl">Step 1 · Describe</span><h1>What do you want to build?</h1>
        <p className="mut" style={{ maxWidth: 640 }}>One paragraph is enough. You'll answer six short questions next; they become the rules your prototype must follow, and the first things you'll test.</p></div>
      <NewForm datasets={DATASET_CARDS.map((d) => ({ id: d.id, name: d.name, short: d.short }))} initial={{ dataset: sp.dataset ?? "", name: sp.name ?? "", idea: sp.idea ?? "" }} />
    </AppShell>
  );
}
