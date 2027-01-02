import type { Metadata } from "next";
import LarkbayAct2 from "@/components/play/LarkbayAct2";
import { getUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Ask Ecomz · Step 2" };

export default async function Page() {
  const u = await getUser();
  // Open without an account: signed-out players keep progress in this browser.
  const signedIn = !!u && !u.is_guest;
  return <LarkbayAct2 name={signedIn ? u.name ?? "" : ""} local={!signedIn} />;
}
