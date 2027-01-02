import "server-only";
import { NextResponse } from "next/server";

export const json = (data: unknown, status = 200) => NextResponse.json(data, { status });
export const bad = (error: string, status = 400, extra: Record<string, unknown> = {}) => NextResponse.json({ error, ...extra }, { status });
export async function body<T = any>(req: Request): Promise<T> {
  try { return (await req.json()) as T; } catch { return {} as T; }
}

/** Postgres-backed fixed-window rate limit; survives restarts. */
import { q } from "./db";
export async function rateLimit(key: string, max: number, windowSec: number): Promise<boolean> {
  await q(`create table if not exists rate_limits (key text primary key, n int not null, reset_at timestamptz not null)`);
  const r = await q<{ n: number }>(
    `insert into rate_limits (key,n,reset_at) values ($1,1, now() + ($2 || ' seconds')::interval)
     on conflict (key) do update set
       n = case when rate_limits.reset_at < now() then 1 else rate_limits.n + 1 end,
       reset_at = case when rate_limits.reset_at < now() then now() + ($2 || ' seconds')::interval else rate_limits.reset_at end
     returning n`,
    [key, String(windowSec)],
  );
  return (r[0]?.n ?? 0) <= max;
}
