import { similarDoubts } from "@/lib/mentoring";
import { json } from "@/lib/http";

export async function GET(req: Request) {
  const u = new URL(req.url);
  const text = (u.searchParams.get("q") ?? "").slice(0, 500);
  const caseId = u.searchParams.get("caseId");
  const station = Number(u.searchParams.get("station")) || null;
  const list = await similarDoubts(text, caseId, station, 5);
  return json({ similar: list.map(({ score: _s, ...r }) => r) });
}
