import type { Metadata } from "next";
import { requireUser } from "@/lib/auth";
import { safeNext } from "@/lib/authflow";
import Logo from "@/components/Logo";
import WelcomeForm from "./WelcomeForm";

export const metadata: Metadata = { title: "Welcome" };

export default async function Welcome({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const sp = await searchParams;
  const u = await requireUser("/welcome");
  return (
    <div className="dots" style={{ minHeight: "100vh" }}>
      <header style={{ padding: "18px 32px", borderBottom: "1px solid var(--line-2)", background: "var(--paper-2)" }}><Logo href="/home" /></header>
      <main style={{ maxWidth: 680, margin: "0 auto", padding: "40px 20px" }}>
        <WelcomeForm name={u.name.split(" ")[0] || "there"} next={safeNext(sp.next, "/home")} verified={u.email_verified} email={u.email ?? ""} />
      </main>
    </div>
  );
}
