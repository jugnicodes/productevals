import type { Metadata } from "next";
import ActGate from "@/components/play/ActGate";
import HinglishAct2 from "@/components/play/HinglishAct2";
import { getUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Hinglish search · Act 2" };

// Acts 2–4 need a free account (progress is saved to it). Act 1 stays public.
export default async function Page() {
  const u = await getUser();
  if (!u || u.is_guest) return <ActGate act={2} title="Name" next="/play/hinglish-search/act-2" blurb="Turn your Act 1 notes into named failure modes, and learn to write rubric definitions a whole team applies the same way. About 20 minutes." />;
  return <HinglishAct2 name={u.name ?? ""} />;
}
