import type { Metadata } from "next";
import { redirect } from "next/navigation";
import AuthFrame from "@/components/auth/AuthFrame";
import AuthForm from "@/components/auth/AuthForm";
import { getUser } from "@/lib/auth";
import { enabledProviders } from "@/lib/oauth";
import { safeNext } from "@/lib/authflow";

export const metadata: Metadata = { title: "Sign in" };

export default async function SignIn({ searchParams }: { searchParams: Promise<{ next?: string; error?: string; signedout?: string }> }) {
  const sp = await searchParams;
  const next = safeNext(sp.next, "/home");
  const u = await getUser();
  if (u && !u.is_guest) redirect(next);
  return (
    <AuthFrame>
      {sp.signedout === "all" && <div className="notice good" role="status">You're signed out on every device.</div>}
      <AuthForm mode="signin" next={next} providers={enabledProviders()} error={sp.error} />
    </AuthFrame>
  );
}
