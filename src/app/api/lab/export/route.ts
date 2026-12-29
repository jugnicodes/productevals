import { getUser } from "@/lib/auth";
import { bad } from "@/lib/http";
import { loadCase, queueTraces } from "@/lib/cases";
import { caseAccess, getWork, getLabels } from "@/lib/lab";
import { buildReport, reportMarkdown } from "@/lib/report";

// Engineering handoff pack: Markdown eval report, or CSV of labeled traces.
export async function GET(req: Request) {
  const url = new URL(req.url);
  const caseId = url.searchParams.get("case") ?? "";
  const fmt = url.searchParams.get("fmt") ?? "md";
  const pack = loadCase(caseId);
  const user = await getUser();
  if (!pack || !user) return bad("not found", 404);
  const acc = await caseAccess(user, caseId, 5);
  if (!acc.ok) return bad(acc.message, 403);
  const [work, labels] = await Promise.all([getWork(user.id, caseId), getLabels(user.id, caseId)]);
  if (fmt === "csv") {
    const by = new Map(labels.map((l) => [l.trace_id, l]));
    const esc = (s: unknown) => `"${String(s ?? "").replace(/"/g, '""')}"`;
    const rows = [["trace_id", "position", "slices", "input", "output", "verdict", "failure_type", "severity", "note", "source_url"].join(",")];
    queueTraces(pack).forEach((t, i) => {
      const l = by.get(t.id);
      rows.push([t.id, i + 1, t.slices.join("|"), t.input.text, t.output, l?.verdict, l?.failure_type, l?.severity, l?.note, t.source?.url].map(esc).join(","));
    });
    return new Response(rows.join("\n"), { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="${caseId}-labeled-traces.csv"` } });
  }
  const md = reportMarkdown(buildReport(pack, work, labels), user.name || "learner");
  return new Response(md, { headers: { "Content-Type": "text/markdown; charset=utf-8", "Content-Disposition": `attachment; filename="${caseId}-eval-report.md"` } });
}
