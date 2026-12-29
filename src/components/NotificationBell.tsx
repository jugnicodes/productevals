"use client";
import { useState } from "react";
import Link from "next/link";
import Icon from "./Icon";
import { api, ago } from "@/lib/client";

export default function NotificationBell({ items }: { items: { id: string; title: string; body: string; href: string | null; read: boolean; created_at: string }[] }) {
  const [open, setOpen] = useState(false);
  const [list, setList] = useState(items);
  const unread = list.filter((n) => !n.read).length;
  const toggle = async () => {
    setOpen(!open);
    if (!open && unread) {
      await api("/api/notifications/read", {});
      setList((l) => l.map((n) => ({ ...n, read: true })));
    }
  };
  return (
    <div style={{ position: "relative" }}>
      <button className="btn ghost sm" onClick={toggle} aria-label={`Notifications${unread ? `, ${unread} unread` : ""}`} aria-expanded={open} style={{ position: "relative" }}>
        <Icon name="bell" />
        {unread > 0 && <span style={{ position: "absolute", top: 4, right: 6, width: 8, height: 8, borderRadius: 4, background: "var(--bad)" }} />}
      </button>
      {open && (
        <div className="card" style={{ position: "absolute", right: 0, top: 44, width: 340, maxHeight: 420, overflowY: "auto", zIndex: 40, boxShadow: "0 12px 40px rgba(0,0,0,.12)", animation: "rise .2s" }}>
          <div className="row between" style={{ padding: "12px 14px", borderBottom: "1px solid var(--line-2)" }}>
            <b>Notifications</b>
            <Link href="/account#notifications" className="xs" onClick={() => setOpen(false)}>Settings</Link>
          </div>
          {list.length === 0 && <div className="mut small" style={{ padding: 16 }}>Nothing yet. Mentor replies, token warnings and reminders show up here.</div>}
          {list.map((n) => (
            <Link key={n.id} href={n.href ?? "#"} onClick={() => setOpen(false)} style={{ display: "block", padding: "12px 14px", borderBottom: "1px solid var(--line-3)", textDecoration: "none", color: "inherit", background: n.read ? "#fff" : "var(--acc-bg-2)" }}>
              <div className="b small">{n.title}</div>
              {n.body && <div className="mut xs" style={{ marginTop: 2 }}>{n.body}</div>}
              <div className="mut xs mono" style={{ marginTop: 4 }}>{ago(n.created_at)}</div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
