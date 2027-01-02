import { guardSectionOff } from "@/lib/access-server";

// Switched off for now (see SECTIONS_OFF in src/lib/access.ts); data and APIs stay.
export default async function Layout({ children }: { children: React.ReactNode }) {
  await guardSectionOff();
  return children;
}
