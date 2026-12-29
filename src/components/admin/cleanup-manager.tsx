"use client";

import { useState } from "react";
import {
  AlertTriangle,
  Bell,
  CheckCircle2,
  Clock,
  Database,
  HardDrive,
  RefreshCw,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import type {
  CleanupPreviewResult,
  CleanupRunResult,
  RetentionSettings,
} from "@/modules/invitations/retention";

function formatBytes(bytes: number): string {
  if (bytes <= 0) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const idx = Math.min(
    units.length - 1,
    Math.floor(Math.log(bytes) / Math.log(1024))
  );
  const value = bytes / Math.pow(1024, idx);
  return `${value >= 10 || idx === 0 ? value.toFixed(0) : value.toFixed(2)} ${units[idx]}`;
}

function formatDate(iso: string | null): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function CleanupManager({
  initialPreview,
}: {
  initialPreview: CleanupPreviewResult;
}) {
  const [preview, setPreview] = useState<CleanupPreviewResult>(initialPreview);
  const [form, setForm] = useState<RetentionSettings>(initialPreview.settings);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(
    () => new Set(initialPreview.candidates.map((c) => c.id))
  );
  const [savingSettings, setSavingSettings] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [runningCleanup, setRunningCleanup] = useState(false);
  const [sendingWarnings, setSendingWarnings] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
    details?: CleanupRunResult;
  } | null>(null);

  const selectedCandidates = preview.candidates.filter((c) =>
    selectedIds.has(c.id)
  );
  const selectedMediaBytes = selectedCandidates.reduce(
    (sum, c) => sum + c.estimatedMediaBytes,
    0
  );
  const warningWindowCount = preview.gracePeriodInvitations.filter(
    (g) => g.inWarningWindow
  ).length;
  const allSelected =
    preview.candidates.length > 0 &&
    selectedIds.size === preview.candidates.length;

  function syncPreview(next: CleanupPreviewResult) {
    setPreview(next);
    setForm(next.settings);
    setSelectedIds(new Set(next.candidates.map((c) => c.id)));
  }

  async function handleRefresh() {
    setRefreshing(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/cleanup", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({
          type: "error",
          text: data.error || "Gagal memuat ulang data pembersihan.",
        });
        return;
      }
      syncPreview(data.preview);
    } catch {
      setFeedback({
        type: "error",
        text: "Tidak dapat terhubung ke server.",
      });
    } finally {
      setRefreshing(false);
    }
  }

  async function handleSaveSettings(e: React.FormEvent) {
    e.preventDefault();
    setSavingSettings(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/cleanup", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({
          type: "error",
          text: data.error || "Gagal menyimpan pengaturan retensi.",
        });
        return;
      }
      syncPreview(data.preview);
      setFeedback({
        type: "success",
        text: data.message || "Pengaturan berhasil disimpan.",
      });
    } catch {
      setFeedback({
        type: "error",
        text: "Tidak dapat terhubung ke server.",
      });
    } finally {
      setSavingSettings(false);
    }
  }

  async function handleSendWarnings() {
    setSendingWarnings(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/cleanup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ invitationIds: [], sendWarnings: true }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({
          type: "error",
          text: data.error || "Gagal mengirim notifikasi peringatan.",
        });
        return;
      }
      syncPreview(data.preview);
      setFeedback({
        type: "success",
        text: data.message,
        details: data.result,
      });
    } catch {
      setFeedback({
        type: "error",
        text: "Tidak dapat terhubung ke server.",
      });
    } finally {
      setSendingWarnings(false);
    }
  }

  async function handleRunCleanup() {
    setConfirmOpen(false);
    setRunningCleanup(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/cleanup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          invitationIds: Array.from(selectedIds),
          sendWarnings: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({
          type: "error",
          text: data.error || "Gagal menjalankan pembersihan.",
        });
        return;
      }
      syncPreview(data.preview);
      setFeedback({
        type: "success",
        text: data.message,
        details: data.result,
      });
    } catch {
      setFeedback({
        type: "error",
        text: "Tidak dapat terhubung ke server.",
      });
    } finally {
      setRunningCleanup(false);
    }
  }

  function toggleAll() {
    if (allSelected) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(preview.candidates.map((c) => c.id)));
    }
  }

  function toggleOne(id: string) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  return (
    <div className="space-y-6">
      {/* Feedback banner */}
      {feedback && (
        <div
          className={`flex items-start gap-3 rounded-xl border px-4 py-3 text-sm ${
            feedback.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-900"
              : "border-rose-200 bg-rose-50 text-rose-900"
          }`}
        >
          {feedback.type === "success" ? (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
          ) : (
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
          )}
          <div className="flex-1 space-y-1">
            <p className="font-medium">{feedback.text}</p>
            {feedback.details && (
              <p className="text-xs opacity-80">
                Status kedaluwarsa disinkronkan:{" "}
                {feedback.details.expiredMarkedCount} • Peringatan terkirim:{" "}
                {feedback.details.warningsSentCount} • Undangan dihapus:{" "}
                {feedback.details.purgedInvitationsCount} • Media dihapus:{" "}
                {feedback.details.deletedMediaCount} • Ruang dihemat:{" "}
                {formatBytes(feedback.details.freedBytes)}
                {feedback.details.errors.length > 0
                  ? ` • Kendala: ${feedback.details.errors.length}`
                  : ""}
              </p>
            )}
            {feedback.details && feedback.details.errors.length > 0 && (
              <ul className="list-disc pl-4 text-xs text-rose-700">
                {feedback.details.errors.map((err, i) => (
                  <li key={i}>{err}</li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {/* Summary stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-stone-500">
            <span className="text-xs font-semibold uppercase tracking-wide">
              Penyimpanan Aktif
            </span>
            <Database className="h-4 w-4 text-amber-600" />
          </div>
          <p className="mt-2 text-lg font-bold text-stone-900">
            {preview.storageBackend === "neon_object_storage"
              ? "Neon Object Storage"
              : "Neon PostgreSQL"}
          </p>
          <p className="mt-1 text-xs text-stone-500">
            {preview.stats.totalMediaAssets} file •{" "}
            {formatBytes(preview.stats.totalMediaBytes)}
          </p>
        </div>

        <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-stone-500">
            <span className="text-xs font-semibold uppercase tracking-wide">
              Undangan Aktif
            </span>
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-stone-900">
            {preview.stats.activePublished}
          </p>
          <p className="mt-1 text-xs text-stone-500">
            dari total {preview.stats.totalInvitations} undangan tersimpan
          </p>
        </div>

        <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-stone-500">
            <span className="text-xs font-semibold uppercase tracking-wide">
              Masa Tenggang
            </span>
            <Clock className="h-4 w-4 text-amber-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-stone-900">
            {preview.stats.inGracePeriod}
          </p>
          <p className="mt-1 text-xs text-stone-500">
            {warningWindowCount} dalam jendela peringatan H-
            {preview.settings.warningDaysBeforeDelete}
          </p>
        </div>

        <div className="rounded-2xl border border-rose-200 bg-rose-50/60 p-5 shadow-xs">
          <div className="flex items-center justify-between text-rose-700">
            <span className="text-xs font-semibold uppercase tracking-wide">
              Siap Dibersihkan
            </span>
            <HardDrive className="h-4 w-4 text-rose-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-rose-900">
            {preview.stats.eligibleForPurge}
          </p>
          <p className="mt-1 text-xs text-rose-700">
            {preview.stats.reclaimableMediaCount} file foto • hemat{" "}
            {formatBytes(preview.stats.reclaimableBytes)}
          </p>
        </div>
      </div>

      {/* Settings & Protection info */}
      <div className="grid gap-6 lg:grid-cols-3">
        <form
          onSubmit={handleSaveSettings}
          className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs lg:col-span-2"
        >
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-stone-900">
                Pengaturan Retensi &amp; Pembersihan Otomatis
              </h2>
              <p className="text-xs text-stone-500">
                Tentukan masa tenggang sebelum data dan foto undangan non-aktif
                dihapus permanen.
              </p>
            </div>
            <button
              type="button"
              onClick={handleRefresh}
              disabled={refreshing}
              className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 px-3 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-50 disabled:opacity-50"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`}
              />
              Muat Ulang
            </button>
          </div>

          <div className="space-y-4">
            <label className="flex items-start gap-3 rounded-xl border border-stone-200 bg-stone-50 p-3.5">
              <input
                type="checkbox"
                checked={form.autoCleanupEnabled}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    autoCleanupEnabled: e.target.checked,
                  }))
                }
                className="mt-0.5 h-4 w-4 rounded border-stone-300 text-amber-600 focus:ring-amber-500"
              />
              <div>
                <p className="text-sm font-semibold text-stone-900">
                  Aktifkan Pembersihan Otomatis (Cron)
                </p>
                <p className="text-xs text-stone-500">
                  Jika non-aktif, endpoint cron otomatis tidak akan menghapus
                  undangan apa pun.
                </p>
              </div>
            </label>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-stone-700">
                  Masa Tenggang Setelah Kedaluwarsa (hari)
                </label>
                <input
                  type="number"
                  min={1}
                  max={365}
                  value={form.expiredGraceDays}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      expiredGraceDays: Number(e.target.value) || 30,
                    }))
                  }
                  className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm text-stone-900 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-200"
                />
                <p className="mt-1 text-[11px] text-stone-500">
                  Standar: 30 hari setelah tanggal kedaluwarsa.
                </p>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-stone-700">
                  Peringatan Pelanggan Sebelum Hapus (H-berapa)
                </label>
                <input
                  type="number"
                  min={1}
                  max={30}
                  value={form.warningDaysBeforeDelete}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      warningDaysBeforeDelete: Number(e.target.value) || 7,
                    }))
                  }
                  className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm text-stone-900 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-200"
                />
                <p className="mt-1 text-[11px] text-stone-500">
                  Notifikasi in-app otomatis dikirim sekali per undangan.
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-stone-200 p-3.5">
              <label className="flex items-start gap-3">
                <input
                  type="checkbox"
                  checked={form.cleanupAbandonedDrafts}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      cleanupAbandonedDrafts: e.target.checked,
                    }))
                  }
                  className="mt-0.5 h-4 w-4 rounded border-stone-300 text-amber-600 focus:ring-amber-500"
                />
                <div className="flex-1">
                  <p className="text-sm font-semibold text-stone-900">
                    Bersihkan Draft Terbengkalai (Belum Dibayar)
                  </p>
                  <p className="text-xs text-stone-500">
                    Hanya berlaku untuk draft yang tidak memiliki pesanan lunas
                    dan tidak diubah dalam jangka waktu tertentu.
                  </p>
                </div>
              </label>

              {form.cleanupAbandonedDrafts && (
                <div className="mt-3 max-w-xs pl-7">
                  <label className="mb-1 block text-xs font-semibold text-stone-700">
                    Usia Minimum Draft Terbengkalai (hari)
                  </label>
                  <input
                    type="number"
                    min={7}
                    max={365}
                    value={form.draftGraceDays}
                    onChange={(e) =>
                      setForm((f) => ({
                        ...f,
                        draftGraceDays: Number(e.target.value) || 60,
                      }))
                    }
                    className="w-full rounded-lg border border-stone-300 px-3 py-1.5 text-sm text-stone-900 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-200"
                  />
                </div>
              )}
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={savingSettings}
                className="inline-flex items-center gap-2 rounded-lg bg-stone-900 px-4 py-2 text-xs font-semibold text-white hover:bg-stone-800 disabled:opacity-60"
              >
                {savingSettings ? "Menyimpan..." : "Simpan Pengaturan"}
              </button>
            </div>
          </div>
        </form>

        {/* Safety & Cron panel */}
        <div className="space-y-4">
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5">
            <div className="flex items-center gap-2 text-emerald-900">
              <ShieldCheck className="h-4 w-4 text-emerald-700" />
              <h3 className="text-sm font-bold">Proteksi Data &amp; Media</h3>
            </div>
            <ul className="mt-3 space-y-2 text-xs leading-relaxed text-emerald-900/90">
              <li>
                • Riwayat <strong>Pesanan (Order)</strong> &amp;{" "}
                <strong>Pembayaran</strong> tidak pernah dihapus.
              </li>
              <li>
                • <strong>Bukti transfer</strong>, gambar <strong>QRIS</strong>,
                foto kategori, dan aset <strong>template</strong> selalu
                dilindungi.
              </li>
              <li>
                • Foto yang masih dipakai undangan aktif lain tidak akan ikut
                terhapus.
              </li>
              <li>
                • File terhapus dari{" "}
                <strong>
                  {preview.storageBackend === "neon_object_storage"
                    ? "Object Storage & database"
                    : "payload bytea database"}
                </strong>
                .
              </li>
            </ul>
          </div>

          <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs">
            <h3 className="text-sm font-bold text-stone-900">
              Jadwal Cron Harian
            </h3>
            <p className="mt-1.5 text-xs text-stone-600">
              Panggil endpoint berikut sekali sehari dari Vercel Cron atau
              scheduler pilihan Anda dengan header rahasia:
            </p>
            <div className="mt-3 rounded-lg bg-stone-900 p-3 font-mono text-[11px] text-amber-200">
              <div>GET /api/cron/cleanup</div>
              <div className="mt-1 text-stone-300">
                Authorization: Bearer $CRON_SECRET
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Grace period invitations */}
      <section className="rounded-2xl border border-stone-200 bg-white shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-200 px-6 py-4">
          <div>
            <h2 className="text-base font-bold text-stone-900">
              Undangan dalam Masa Tenggang ({preview.gracePeriodInvitations.length})
            </h2>
            <p className="text-xs text-stone-500">
              Undangan sudah kedaluwarsa tetapi belum melewati batas{" "}
              {preview.settings.expiredGraceDays} hari.
            </p>
          </div>
          <button
            type="button"
            onClick={handleSendWarnings}
            disabled={sendingWarnings || warningWindowCount === 0}
            className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-900 hover:bg-amber-100 disabled:opacity-50"
          >
            <Bell className="h-3.5 w-3.5" />
            {sendingWarnings
              ? "Mengirim..."
              : `Kirim Peringatan H-${preview.settings.warningDaysBeforeDelete} (${warningWindowCount})`}
          </button>
        </div>

        {preview.gracePeriodInvitations.length === 0 ? (
          <div className="px-6 py-8 text-center text-sm text-stone-500">
            Tidak ada undangan yang sedang berada di masa tenggang.
          </div>
        ) : (
          <>
            {/* Mobile Cards */}
            <div className="divide-y divide-stone-100 md:hidden">
              {preview.gracePeriodInvitations.map((item) => (
                <div key={item.id} className="space-y-2 p-4 text-xs">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-stone-900">
                        {item.title}
                      </p>
                      <p className="truncate text-[11px] text-stone-500">
                        /{item.slug}
                      </p>
                    </div>
                    <span
                      className={`inline-flex shrink-0 items-center rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                        item.inWarningWindow
                          ? "bg-amber-100 text-amber-800"
                          : "bg-stone-100 text-stone-700"
                      }`}
                    >
                      {item.inWarningWindow ? "Peringatan • " : ""}
                      Sisa {item.daysRemaining}h
                    </span>
                  </div>
                  <p className="break-all text-stone-600">
                    {item.ownerEmail ?? "—"}
                  </p>
                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-stone-500">
                    <span>Exp: {formatDate(item.expiresAt)}</span>
                    <span>Hapus: {formatDate(item.purgeAt)}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-stone-200 bg-stone-50 text-[11px] uppercase tracking-wide text-stone-500">
                  <tr>
                    <th className="px-6 py-3 font-semibold">Undangan</th>
                    <th className="px-4 py-3 font-semibold">Pemilik</th>
                    <th className="px-4 py-3 font-semibold">Kedaluwarsa</th>
                    <th className="px-4 py-3 font-semibold">Jadwal Hapus</th>
                    <th className="px-6 py-3 text-right font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {preview.gracePeriodInvitations.map((item) => (
                    <tr key={item.id} className="hover:bg-stone-50/70">
                      <td className="px-6 py-3">
                        <p className="font-semibold text-stone-900">
                          {item.title}
                        </p>
                        <p className="text-[11px] text-stone-500">/{item.slug}</p>
                      </td>
                      <td className="px-4 py-3 text-stone-600">
                        {item.ownerEmail ?? "—"}
                      </td>
                      <td className="px-4 py-3 text-stone-600">
                        {formatDate(item.expiresAt)}
                      </td>
                      <td className="px-4 py-3 text-stone-600">
                        {formatDate(item.purgeAt)}
                      </td>
                      <td className="px-6 py-3 text-right">
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                            item.inWarningWindow
                              ? "bg-amber-100 text-amber-800"
                              : "bg-stone-100 text-stone-700"
                          }`}
                        >
                          {item.inWarningWindow ? "Peringatan • " : ""}
                          Sisa {item.daysRemaining} hari
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>

      {/* Purge-eligible candidates */}
      <section className="rounded-2xl border border-stone-200 bg-white shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-200 px-6 py-4">
          <div>
            <h2 className="text-base font-bold text-stone-900">
              Kandidat Siap Dihapus ({preview.candidates.length})
            </h2>
            <p className="text-xs text-stone-500">
              Pilih undangan yang ingin dibersihkan sekarang beserta foto yang
              tidak lagi dipakai di tempat lain.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setConfirmOpen(true)}
            disabled={runningCleanup || selectedCandidates.length === 0}
            className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-rose-700 disabled:opacity-50"
          >
            <Trash2 className="h-3.5 w-3.5" />
            {runningCleanup
              ? "Membersihkan..."
              : `Hapus Terpilih (${selectedCandidates.length}) • ${formatBytes(selectedMediaBytes)}`}
          </button>
        </div>

        {preview.candidates.length === 0 ? (
          <div className="px-6 py-10 text-center text-sm text-stone-500">
            Bagus! Tidak ada undangan kedaluwarsa atau draft terbengkalai yang
            melewati batas retensi saat ini.
          </div>
        ) : (
          <>
            {/* Mobile Select-All + Cards */}
            <div className="divide-y divide-stone-100 md:hidden">
              <label className="flex items-center gap-2.5 bg-stone-50 px-4 py-2.5 text-xs font-semibold text-stone-700">
                <input
                  type="checkbox"
                  checked={allSelected}
                  onChange={toggleAll}
                  className="h-4 w-4 rounded border-stone-300 text-rose-600 focus:ring-rose-500"
                />
                Pilih semua kandidat ({preview.candidates.length})
              </label>
              {preview.candidates.map((c) => {
                const checked = selectedIds.has(c.id);
                return (
                  <label
                    key={c.id}
                    className={`flex items-start gap-3 p-4 text-xs ${
                      checked ? "bg-rose-50/40" : ""
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleOne(c.id)}
                      className="mt-0.5 h-4 w-4 shrink-0 rounded border-stone-300 text-rose-600 focus:ring-rose-500"
                    />
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-stone-900">
                            {c.title}
                          </p>
                          <p className="truncate text-[11px] text-stone-500">
                            /{c.slug}
                          </p>
                        </div>
                        <span
                          className={`inline-flex shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                            c.reason === "EXPIRED"
                              ? "bg-rose-100 text-rose-800"
                              : "bg-amber-100 text-amber-800"
                          }`}
                        >
                          {c.reason === "EXPIRED" ? "Expired" : "Draft"}
                        </span>
                      </div>
                      <p className="break-all text-stone-600">
                        {c.ownerEmail ?? "—"}
                      </p>
                      <div className="flex flex-wrap items-center justify-between gap-1 text-[11px] text-stone-500">
                        <span>Lewat {c.daysOverdue} hari</span>
                        <span className="font-medium text-stone-800">
                          {c.estimatedMediaCount} file &middot;{" "}
                          {formatBytes(c.estimatedMediaBytes)}
                        </span>
                      </div>
                    </div>
                  </label>
                );
              })}
            </div>

            {/* Desktop Table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-stone-200 bg-stone-50 text-[11px] uppercase tracking-wide text-stone-500">
                  <tr>
                    <th className="w-10 px-6 py-3">
                      <input
                        type="checkbox"
                        checked={allSelected}
                        onChange={toggleAll}
                        className="h-4 w-4 rounded border-stone-300 text-rose-600 focus:ring-rose-500"
                        aria-label="Pilih semua kandidat"
                      />
                    </th>
                    <th className="px-4 py-3 font-semibold">Undangan</th>
                    <th className="px-4 py-3 font-semibold">Alasan</th>
                    <th className="px-4 py-3 font-semibold">Pemilik</th>
                    <th className="px-4 py-3 font-semibold">Lewat Batas</th>
                    <th className="px-6 py-3 text-right font-semibold">
                      Estimasi Foto
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {preview.candidates.map((c) => {
                    const checked = selectedIds.has(c.id);
                    return (
                      <tr
                        key={c.id}
                        className={
                          checked ? "bg-rose-50/40" : "hover:bg-stone-50/70"
                        }
                      >
                        <td className="px-6 py-3">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleOne(c.id)}
                            className="h-4 w-4 rounded border-stone-300 text-rose-600 focus:ring-rose-500"
                            aria-label={`Pilih ${c.title}`}
                          />
                        </td>
                        <td className="px-4 py-3">
                          <p className="font-semibold text-stone-900">
                            {c.title}
                          </p>
                          <p className="text-[11px] text-stone-500">/{c.slug}</p>
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                              c.reason === "EXPIRED"
                                ? "bg-rose-100 text-rose-800"
                                : "bg-amber-100 text-amber-800"
                            }`}
                          >
                            {c.reason === "EXPIRED"
                              ? "Kedaluwarsa"
                              : "Draft Terbengkalai"}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-stone-600">
                          {c.ownerEmail ?? "—"}
                        </td>
                        <td className="px-4 py-3 text-stone-700">
                          {c.daysOverdue} hari
                          <div className="text-[11px] text-stone-400">
                            {c.reason === "EXPIRED"
                              ? `Exp: ${formatDate(c.expiresAt)}`
                              : `Update: ${formatDate(c.updatedAt)}`}
                          </div>
                        </td>
                        <td className="px-6 py-3 text-right font-medium text-stone-800">
                          {c.estimatedMediaCount} file
                          <div className="text-[11px] font-normal text-stone-500">
                            {formatBytes(c.estimatedMediaBytes)}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>

      {/* Confirmation modal */}
      {confirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-start gap-3">
              <div className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-rose-100 text-rose-600">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-stone-900">
                  Konfirmasi Pembersihan Permanen
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-stone-600">
                  Anda akan menghapus{" "}
                  <strong>{selectedCandidates.length} undangan</strong> beserta
                  tamu, RSVP, ucapan, dan estimasi{" "}
                  <strong>{formatBytes(selectedMediaBytes)}</strong> file foto
                  terkait. Tindakan ini tidak dapat dibatalkan.
                </p>
                <p className="mt-2 text-[11px] text-emerald-700">
                  Riwayat pesanan, pembayaran, bukti transfer, QRIS, dan aset
                  template tetap aman.
                </p>
              </div>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                className="rounded-lg border border-stone-300 px-3.5 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-50"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleRunCleanup}
                className="rounded-lg bg-rose-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-rose-700"
              >
                Ya, Hapus Sekarang
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
