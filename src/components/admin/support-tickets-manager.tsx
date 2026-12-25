"use client";

import { useState } from "react";
import { Mail, MessageSquare } from "lucide-react";
import { cn } from "@/lib/utils";

export interface SupportTicketRow {
  id: string;
  email: string;
  subject: string;
  message: string;
  status: string;
  createdAt: string;
}

const STATUS_BADGE: Record<string, string> = {
  OPEN: "bg-amber-100 text-amber-900",
  IN_PROGRESS: "bg-sky-100 text-sky-900",
  CLOSED: "bg-emerald-100 text-emerald-900",
};

export function SupportTicketsManager({
  initialTickets,
}: {
  initialTickets: SupportTicketRow[];
}) {
  const [tickets, setTickets] = useState<SupportTicketRow[]>(initialTickets);
  const [filter, setFilter] = useState<string>("ALL");
  const [error, setError] = useState<string | null>(null);

  const visibleTickets =
    filter === "ALL" ? tickets : tickets.filter((t) => t.status === filter);

  async function updateStatus(
    id: string,
    status: "OPEN" | "IN_PROGRESS" | "CLOSED"
  ) {
    setError(null);
    try {
      const res = await fetch("/api/admin/support", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        setError(data.error ?? "Gagal memperbarui status tiket.");
        return;
      }
      setTickets((prev) =>
        prev.map((t) => (t.id === id ? { ...t, status } : t))
      );
    } catch {
      setError("Koneksi gagal saat memperbarui tiket.");
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {[
            { key: "ALL", label: `Semua (${tickets.length})` },
            {
              key: "OPEN",
              label: `Baru (${tickets.filter((t) => t.status === "OPEN").length})`,
            },
            {
              key: "IN_PROGRESS",
              label: `Diproses (${tickets.filter((t) => t.status === "IN_PROGRESS").length})`,
            },
            {
              key: "CLOSED",
              label: `Selesai (${tickets.filter((t) => t.status === "CLOSED").length})`,
            },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setFilter(tab.key)}
              className={cn(
                "rounded-full px-3 py-1.5 text-xs font-semibold transition",
                filter === tab.key
                  ? "bg-stone-900 text-white"
                  : "bg-white text-stone-700 hover:bg-stone-200"
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
          {error}
        </div>
      )}

      {visibleTickets.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-12 text-center text-sm text-stone-500">
          <MessageSquare className="mx-auto mb-2 h-6 w-6 text-stone-400" />
          Tidak ada pesan atau tiket bantuan pada filter ini.
        </div>
      ) : (
        <div className="space-y-3">
          {visibleTickets.map((ticket) => (
            <article
              key={ticket.id}
              className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={cn(
                        "rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide",
                        STATUS_BADGE[ticket.status] ??
                          "bg-stone-100 text-stone-700"
                      )}
                    >
                      {ticket.status}
                    </span>
                    <span className="text-xs text-stone-500">
                      {new Date(ticket.createdAt).toLocaleString("id-ID")}
                    </span>
                  </div>
                  <h3 className="mt-2 text-base font-bold text-stone-900">
                    {ticket.subject}
                  </h3>
                  <a
                    href={`mailto:${ticket.email}?subject=${encodeURIComponent(`Re: ${ticket.subject}`)}`}
                    className="mt-1 inline-flex items-center gap-1.5 text-xs font-medium text-amber-800 hover:underline"
                  >
                    <Mail className="h-3.5 w-3.5" />
                    {ticket.email}
                  </a>
                </div>

                <select
                  aria-label="Ubah status tiket"
                  value={ticket.status}
                  onChange={(e) =>
                    updateStatus(
                      ticket.id,
                      e.target.value as "OPEN" | "IN_PROGRESS" | "CLOSED"
                    )
                  }
                  className="rounded-lg border border-stone-300 bg-stone-50 px-3 py-1.5 text-xs font-semibold text-stone-800"
                >
                  <option value="OPEN">OPEN</option>
                  <option value="IN_PROGRESS">IN_PROGRESS</option>
                  <option value="CLOSED">CLOSED</option>
                </select>
              </div>

              <p className="mt-3 whitespace-pre-line rounded-xl bg-stone-50 p-3.5 text-xs leading-relaxed text-stone-700">
                {ticket.message}
              </p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
