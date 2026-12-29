import type { Metadata } from "next";
import AuthFrame from "@/components/auth/AuthFrame";
import AuthForm from "@/components/auth/AuthForm";

export const metadata: Metadata = { title: "Reset your password" };
export default function Forgot() {
  return <AuthFrame aside={false}><AuthForm mode="forgot" /></AuthFrame>;
}
