"use client";

import { useState } from "react";
import Link from "next/link";
import { ExternalLink } from "lucide-react";

interface AdminInvitationRow {
  id: string;
  title: string;
  slug: string;
  status: "DRAFT" | "READY" | "PUBLISHED" | "SUSPENDED" | "EXPIRED" | "ARCHIVED";
  ownerEmail: string;
  categoryName: string;
  templateName: string;
  updatedAt: string;
}

export function InvitationsManager({
  initialInvitations,
}: {
  initialInvitations: AdminInvitationRow[];
}) {
  const [invitations, setInvitations] =
    useState<AdminInvitationRow[]>(initialInvitations);

  async function updateStatus(
    invitationId: string,
    status: AdminInvitationRow["status"]
  ) {
    const res = await fetch("/api/admin/invitations", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ invitationId, status }),
    });
    if (res.ok) {
      setInvitations((prev) =>
        prev.map((inv) => (inv.id === invitationId ? { ...inv, status } : inv))
      );
    }
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white">
      <table className="w-full text-left text-xs">
        <thead className="border-b border-stone-200 bg-stone-50 text-stone-500">
          <tr>
            <th className="px-4 py-3 font-semibold">Undangan</th>
            <th className="px-4 py-3 font-semibold">Pemilik</th>
            <th className="px-4 py-3 font-semibold">Template</th>
            <th className="px-4 py-3 font-semibold">Status</th>
            <th className="px-4 py-3 text-right font-semibold">Tindakan</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-stone-200">
          {invitations.length === 0 ? (
            <tr>
              <td colSpan={5} className="px-4 py-8 text-center text-stone-500">
                Belum ada undangan tersimpan di database.
              </td>
            </tr>
          ) : (
            invitations.map((inv) => (
              <tr key={inv.id}>
                <td className="px-4 py-3">
                  <p className="font-semibold text-stone-900">{inv.title}</p>
                  <p className="font-mono text-[11px] text-stone-500">
                    /{inv.slug}
                  </p>
                </td>
                <td className="px-4 py-3 text-stone-600">{inv.ownerEmail}</td>
                <td className="px-4 py-3 text-stone-600">
                  {inv.templateName} ({inv.categoryName})
                </td>
                <td className="px-4 py-3">
                  <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-[11px] font-semibold text-stone-700">
                    {inv.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="inline-flex items-center gap-2">
                    <Link
                      href={`/${inv.slug}`}
                      target="_blank"
                      className="inline-flex items-center gap-1 rounded-lg border border-stone-300 px-2.5 py-1 text-[11px] font-medium hover:bg-stone-50"
                    >
                      <ExternalLink className="h-3 w-3" />
                      Lihat
                    </Link>
                    {inv.status !== "SUSPENDED" ? (
                      <button
                        type="button"
                        onClick={() => updateStatus(inv.id, "SUSPENDED")}
                        className="rounded-lg border border-red-200 bg-red-50 px-2.5 py-1 text-[11px] font-semibold text-red-700 hover:bg-red-100"
                      >
                        Tangguhkan
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => updateStatus(inv.id, "PUBLISHED")}
                        className="rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 hover:bg-emerald-100"
                      >
                        Aktifkan Kembali
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
