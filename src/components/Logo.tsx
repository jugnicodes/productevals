import Link from "next/link";
export default function Logo({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} style={{ display: "inline-flex", alignItems: "center", gap: 10, font: "700 18px var(--display)", letterSpacing: "-.02em", color: "var(--ink)", textDecoration: "none" }}>
      <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true"><rect width="28" height="28" rx="8" fill="#15171A" /><path d="M8 10h12M8 14h8" stroke="#fff" strokeWidth="2" strokeLinecap="round" /><path d="M8 19l3 3 6-6" stroke="#9DB0FF" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
      Evals Lab
    </Link>
  );
}
