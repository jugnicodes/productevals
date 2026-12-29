"use client";
export default function PrintButton() {
  return <button className="btn alt sm no-print" onClick={() => window.print()}>Print or save as PDF</button>;
}
