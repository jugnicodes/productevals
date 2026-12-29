import { getUser } from "@/lib/auth";
import { one, q } from "@/lib/db";

// Story mode progress, saved to the learner's account (Acts 2–4 need a free account; Act 1 syncs when signed in).
const STORIES = new Set(["hinglish", "larkbay"]);
const MAX = 200_000; // bytes of JSON per act

let ready = false;
async function ensureTable() {
  if (ready) return;
  await q(`create table if not exists play_progress (
    user_id text not null, story text not null, act int not null, state jsonb not null, updated_at timestamptz not null default now(),
    primary key (user_id, story, act))`);
  ready = true;
}
const val = (s: unknown) => (typeof s === "string" ? JSON.parse(s) : s);

async function who() {
  await ensureTable();
  const u = await getUser();
  return u && !u.is_guest ? u : null;
}
const parse = (story: unknown, act: unknown) =>
  typeof story === "string" && STORIES.has(story) && Number.isInteger(act) && (act as number) >= 1 && (act as number) <= 4 ? { story, act: act as number } : null;

export async function GET(req: Request) {
  const u = await who();
  if (!u) return Response.json({ error: "Sign in to load your progress." }, { status: 401 });
  const sp = new URL(req.url).searchParams;
  const k = parse(sp.get("story"), Number(sp.get("act")));
  if (!k) return Response.json({ error: "Unknown story or act." }, { status: 400 });
  if (sp.get("all")) {
    const rows = await q<{ act: number; state: unknown; updated_at: string }>(`select act, state, updated_at from play_progress where user_id=$1 and story=$2`, [u.id, k.story]);
    return Response.json({ acts: rows.map((r) => ({ ...r, state: val(r.state) })) });
  }
  const row = await one<{ state: unknown; updated_at: string }>(`select state, updated_at from play_progress where user_id=$1 and story=$2 and act=$3`, [u.id, k.story, k.act]);
  return Response.json({ state: row ? val(row.state) : null, updatedAt: row?.updated_at ?? null });
}

export async function PUT(req: Request) {
  const u = await who();
  if (!u) return Response.json({ error: "Sign in to save your progress." }, { status: 401 });
  let b: { story?: unknown; act?: unknown; state?: unknown };
  try { b = await req.json(); } catch { return Response.json({ error: "Bad request." }, { status: 400 }); }
  const k = parse(b.story, b.act);
  if (!k || !b.state || typeof b.state !== "object") return Response.json({ error: "Unknown story or act." }, { status: 400 });
  const json = JSON.stringify(b.state);
  if (json.length > MAX) return Response.json({ error: "Progress is too large to save." }, { status: 413 });
  await q(
    `insert into play_progress (user_id, story, act, state, updated_at) values ($1,$2,$3,$4::jsonb, now())
     on conflict (user_id, story, act) do update set state=excluded.state, updated_at=now()`,
    [u.id, k.story, k.act, json],
  );
  return Response.json({ ok: true });
}
