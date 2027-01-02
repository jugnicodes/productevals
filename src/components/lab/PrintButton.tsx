"use client";
import Icon from "../Icon";
export default function PrintButton({ label = "Print / PDF" }: { label?: string }) {
  return <button className="btn sm" onClick={() => window.print()}><Icon name="file" size={14} />{label}</button>;
}
