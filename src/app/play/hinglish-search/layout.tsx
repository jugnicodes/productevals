import { redirect } from "next/navigation";

// Story mode has one story, Ask Ecomz. The Hinglish story is off for now; its code stays for the shared types.
export default function Layout() {
  redirect("/play");
}
