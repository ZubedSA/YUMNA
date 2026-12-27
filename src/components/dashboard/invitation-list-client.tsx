"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Check,
  Copy,
  CreditCard,
  Edit3,
  ExternalLink,
  Globe,
  Loader2,
  MessageCircle,
  Search,
  Sparkles,
  Trash2,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { CustomerInvitationSummary } from "@/modules/invitations/repository";
import { StatusBadge } from "./dashboard-shell";

interface InvitationListClientProps {
  initialInvitations: CustomerInvitationSummary[];
  isAdmin?: boolean;
}

export function InvitationListClient({
  initialInvitations,
  isAdmin = false,
}: InvitationListClientProps) {
  const [invitations, setInvitations] =
    useState<CustomerInvitationSummary[]>(initialInvitations);
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [query, setQuery] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [publishingId, setPublishingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    message: string;
    checkoutUrl?: string;
    whatsappUrl?: string;
  } | null>(null);

  const filtered = useMemo(() => {
    return invitations.filter((inv) => {
      if (statusFilter !== "ALL" && inv.status !== statusFilter) return false;
      if (query.trim()) {
        const q = query.trim().toLowerCase();
        return (
          inv.title.toLowerCase().includes(q) ||
          inv.slug.toLowerCase().includes(q) ||
          inv.categoryName.toLowerCase().includes(q) ||
          inv.templateName.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [invitations, statusFilter, query]);

  function handleCopyLink(inv: CustomerInvitationSummary) {
    const url = `${window.location.origin}/${inv.slug}`;
    navigator.clipboard?.writeText(url).catch(() => {});
    setCopiedId(inv.id);
    setTimeout(() => setCopiedId(null), 2000);
  }

  async function handleTogglePublish(inv: CustomerInvitationSummary) {
    const action = inv.status === "PUBLISHED" ? "unpublish" : "publish";
    setPublishingId(inv.id);
    setFeedback(null);
    try {
      const res = await fetch(`/api/invitations/${inv.id}/publish`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        message?: string;
        checkoutUrl?: string;
        whatsappUrl?: string;
        invitation?: { status: CustomerInvitationSummary["status"] };
      };
      if (!res.ok || !data.invitation) {
        setFeedback({
          message: data.error ?? "Gagal mengubah status publikasi.",
          checkoutUrl: data.checkoutUrl,
        });
      } else {
        setInvitations((prev) =>
          prev.map((item) =>
            item.id === inv.id
              ? { ...item, status: data.invitation!.status }
              : item
          )
        );
        setFeedback({
          message: data.message ?? "Status publikasi diperbarui.",
          whatsappUrl: data.whatsappUrl,
        });
      }
    } catch {
      setFeedback({ message: "Koneksi gagal saat mengubah status publikasi." });
    } finally {
      setPublishingId(null);
    }
  }

  async function handleDeleteDraft(inv: CustomerInvitationSummary) {
    if (!confirm(`Hapus draft "${inv.title}"? Tindakan ini tidak dapat dibatalkan.`)) {
      return;
    }
    setDeletingId(inv.id);
    setFeedback(null);

    try {
      const res = await fetch(`/api/invitations/${inv.id}`, {
        method: "DELETE",
      });
      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        message?: string;
      };
      if (!res.ok) {
        setFeedback({ message: data.error ?? "Gagal menghapus draft." });
      } else {
        setInvitations((prev) => prev.filter((item) => item.id !== inv.id));
        setFeedback({
          message: data.message ?? "Draft undangan berhasil dihapus.",
        });
      }
    } catch {
      setFeedback({ message: "Koneksi gagal saat menghapus draft." });
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 rounded-2xl border border-stone-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari judul, slug, atau kategori..."
            className="w-full rounded-lg border border-stone-300 bg-stone-50 py-2 pl-9 pr-3 text-sm text-stone-900 focus:border-stone-900 focus:bg-white focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {[
            { key: "ALL", label: "Semua" },
            { key: "DRAFT", label: "Draft" },
            { key: "PUBLISHED", label: "Aktif" },
            { key: "EXPIRED", label: "Kedaluwarsa" },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setStatusFilter(tab.key)}
              className={cn(
                "rounded-full px-3 py-1.5 text-xs font-semibold transition",
                statusFilter === tab.key
                  ? "bg-stone-900 text-white"
                  : "bg-stone-100 text-stone-700 hover:bg-stone-200"
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {feedback && (
        <div
          className={cn(
            "flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3 text-xs font-medium",
            feedback.checkoutUrl || feedback.whatsappUrl
              ? "border-amber-300 bg-amber-50 text-amber-900"
              : "border-stone-200 bg-white text-stone-700"
          )}
        >
          <span>{feedback.message}</span>
          <div className="flex flex-wrap gap-2">
            {feedback.whatsappUrl && (
              <a
                href={feedback.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#14100d] px-3 py-1.5 text-[11px] font-semibold text-[#e6c88b] hover:opacity-90"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                Konfirmasi via WhatsApp Admin
              </a>
            )}
            {feedback.checkoutUrl && (
              <Link
                href={feedback.checkoutUrl}
                className="inline-flex items-center gap-1.5 rounded-lg bg-stone-900 px-3 py-1.5 text-[11px] font-semibold text-amber-100 hover:bg-stone-800"
              >
                <CreditCard className="h-3 w-3" />
                Pilih Paket &amp; Bayar
              </Link>
            )}
          </div>
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-stone-300 bg-white p-12 text-center">
          <Sparkles className="mx-auto h-7 w-7 text-amber-600" />
          <h3 className="mt-3 font-display text-xl font-bold text-stone-900">
            {invitations.length === 0
              ? "Belum Ada Undangan Tersimpan"
              : "Tidak Ada Undangan yang Cocok"}
          </h3>
          <p className="mx-auto mt-1.5 max-w-md text-xs text-stone-600">
            {invitations.length === 0
              ? "Pilih template sinematik favorit Anda dan simpan langsung ke database Neon melalui Invitation Studio."
              : "Coba ubah filter status atau kata kunci pencarian Anda."}
          </p>
          <Link
            href="/studio?template=sakinah-ivory"
            className="mt-5 inline-flex items-center rounded-xl bg-stone-900 px-5 py-2.5 text-xs font-semibold text-amber-100 hover:bg-stone-800"
          >
            Buat Undangan Pertama
          </Link>
        </div>
      ) : (
        <div className="grid gap-4">
          {filtered.map((inv) => (
            <article
              key={inv.id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-stone-200 bg-white p-5 transition hover:border-stone-300 hover:shadow-sm sm:flex-row sm:items-center"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge status={inv.status} />
                  {inv.isPaidActive && inv.activePackageName ? (
                    <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800">
                      Paket {inv.activePackageName}
                    </span>
                  ) : inv.hasPendingOrder ? (
                    <span className="rounded-full border border-sky-200 bg-sky-50 px-2.5 py-0.5 text-[11px] font-semibold text-sky-800">
                      Menunggu Verifikasi Admin
                    </span>
                  ) : (
                    <span className="rounded-full border border-stone-200 bg-stone-100 px-2.5 py-0.5 text-[11px] font-medium text-stone-600">
                      Belum Ada Paket
                    </span>
                  )}
                  <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-medium text-amber-900">
                    {inv.categoryName}
                  </span>
                  <span className="text-[11px] text-stone-500">
                    {inv.templateName} (v{inv.templateVersion})
                  </span>
                </div>

                <h3 className="font-display text-xl font-bold text-stone-900">
                  {inv.title}
                </h3>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-stone-500">
                  <span className="font-mono text-stone-700">/{inv.slug}</span>
                  {inv.eventDate && (
                    <span>
                      Acara:{" "}
                      {new Date(inv.eventDate).toLocaleDateString("id-ID", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </span>
                  )}
                  <span>
                    {inv.rsvpCount} RSVP &middot; {inv.messageCount} Ucapan
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Link
                  href={`/studio?id=${inv.id}`}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-stone-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-stone-800"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  Edit di Studio
                </Link>

                {inv.status === "PUBLISHED" || isAdmin ? (
                  <button
                    type="button"
                    disabled={publishingId === inv.id}
                    onClick={() => handleTogglePublish(inv)}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition disabled:opacity-50",
                      inv.status === "PUBLISHED"
                        ? "border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100"
                        : "border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                    )}
                  >
                    {publishingId === inv.id ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Globe className="h-3.5 w-3.5" />
                    )}
                    {inv.status === "PUBLISHED" ? "Nonaktifkan" : "Setujui & Terbitkan"}
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={publishingId === inv.id}
                    onClick={() => handleTogglePublish(inv)}
                    title="Ajukan persetujuan publikasi kepada admin & konfirmasi via WhatsApp"
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition disabled:opacity-50",
                      inv.status === "READY"
                        ? "border-[#c59b52] bg-[#fbf7ef] text-[#14100d] hover:bg-[#f3e8d2]"
                        : "border-stone-300 bg-stone-100 text-stone-800 hover:bg-amber-50 hover:text-amber-900"
                    )}
                  >
                    {publishingId === inv.id ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <MessageCircle className="h-3.5 w-3.5 text-[#9a7330]" />
                    )}
                    {inv.status === "READY"
                      ? "Kirim Konfirmasi WA Lagi"
                      : "Ajukan Publikasi (WA)"}
                  </button>
                )}

                <Link
                  href={`/dashboard/checkout?invitationId=${inv.id}`}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-900 hover:bg-amber-100"
                >
                  <CreditCard className="h-3.5 w-3.5" />
                  {inv.isPaidActive ? "Upgrade / Perpanjang" : "Pilih Paket"}
                </Link>

                <Link
                  href={`/dashboard/invitations/${inv.id}/guests`}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs font-medium text-stone-700 hover:bg-stone-50"
                >
                  <Users className="h-3.5 w-3.5" />
                  Tamu &amp; RSVP
                </Link>

                <Link
                  href={
                    inv.status === "PUBLISHED"
                      ? `/${inv.slug}`
                      : `/templates/${inv.templateSlug}/demo`
                  }
                  target="_blank"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs font-medium text-stone-700 hover:bg-stone-50"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  {inv.status === "PUBLISHED" ? "Buka Publik" : "Preview"}
                </Link>

                <button
                  type="button"
                  onClick={() => handleCopyLink(inv)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs font-medium text-stone-700 hover:bg-stone-50"
                >
                  {copiedId === inv.id ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                      Tersalin
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Salin URL
                    </>
                  )}
                </button>

                {inv.status === "DRAFT" && (
                  <button
                    type="button"
                    disabled={deletingId === inv.id}
                    onClick={() => handleDeleteDraft(inv)}
                    className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700 hover:bg-red-100 disabled:opacity-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Hapus
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
