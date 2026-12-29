import AppShell from "@/components/AppShell";
import { AskInline } from "@/components/AskMentor";
import { getUser } from "@/lib/auth";
import { CATALOG } from "@/content/catalog";

export const metadata = { title: "Ask a mentor" };

export default async function NewDoubt({ searchParams }: { searchParams: Promise<{ case?: string; station?: string; trace?: string }> }) {
  const sp = await searchParams;
  const u = await getUser();
  const caseId = CATALOG.some((c) => c.id === sp.case) ? sp.case : undefined;
  const station = Number(sp.station) || undefined;
  return (
    <AppShell user={u} crumbs={[{ label: "My doubts", href: "/doubts" }, { label: "Ask a mentor" }]}>
      <div className="col g4">
        <h1>Ask a mentor</h1>
        <p className="mut">An expert mentor answers within 48 hours. Tip: asking from inside a station attaches your trace and draft automatically.</p>
      </div>
      <AskInline caseId={caseId} station={station} traceId={sp.trace} source="doubts/new" />
    </AppShell>
  );
}
