"use client";

import { useState } from "react";
import { Bell, Check, CheckCheck } from "lucide-react";
import { cn } from "@/lib/utils";

export interface NotificationItem {
  id: string;
  type: string;
  title: string;
  body: string;
  isRead: boolean;
  createdAt: string;
}

export function NotificationsClient({
  initialNotifications,
}: {
  initialNotifications: NotificationItem[];
}) {
  const [items, setItems] = useState<NotificationItem[]>(initialNotifications);
  const unreadCount = items.filter((i) => !i.isRead).length;

  async function markAllRead() {
    const res = await fetch("/api/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ markAll: true }),
    });
    if (res.ok) {
      setItems((prev) => prev.map((i) => ({ ...i, isRead: true })));
    }
  }

  async function markOneRead(id: string) {
    const res = await fetch("/api/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    if (res.ok) {
      setItems((prev) =>
        prev.map((i) => (i.id === id ? { ...i, isRead: true } : i))
      );
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-stone-200 bg-white p-4">
        <p className="text-xs font-medium text-stone-600">
          {unreadCount > 0
            ? `${unreadCount} notifikasi belum dibaca`
            : "Semua notifikasi telah dibaca"}
        </p>
        {unreadCount > 0 && (
          <button
            type="button"
            onClick={markAllRead}
            className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-semibold text-stone-800 hover:bg-stone-50"
          >
            <CheckCheck className="h-3.5 w-3.5 text-emerald-600" />
            Tandai Semua Dibaca
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-stone-300 bg-white p-12 text-center">
          <Bell className="mx-auto h-7 w-7 text-stone-400" />
          <p className="mt-3 text-sm text-stone-600">
            Belum ada notifikasi aktivitas untuk akun Anda.
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {items.map((item) => (
            <div
              key={item.id}
              className={cn(
                "flex items-start justify-between gap-4 rounded-2xl border p-4 transition",
                item.isRead
                  ? "border-stone-200 bg-white"
                  : "border-amber-300 bg-amber-50/50"
              )}
            >
              <div>
                <div className="flex items-center gap-2">
                  {!item.isRead && (
                    <span className="h-2 w-2 rounded-full bg-amber-600" />
                  )}
                  <h3 className="text-sm font-bold text-stone-900">
                    {item.title}
                  </h3>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-stone-600">
                  {item.body}
                </p>
                <p className="mt-2 text-[11px] text-stone-400">
                  {new Date(item.createdAt).toLocaleString("id-ID")}
                </p>
              </div>

              {!item.isRead && (
                <button
                  type="button"
                  onClick={() => markOneRead(item.id)}
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-stone-300 bg-white px-2.5 py-1 text-[11px] font-medium text-stone-700 hover:bg-stone-50"
                >
                  <Check className="h-3 w-3 text-emerald-600" />
                  Dibaca
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
