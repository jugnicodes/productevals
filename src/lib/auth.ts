import "server-only";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import crypto from "node:crypto";
import { q, one, id, tx } from "./db";

export const SESSION_COOKIE = "el_session";
const SESSION_DAYS = 30;

export type Role = "learner" | "mentor" | "admin";
export interface User {
  id: string;
  email: string | null;
  name: string;
  handle: string | null;
  role: Role;
  email_verified: boolean;
  is_guest: boolean;
  avatar_color: string;
  job_role: string | null;
  company: string | null;
  timezone: string;
  plan: "free" | "pro";
  public_portfolio: boolean;
  show_heatmap: boolean;
  notify: Record<string, boolean>;
  onboarding: Record<string, any>;
  confidence: { at: string; value: number; when: string }[];
  created_at: string;
  password_hash?: string | null;
}

export { hashPassword, verifyPassword } from "./passwords";

const sha = (t: string) => crypto.createHash("sha256").update(t).digest("hex");
export const randomToken = (n = 32) => crypto.randomBytes(n).toString("base64url");

// ---------- sessions ----------
export async function createSession(userId: string) {
  const token = randomToken();
  const ua = (await headers()).get("user-agent")?.slice(0, 200) ?? null;
  await q(
    `insert into sessions (id, user_id, user_agent, expires_at) values ($1,$2,$3, now() + interval '${SESSION_DAYS} days')`,
    [sha(token), userId, ua],
  );
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_DAYS * 86400,
  });
}

export async function destroySession() {
  const c = await cookies();
  const t = c.get(SESSION_COOKIE)?.value;
  if (t) await q("delete from sessions where id=$1", [sha(t)]);
  c.delete(SESSION_COOKIE);
}

export async function signOutEverywhere(userId: string) {
  await q("delete from sessions where user_id=$1", [userId]);
  (await cookies()).delete(SESSION_COOKIE);
}

/** Current user, or null. Never creates anything. */
export async function getUser(): Promise<User | null> {
  const t = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!t) return null;
  const u = await one<User>(
    `select u.* from sessions s join users u on u.id = s.user_id where s.id=$1 and s.expires_at > now()`,
    [sha(t)],
  );
  if (u) {
    // light-touch activity stamp, at most once a minute
    q(`update users set last_active_at = now() where id=$1 and last_active_at < now() - interval '1 minute'`, [u.id]).catch(() => {});
  }
  return u;
}

/** For APIs that save work: returns the user, creating an anonymous guest if needed (v5's no-sign-up start). */
export async function ensureUser(): Promise<User> {
  const u = await getUser();
  if (u) return u;
  const gid = id("g_");
  await q(`insert into users (id, name, is_guest) values ($1, 'Guest', true)`, [gid]);
  await createSession(gid);
  return (await one<User>("select * from users where id=$1", [gid]))!;
}

export async function requireUser(next = "/home"): Promise<User> {
  const u = await getUser();
  if (!u || u.is_guest) redirect(`/signin?next=${encodeURIComponent(next)}`);
  return u;
}

export async function requireRole(roles: Role[]): Promise<User> {
  const u = await getUser();
  if (!u || u.is_guest) redirect("/signin?next=/admin");
  if (!roles.includes(u.role)) redirect("/home");
  return u;
}

/** For API route handlers: returns user or null on wrong role (caller returns 403). */
export async function apiRole(roles: Role[]): Promise<User | null> {
  const u = await getUser();
  if (!u || u.is_guest || !roles.includes(u.role)) return null;
  return u;
}

// ---------- account helpers ----------
export function makeHandle(seed: string) {
  const base = seed.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 20) || "learner";
  return `${base}-${crypto.randomBytes(2).toString("hex")}`;
}

const COLORS = ["#3346D3", "#C23B16", "#0F7B6C", "#7A4B00", "#6B3FA0", "#15171A", "#B4235A"];
export const pickColor = (s: string) => COLORS[[...s].reduce((a, c) => a + c.charCodeAt(0), 0) % COLORS.length];

/** Move every piece of a guest's work into a real account (sign-in while anonymous). */
export async function mergeGuestInto(guestId: string, userId: string) {
  if (guestId === userId) return;
  // course tutor progress (table is created lazily, so this runs outside the transaction)
  await q(`update course_tutor t set user_id=$2 where user_id=$1 and not exists (select 1 from course_tutor x where x.user_id=$2 and x.module=t.module)`, [guestId, userId]).catch(() => {});
  await tx(async (db) => {
    const moves: [string, string][] = [
      ["station_work", "case_id, station"],
      ["labels", "case_id, trace_id"],
      ["bookmarks", "kind, ref"],
      ["solved_progress", "solved_id, step"],
      ["daily_answers", "day"],
      ["reviews", "item_id"],
    ];
    for (const [table, keys] of moves) {
      await db.query(
        `update ${table} t set user_id=$2 where user_id=$1 and not exists (
           select 1 from ${table} x where x.user_id=$2 and ${keys.split(",").map((k) => `x.${k.trim()}=t.${k.trim()}`).join(" and ")})`,
        [guestId, userId],
      );
    }
    for (const table of ["activity", "notes", "tutor_messages", "doubts", "prototypes", "usage_ledger"]) {
      await db.query(`update ${table} set user_id=$2 where user_id=$1`, [guestId, userId]).catch(() => {});
    }
    await db.query(`delete from users where id=$1 and is_guest`, [guestId]);
  });
}

export async function issueEmailToken(userId: string, kind: "verify" | "reset", hours = 24) {
  const token = randomToken(24);
  await q(`insert into email_tokens (token, user_id, kind, expires_at) values ($1,$2,$3, now() + ($4 || ' hours')::interval)`, [
    sha(token),
    userId,
    kind,
    String(hours),
  ]);
  return token;
}

export async function consumeEmailToken(token: string, kind: "verify" | "reset"): Promise<string | null> {
  const r = await one<{ user_id: string }>(
    `update email_tokens set used=true where token=$1 and kind=$2 and not used and expires_at > now() returning user_id`,
    [sha(token), kind],
  );
  return r?.user_id ?? null;
}

export function appUrl() {
  return process.env.APP_URL ?? "http://localhost:3100";
}
