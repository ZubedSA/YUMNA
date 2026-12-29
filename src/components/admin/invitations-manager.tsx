"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ExternalLink,
  Loader2,
  MessageCircle,
  Pencil,
  Plus,
  X,
} from "lucide-react";
import { normalizeWhatsappNumber } from "@/modules/commerce/whatsapp-concierge-shared";

interface AdminInvitationRow {
  id: string;
  title: string;
  slug: string;
  status: "DRAFT" | "READY" | "PUBLISHED" | "SUSPENDED" | "EXPIRED" | "ARCHIVED";
  ownerEmail: string;
  categoryName: string;
  templateName: string;
  expiresAt: string | null;
  updatedAt: string;
  clientOrder: {
    clientName: string;
    clientWhatsapp: string;
    packageName: string;
  } | null;
}

interface TemplateOption {
  slug: string;
  name: string;
  categoryName: string;
}

interface PackageOption {
  name: string;
  activeDays: number;
}

export function InvitationsManager({
  initialInvitations,
  templates,
  packages,
}: {
  initialInvitations: AdminInvitationRow[];
  templates: TemplateOption[];
  packages: PackageOption[];
}) {
  const router = useRouter();
  const [invitations, setInvitations] =
    useState<AdminInvitationRow[]>(initialInvitations);
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [createOpen, setCreateOpen] = useState(false);
  const [templateSlug, setTemplateSlug] = useState(templates[0]?.slug ?? "");
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [clientName, setClientName] = useState("");
  const [clientWhatsapp, setClientWhatsapp] = useState("");
  const [selectedPkgName, setSelectedPkgName] = useState(
    packages[0]?.name ?? "Terima Beres"
  );
  const [activeDays, setActiveDays] = useState(packages[0]?.activeDays ?? 90);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  async function updateStatus(
    invitationId: string,
    status: AdminInvitationRow["status"],
    reason?: string
  ) {
    const res = await fetch("/api/admin/invitations", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ invitationId, status, reason }),
    });
    if (res.ok) {
      const data = (await res.json().catch(() => ({}))) as {
        invitation?: { status: AdminInvitationRow["status"]; expiresAt?: string | null };
      };
      setInvitations((prev) =>
        prev.map((inv) =>
          inv.id === invitationId
            ? {
                ...inv,
                status: data.invitation?.status ?? status,
                expiresAt:
                  data.invitation?.expiresAt !== undefined
                    ? data.invitation.expiresAt
                    : inv.expiresAt,
              }
            : inv
        )
      );
    }
  }

  const pendingApprovalCount = invitations.filter(
    (inv) => inv.status === "READY"
  ).length;
  const visibleInvitations =
    statusFilter === "ALL"
      ? invitations
      : invitations.filter((inv) => inv.status === statusFilter);

  async function handleCreateClientInvitation(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    if (!templateSlug || !title.trim()) {
      setFormError("Pilih template dan isi judul undangan terlebih dahulu.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/admin/invitations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          templateSlug,
          title: title.trim(),
          slug: slug.trim() || undefined,
          clientName: clientName.trim() || undefined,
          clientWhatsapp: clientWhatsapp.trim() || undefined,
          packageName: selectedPkgName || undefined,
          activeDays: Number(activeDays) || 90,
        }),
      });
      const data = (await res.json()) as {
        error?: string;
        invitation?: { id: string };
      };
      if (!res.ok || !data.invitation?.id) {
        setFormError(data.error ?? "Gagal membuat undangan klien.");
        return;
      }

      setCreateOpen(false);
      router.push(`/studio?id=${data.invitation.id}`);
    } catch {
      setFormError("Koneksi gagal saat membuat undangan.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { key: "ALL", label: `Semua (${invitations.length})` },
            { key: "READY", label: `Menunggu Persetujuan (${pendingApprovalCount})` },
            {
              key: "PUBLISHED",
              label: `Aktif (${invitations.filter((i) => i.status === "PUBLISHED").length})`,
            },
            {
              key: "DRAFT",
              label: `Draft (${invitations.filter((i) => i.status === "DRAFT").length})`,
            },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setStatusFilter(tab.key)}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                statusFilter === tab.key
                  ? "bg-stone-900 text-white"
                  : tab.key === "READY" && pendingApprovalCount > 0
                    ? "border border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100"
                    : "bg-white text-stone-700 hover:bg-stone-100"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => {
            setFormError(null);
            setCreateOpen(true);
          }}
          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-emerald-800"
        >
          <Plus className="h-3.5 w-3.5" />
          Buat Undangan Klien (WA)
        </button>
      </div>

      {/* Mobile Card List */}
      <div className="space-y-3 md:hidden">
        {visibleInvitations.length === 0 ? (
          <div className="rounded-2xl border border-stone-200 bg-white px-4 py-8 text-center text-xs text-stone-500">
            Tidak ada undangan pada filter ini.
          </div>
        ) : (
          visibleInvitations.map((inv) => (
            <div
              key={inv.id}
              className={`space-y-2.5 rounded-2xl border p-4 text-xs shadow-xs ${
                inv.status === "READY"
                  ? "border-amber-200 bg-amber-50/50"
                  : "border-stone-200 bg-white"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <p className="truncate text-sm font-bold text-stone-900">
                      {inv.title}
                    </p>
                    {inv.clientOrder && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-800">
                        <MessageCircle className="h-2.5 w-2.5" />
                        WA Klien
                      </span>
                    )}
                  </div>
                  <p className="truncate font-mono text-[11px] text-stone-500">
                    /{inv.slug}
                  </p>
                </div>
                <span
                  className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                    inv.status === "READY"
                      ? "bg-amber-100 text-amber-900"
                      : inv.status === "PUBLISHED"
                        ? "bg-emerald-100 text-emerald-800"
                        : inv.status === "SUSPENDED"
                          ? "bg-red-100 text-red-700"
                          : "bg-stone-100 text-stone-700"
                  }`}
                >
                  {inv.status === "READY" ? "Menunggu" : inv.status}
                </span>
              </div>

              <div className="space-y-0.5 text-stone-600">
                <p>
                  <span className="text-stone-400">Template:</span>{" "}
                  <span className="font-medium text-stone-800">
                    {inv.templateName} ({inv.categoryName})
                  </span>
                </p>
                {inv.clientOrder ? (
                  <p>
                    <span className="text-stone-400">Klien:</span>{" "}
                    <span className="font-medium text-stone-800">
                      {inv.clientOrder.clientName || "Klien WhatsApp"}
                    </span>
                    {inv.clientOrder.clientWhatsapp && (
                      <>
                        {" "}&middot;{" "}
                        <a
                          href={`https://wa.me/${normalizeWhatsappNumber(inv.clientOrder.clientWhatsapp)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-emerald-700 underline"
                        >
                          {inv.clientOrder.clientWhatsapp}
                        </a>
                      </>
                    )}
                  </p>
                ) : (
                  <p className="break-all">
                    <span className="text-stone-400">Pemilik:</span>{" "}
                    {inv.ownerEmail}
                  </p>
                )}
                {inv.expiresAt && (
                  <p className="text-[11px] text-stone-500">
                    Exp:{" "}
                    {new Date(inv.expiresAt).toLocaleDateString("id-ID", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-1.5 border-t border-stone-100 pt-3">
                <Link
                  href={`/studio?id=${inv.id}`}
                  className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-[11px] font-semibold text-amber-900 hover:bg-amber-100"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Edit Studio
                </Link>
                <Link
                  href={`/${inv.slug}`}
                  target="_blank"
                  className="inline-flex items-center justify-center gap-1 rounded-lg border border-stone-300 bg-white px-3 py-2 text-[11px] font-semibold text-stone-700 hover:bg-stone-50"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  Lihat
                </Link>
                {inv.status === "READY" ? (
                  <>
                    <button
                      type="button"
                      onClick={() => updateStatus(inv.id, "PUBLISHED")}
                      className="w-full rounded-lg bg-emerald-700 px-3 py-2 text-[11px] font-semibold text-white hover:bg-emerald-800"
                    >
                      Setujui &amp; Terbitkan
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const note = window.prompt(
                          "Catatan revisi untuk pelanggan (opsional):",
                          "Mohon selesaikan pembayaran/periksa kembali data undangan."
                        );
                        if (note === null) return;
                        updateStatus(inv.id, "DRAFT", note);
                      }}
                      className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-[11px] font-semibold text-stone-700 hover:bg-stone-100"
                    >
                      Minta Revisi
                    </button>
                  </>
                ) : inv.status !== "SUSPENDED" ? (
                  <button
                    type="button"
                    onClick={() => updateStatus(inv.id, "SUSPENDED")}
                    className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[11px] font-semibold text-red-700 hover:bg-red-100"
                  >
                    Tangguhkan
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => updateStatus(inv.id, "PUBLISHED")}
                    className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-[11px] font-semibold text-emerald-700 hover:bg-emerald-100"
                  >
                    Aktifkan
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Desktop Table */}
      <div className="hidden overflow-x-auto rounded-2xl border border-stone-200 bg-white md:block">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-stone-200 bg-stone-50 text-stone-500">
            <tr>
              <th className="px-4 py-3 font-semibold">Undangan</th>
              <th className="px-4 py-3 font-semibold">Pemilik / Klien WA</th>
              <th className="px-4 py-3 font-semibold">Template</th>
              <th className="px-4 py-3 font-semibold">Status &amp; Aktif</th>
              <th className="px-4 py-3 text-right font-semibold">Tindakan</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-200">
            {visibleInvitations.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-stone-500">
                  Tidak ada undangan pada filter ini.
                </td>
              </tr>
            ) : (
              visibleInvitations.map((inv) => (
                <tr
                  key={inv.id}
                  className={
                    inv.status === "READY"
                      ? "bg-amber-50/45 hover:bg-amber-50/75"
                      : "hover:bg-stone-50/60"
                  }
                >
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <p className="font-semibold text-stone-900">{inv.title}</p>
                      {inv.clientOrder && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-800">
                          <MessageCircle className="h-2.5 w-2.5" />
                          WA Klien
                        </span>
                      )}
                    </div>
                    <p className="font-mono text-[11px] text-stone-500">
                      /{inv.slug}
                    </p>
                  </td>
                  <td className="px-4 py-3 text-stone-600">
                    {inv.clientOrder ? (
                      <div>
                        <p className="font-medium text-stone-900">
                          {inv.clientOrder.clientName || "Klien WhatsApp"}
                        </p>
                        {inv.clientOrder.clientWhatsapp && (
                          <a
                            href={`https://wa.me/${normalizeWhatsappNumber(inv.clientOrder.clientWhatsapp)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[11px] text-emerald-700 hover:underline"
                          >
                            {inv.clientOrder.clientWhatsapp}
                          </a>
                        )}
                        <p className="text-[10px] text-stone-400">
                          Paket: {inv.clientOrder.packageName}
                        </p>
                      </div>
                    ) : (
                      inv.ownerEmail
                    )}
                  </td>
                  <td className="px-4 py-3 text-stone-600">
                    {inv.templateName} ({inv.categoryName})
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        inv.status === "READY"
                          ? "bg-amber-100 text-amber-900"
                          : inv.status === "PUBLISHED"
                            ? "bg-emerald-100 text-emerald-800"
                            : inv.status === "SUSPENDED"
                              ? "bg-red-100 text-red-700"
                              : "bg-stone-100 text-stone-700"
                      }`}
                    >
                      {inv.status === "READY"
                        ? "Menunggu Persetujuan"
                        : inv.status}
                    </span>
                    {inv.expiresAt && (
                      <p className="mt-1 text-[10px] text-stone-500">
                        Exp:{" "}
                        {new Date(inv.expiresAt).toLocaleDateString("id-ID", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </p>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                      <Link
                        href={`/studio?id=${inv.id}`}
                        className="inline-flex items-center gap-1 rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-900 hover:bg-amber-100"
                      >
                        <Pencil className="h-3 w-3" />
                        Edit di Studio
                      </Link>
                      <Link
                        href={`/${inv.slug}`}
                        target="_blank"
                        className="inline-flex items-center gap-1 rounded-lg border border-stone-300 px-2.5 py-1 text-[11px] font-medium hover:bg-stone-50"
                      >
                        <ExternalLink className="h-3 w-3" />
                        Lihat
                      </Link>
                      {inv.status === "READY" ? (
                        <>
                          <button
                            type="button"
                            onClick={() => updateStatus(inv.id, "PUBLISHED")}
                            className="rounded-lg bg-emerald-700 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-emerald-800"
                          >
                            Setujui &amp; Terbitkan
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              const note = window.prompt(
                                "Catatan revisi untuk pelanggan (opsional):",
                                "Mohon selesaikan pembayaran/periksa kembali data undangan."
                              );
                              if (note === null) return;
                              updateStatus(inv.id, "DRAFT", note);
                            }}
                            className="rounded-lg border border-stone-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-stone-700 hover:bg-stone-100"
                          >
                            Minta Revisi
                          </button>
                        </>
                      ) : inv.status !== "SUSPENDED" ? (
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
                          Aktifkan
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

      {/* Modal Buat Undangan Klien WA */}
      {createOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="relative w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl">
            <button
              type="button"
              onClick={() => setCreateOpen(false)}
              className="absolute right-4 top-4 rounded-full p-1.5 text-stone-400 hover:bg-stone-100 hover:text-stone-700"
              aria-label="Tutup"
            >
              <X className="h-4 w-4" />
            </button>

            <h2 className="font-display text-2xl font-bold text-stone-900">
              Buat Undangan Klien (WhatsApp)
            </h2>
            <p className="mt-1 text-xs text-stone-600">
              Setelah dibuat, Anda akan langsung diarahkan ke Studio untuk
              mengisi data &amp; foto dari WhatsApp klien lalu mempublish-nya.
            </p>

            {formError && (
              <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
                {formError}
              </div>
            )}

            <form
              onSubmit={handleCreateClientInvitation}
              className="mt-5 space-y-4"
            >
              <div>
                <label className="mb-1 block text-xs font-semibold text-stone-700">
                  Pilih Template
                </label>
                <select
                  value={templateSlug}
                  onChange={(e) => setTemplateSlug(e.target.value)}
                  className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900"
                >
                  {templates.map((t) => (
                    <option key={t.slug} value={t.slug}>
                      {t.name} ({t.categoryName})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-stone-700">
                    Judul Undangan
                  </label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Contoh: Rina & Budi"
                    className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm text-stone-900"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-stone-700">
                    Custom Slug (opsional)
                  </label>
                  <input
                    type="text"
                    value={slug}
                    onChange={(e) => setSlug(e.target.value)}
                    placeholder="rina-budi"
                    className="w-full rounded-xl border border-stone-300 px-3 py-2 font-mono text-xs text-stone-900"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-stone-700">
                    Nama Klien (opsional)
                  </label>
                  <input
                    type="text"
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder="Rina"
                    className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm text-stone-900"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-stone-700">
                    No. WhatsApp Klien (opsional)
                  </label>
                  <input
                    type="text"
                    value={clientWhatsapp}
                    onChange={(e) => setClientWhatsapp(e.target.value)}
                    placeholder="0812..."
                    className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm text-stone-900"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-stone-700">
                    Paket Klien
                  </label>
                  <select
                    value={selectedPkgName}
                    onChange={(e) => {
                      const pkg = packages.find(
                        (p) => p.name === e.target.value
                      );
                      setSelectedPkgName(e.target.value);
                      if (pkg) setActiveDays(pkg.activeDays);
                    }}
                    className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900"
                  >
                    {packages.map((p) => (
                      <option key={p.name} value={p.name}>
                        {p.name} ({p.activeDays} hari)
                      </option>
                    ))}
                    {packages.length === 0 && (
                      <option value="Terima Beres">Terima Beres</option>
                    )}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-stone-700">
                    Masa Aktif (hari)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={1825}
                    value={activeDays}
                    onChange={(e) =>
                      setActiveDays(Number(e.target.value) || 90)
                    }
                    className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm text-stone-900"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
                  className="rounded-xl border border-stone-300 px-4 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
                >
                  {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  Buat &amp; Buka di Studio
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
