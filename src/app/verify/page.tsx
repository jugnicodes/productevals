import type { Metadata } from "next";
import Link from "next/link";
import AuthFrame from "@/components/auth/AuthFrame";
import { consumeEmailToken, getUser } from "@/lib/auth";
import { q } from "@/lib/db";
import Icon from "@/components/Icon";

export const metadata: Metadata = { title: "Verify your email" };

export default async function Verify({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  const uid = token ? await consumeEmailToken(token, "verify") : null;
  if (uid) await q(`update users set email_verified=true where id=$1`, [uid]);
  const u = await getUser();
  return (
    <AuthFrame aside={false}>
      {uid ? (
        <div className="col g16" role="status">
          <span style={{ color: "var(--ok)" }}><Icon name="check" size={36} /></span>
          <h1 style={{ fontSize: 28 }}>Email confirmed</h1>
          <p className="mut">Mentor replies, call reminders and token warnings will reach you now.</p>
          <Link className="btn acc" href={u && !u.is_guest ? "/home" : "/signin"}>{u && !u.is_guest ? "Go to your lab" : "Sign in"}</Link>
        </div>
      ) : (
        <div className="col g16" role="alert">
          <h1 style={{ fontSize: 28 }}>This link has expired</h1>
          <p className="mut">Verification links work once, for 48 hours. Send yourself a fresh one from your account page.</p>
          <Link className="btn alt" href="/account#security">Open account</Link>
        </div>
      )}
    </AuthFrame>
  );
}
