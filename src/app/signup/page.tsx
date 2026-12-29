import type { Metadata } from "next";
import { redirect } from "next/navigation";
import AuthFrame from "@/components/auth/AuthFrame";
import AuthForm from "@/components/auth/AuthForm";
import { getUser } from "@/lib/auth";
import { enabledProviders } from "@/lib/oauth";
import { safeNext } from "@/lib/authflow";

export const metadata: Metadata = { title: "Create your account" };

export default async function SignUp({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const sp = await searchParams;
  const next = safeNext(sp.next, "/home");
  const u = await getUser();
  if (u && !u.is_guest) redirect(next);
  return (
    <AuthFrame>
      <AuthForm mode="signup" next={next} providers={enabledProviders()} />
    </AuthFrame>
  );
}
