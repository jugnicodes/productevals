import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Evals Lab — learn AI product evals by doing them", template: "%s · Evals Lab" },
  description:
    "Hands-on AI product evals on real open data: read traces, label failures, calibrate an LLM judge and make a ship call you can defend. Then build your own prototype with Claude and evaluate it.",
  icons: { icon: "/favicon.svg" },
};
export const viewport: Viewport = { themeColor: "#F6F5F1", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@500;600;700&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500;600&family=Fraunces:wght@600&family=Noto+Sans+Devanagari:wght@400;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
