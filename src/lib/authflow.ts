import "server-only";
import { q, one, id } from "./db";
import { createSession, destroySession, getUser, issueEmailToken, makeHandle, mergeGuestInto, pickColor, hashPassword, type User } from "./auth";
import { sendMail } from "./notify";

/** Only same-origin relative paths are allowed as post-auth redirects. */
export function safeNext(next: unknown, fallback = "/home"): string {
  if (typeof next !== "string") return fallback;
  if (!next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) return fallback;
  return next;
}

export const normEmail = (e: unknown) => (typeof e === "string" ? e.trim().toLowerCase() : "");
export const validEmail = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e) && e.length <= 200;
export function passwordProblem(pw: unknown): string | null {
  if (typeof pw !== "string" || pw.length < 8) return "Use at least 8 characters.";
  if (pw.length > 200) return "That password is too long.";
  if (/^(password|12345678|qwertyui)/i.test(pw)) return "Pick a less common password.";
  return null;
}

export async function sendVerifyEmail(userId: string, email: string, origin: string) {
  const token = await issueEmailToken(userId, "verify", 48);
  const link = `${process.env.APP_URL ?? origin}/verify?token=${encodeURIComponent(token)}`;
  await sendMail(email, "Confirm your email for Evals Lab",
    `Welcome to Evals Lab.\n\nConfirm your email so we can send mentor replies and reminders:\n${link}\n\nThe link works for 48 hours. If you didn't sign up, ignore this email.`, "verify");
  return link;
}

export async function sendResetEmail(userId: string, email: string, origin: string) {
  const token = await issueEmailToken(userId, "reset", 1);
  const link = `${process.env.APP_URL ?? origin}/reset?token=${encodeURIComponent(token)}`;
  await sendMail(email, "Reset your Evals Lab password",
    `Someone (hopefully you) asked to reset your password.\n\nChoose a new one here:\n${link}\n\nThe link works for 1 hour and only once. If it wasn't you, you can ignore this email.`, "reset");
}

/**
 * Create an account. A guest's row is upgraded in place, so every draft, label and note they made
 * anonymously simply becomes theirs.
 */
export async function createAccount(opts: { email: string; name: string; password?: string | null; verified?: boolean }): Promise<{ user: User; upgradedGuest: boolean }> {
  const current = await getUser();
  const handle = makeHandle(opts.name || opts.email.split("@")[0]);
  const color = pickColor(opts.email);
  const hash = opts.password ? hashPassword(opts.password) : null;
  if (current?.is_guest) {
    await q(
      `update users set email=$2, name=$3, handle=$4, password_hash=$5, is_guest=false, email_verified=$6, avatar_color=$7, created_at=now() where id=$1`,
      [current.id, opts.email, opts.name, handle, hash, !!opts.verified, color],
    );
    const user = (await one<User>(`select * from users where id=$1`, [current.id]))!;
    return { user, upgradedGuest: true };
  }
  const uid = id("usr_");
  await q(`insert into users (id,email,name,handle,password_hash,email_verified,avatar_color) values ($1,$2,$3,$4,$5,$6,$7)`, [
    uid, opts.email, opts.name, handle, hash, !!opts.verified, color,
  ]);
  await createSession(uid);
  return { user: (await one<User>(`select * from users where id=$1`, [uid]))!, upgradedGuest: false };
}

/** Sign an existing user in; if the browser had anonymous work, merge it into the account. */
export async function signInAs(userId: string) {
  const current = await getUser();
  if (current?.is_guest && current.id !== userId) {
    await mergeGuestInto(current.id, userId);
  }
  if (current && current.id !== userId) await destroySession();
  if (!current || current.id !== userId) await createSession(userId);
}

export async function guestWorkSummary(guestId: string) {
  const r = await one<{ stations: number; labels: number; notes: number }>(
    `select (select count(*)::int from station_work where user_id=$1) stations,
            (select count(*)::int from labels where user_id=$1) labels,
            (select count(*)::int from notes where user_id=$1) notes`,
    [guestId],
  );
  return r ?? { stations: 0, labels: 0, notes: 0 };
}
