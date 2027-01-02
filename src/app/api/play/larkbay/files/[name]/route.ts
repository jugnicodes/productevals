import { readFile } from "node:fs/promises";
import path from "node:path";
import { getUser } from "@/lib/auth";
import { one } from "@/lib/db";

// Case files for the Ask Ecomz story. The learner data needs an account; the golden dataset (with every answer)
// unlocks only after the learner has submitted the launch call in Act 4. Names map to fixed files: no paths from the client.
const DIR = path.join(process.cwd(), "Case Studies", "13-0201- Search US");
const FILES: Record<string, { file: string; locked: boolean }> = {
  learner: { file: "us-search-learner-data.xlsx", locked: false },
  golden: { file: "us-search-golden-dataset.xlsx", locked: true },
  // Act 2: the judge rows (expert verdicts only in the practice set) and the tag practice, blank and answered
  judge500: { file: "define Act/judge-500.csv", locked: false },
  tagpractice: { file: "define Act/define-tag-practice.csv", locked: false },
  taganswers: { file: "define Act/define-tag-answers.csv", locked: false },
};
const TYPE: Record<string, string> = { xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", csv: "text/csv; charset=utf-8" };

export async function GET(_req: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  const f = FILES[name];
  if (!f) return Response.json({ error: "Unknown file." }, { status: 404 });
  const u = await getUser();
  if (f.locked) {
    // the answers file needs an account: it opens after that account's launch call
    if (!u || u.is_guest) return Response.json({ error: "Sign in to download this file: it holds every answer." }, { status: 401 });
    const done = await one(`select 1 from play_progress where user_id=$1 and story='larkbay-call' and act=4`, [u.id]).catch(() => null);
    if (!done) return Response.json({ error: "Submit your launch call first: this file holds every answer." }, { status: 403 });
  }
  try {
    const buf = await readFile(path.join(DIR, f.file));
    const base = path.basename(f.file);
    return new Response(new Uint8Array(buf), { headers: { "content-type": TYPE[base.split(".").pop()!] ?? "application/octet-stream", "content-disposition": `attachment; filename="${base}"`, "cache-control": "private, no-store" } });
  } catch {
    return Response.json({ error: "That file isn't available on this server." }, { status: 404 });
  }
}
