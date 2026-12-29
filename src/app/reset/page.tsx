import type { Metadata } from "next";
import Link from "next/link";
import AuthFrame from "@/components/auth/AuthFrame";
import AuthForm from "@/components/auth/AuthForm";

export const metadata: Metadata = { title: "Choose a new password" };
export default async function Reset({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  return (
    <AuthFrame aside={false}>
      {token ? <AuthForm mode="reset" token={token} /> : (
        <div className="col g16"><h1 style={{ fontSize: 28 }}>This link is incomplete</h1><p className="mut">Open the link from the email again, or ask for a new one.</p><Link className="btn alt" href="/forgot">Send a new link</Link></div>
      )}
    </AuthFrame>
  );
}
