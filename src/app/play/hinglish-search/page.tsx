import type { Metadata } from "next";
import HinglishAct1 from "@/components/play/HinglishAct1";

export const metadata: Metadata = { title: "Hinglish search · Act 1" };

// Public on purpose: Act 1 is the free taster of the gamified case, playable without an account.
export default function Page() {
  return <HinglishAct1 />;
}
