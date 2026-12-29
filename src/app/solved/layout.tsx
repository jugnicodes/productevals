import { lockedForMe } from "@/lib/access-server";
import LockedScreen from "@/components/LockedScreen";

export default async function Layout({ children }: { children: React.ReactNode }) {
  if (await lockedForMe()) return <LockedScreen label="Solved cases" />;
  return children;
}
