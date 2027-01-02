import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { q, one } from "@/lib/db";
import { getUser } from "@/lib/auth";
import { exchangeAndProfile, isProvider, providerEnabled } from "@/lib/oauth";
import { createAccount, safeNext, signInAs } from "@/lib/authflow";
import { originOf } from "@/lib/billing";
import { audit } from "@/lib/notify";

export async function GET(req: Request, ctx: { params: Promise<{ provider: string }> }) {
  const { provider } = await ctx.params;
  const origin = originOf(req);
  const fail = (m: string) => NextResponse.redirect(new URL(`/signin?error=${encodeURIComponent(m)}`, origin));
  if (!isProvider(provider) || !providerEnabled(provider)) return fail("This sign-in method isn't configured.");
  const url = new URL(req.url);
  const jar = await cookies();
  const saved = jar.get("el_oauth")?.value ?? "";
  jar.delete("el_oauth");
  const [state, p, nextRaw] = saved.split("|");
  if (!state || state !== url.searchParams.get("state") || p !== provider) return fail("Sign-in expired. Please try again.");
  const code = url.searchParams.get("code");
  if (!code) return fail("Sign-in was cancelled.");

  let profile;
  try { profile = await exchangeAndProfile(provider, code, origin); } catch { return fail("We couldn't reach the sign-in provider. Try again."); }

  const current = await getUser();
  const linked = await one<{ user_id: string }>(`select user_id from oauth_accounts where provider=$1 and provider_account_id=$2`, [provider, profile.id]);
  let isNew = false;
  if (linked) {
    await signInAs(linked.user_id);
  } else if (current && !current.is_guest) {
    // Connecting a login from the account page.
    await q(`insert into oauth_accounts (provider, provider_account_id, user_id) values ($1,$2,$3) on conflict do nothing`, [provider, profile.id, current.id]);
    await audit(current.id, "auth.connect", provider);
    return NextResponse.redirect(new URL("/account?connected=" + provider + "#security", origin));
  } else {
    if (!profile.email || !profile.emailVerified) return fail(`Your ${provider} account has no verified email. Sign up with email instead.`);
    const existing = await one<{ id: string }>(`select id from users where email=$1 and not is_guest`, [profile.email.toLowerCase()]);
    if (existing) {
      await q(`insert into oauth_accounts (provider, provider_account_id, user_id) values ($1,$2,$3) on conflict do nothing`, [provider, profile.id, existing.id]);
      await q(`update users set email_verified=true where id=$1`, [existing.id]);
      await signInAs(existing.id);
    } else {
      const { user } = await createAccount({ email: profile.email.toLowerCase(), name: profile.name || profile.email.split("@")[0], verified: true });
      await q(`insert into oauth_accounts (provider, provider_account_id, user_id) values ($1,$2,$3) on conflict do nothing`, [provider, profile.id, user.id]);
      isNew = true;
    }
  }
  const next = safeNext(nextRaw, "/home");
  return NextResponse.redirect(new URL(isNew ? `/welcome?next=${encodeURIComponent(next)}` : next, origin));
}
