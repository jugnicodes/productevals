import { getUser, signOutEverywhere } from "@/lib/auth";
import { json, bad } from "@/lib/http";
import { audit } from "@/lib/notify";

export async function POST() {
  const u = await getUser();
  if (!u || u.is_guest) return bad("unauthorized", 401);
  await signOutEverywhere(u.id);
  await audit(u.id, "auth.signout_all", u.id);
  return json({ ok: true, redirect: "/signin?signedout=all" });
}
