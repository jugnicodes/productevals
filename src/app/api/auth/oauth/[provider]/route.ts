import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { randomToken } from "@/lib/auth";
import { authorizeUrl, isProvider, providerEnabled } from "@/lib/oauth";
import { safeNext } from "@/lib/authflow";
import { originOf } from "@/lib/billing";

export async function GET(req: Request, ctx: { params: Promise<{ provider: string }> }) {
  const { provider } = await ctx.params;
  const origin = originOf(req);
  if (!isProvider(provider) || !providerEnabled(provider)) {
    return NextResponse.redirect(new URL(`/signin?error=${encodeURIComponent(`${provider} sign-in isn't configured on this server.`)}`, origin));
  }
  const next = safeNext(new URL(req.url).searchParams.get("next"), "/home");
  const state = randomToken(18);
  (await cookies()).set("el_oauth", `${state}|${provider}|${next}`, {
    httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 600,
  });
  return NextResponse.redirect(authorizeUrl(provider, origin, state));
}
