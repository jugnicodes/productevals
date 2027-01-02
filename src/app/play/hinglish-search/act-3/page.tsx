import type { Metadata } from "next";
import ActGate from "@/components/play/ActGate";
import HinglishAct3 from "@/components/play/HinglishAct3";
import { getUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Hinglish search · Act 3" };

// Acts 2–4 need a free account (progress is saved to it). Act 1 stays public.
export default async function Page() {
  const u = await getUser();
  if (!u || u.is_guest) return <ActGate act={3} title="Automate" next="/play/hinglish-search/act-3" blurb="Route each rubric line to code or an LLM judge, learn to write a judge prompt, and validate it on data it hasn't seen. About 25 minutes." />;
  return <HinglishAct3 name={u.name ?? ""} />;
}
