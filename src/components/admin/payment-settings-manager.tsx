"use client";

import { useRef, useState } from "react";
import { CheckCircle2, ImagePlus, Loader2, QrCode, Save, Smartphone } from "lucide-react";
import type { ManualPaymentSettings } from "@/modules/commerce/payment-settings";
import { uploadImageToNeon } from "@/modules/templates/upload-client";
import { isValidMediaSource } from "@/modules/templates/schema";

export function PaymentSettingsManager({
  initialSettings,
}: {
  initialSettings: ManualPaymentSettings;
}) {
  const qrisFileRef = useRef<HTMLInputElement | null>(null);
  const [settings, setSettings] =
    useState<ManualPaymentSettings>(initialSettings);
  const [uploadingQris, setUploadingQris] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleQrisUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setError(null);
    setUploadingQris(true);
    try {
      const result = await uploadImageToNeon(file, "qris_image");
      if (result.asset) {
        setSettings((prev) => ({ ...prev, qrisImageUrl: result.asset!.url }));
        setFeedback("Gambar QRIS berhasil diunggah ke Neon. Jangan lupa klik Simpan Pengaturan.");
      } else {
        setError(result.error ?? "Gagal mengunggah gambar QRIS.");
      }
    } catch {
      setError("Gagal mengunggah gambar QRIS.");
    } finally {
      setUploadingQris(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    setError(null);

    try {
      const res = await fetch("/api/admin/payment-settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      const data = (await res.json()) as { error?: string; message?: string };
      if (!res.ok) {
        setError(data.error ?? "Gagal menyimpan pengaturan.");
      } else {
        setFeedback(
          data.message ?? "Pengaturan DANA & QRIS berhasil disimpan."
        );
      }
    } catch {
      setError("Koneksi gagal saat menyimpan.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
          {error}
        </div>
      )}
      {feedback && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        {/* DANA Settings */}
        <section className="space-y-4 rounded-2xl border border-stone-200 bg-white p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-sky-50 text-sky-700">
                <Smartphone className="h-4 w-4" />
              </span>
              <div>
                <h2 className="text-base font-bold text-stone-900">
                  Pembayaran DANA
                </h2>
                <p className="text-xs text-stone-500">
                  Transfer manual ke nomor DANA admin
                </p>
              </div>
            </div>

            <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold">
              <input
                type="checkbox"
                checked={settings.danaEnabled}
                onChange={(e) =>
                  setSettings((prev) => ({
                    ...prev,
                    danaEnabled: e.target.checked,
                  }))
                }
                className="h-4 w-4 accent-stone-900"
              />
              Aktif
            </label>
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700">
              Nomor DANA
            </label>
            <input
              type="text"
              value={settings.danaNumber}
              onChange={(e) =>
                setSettings((prev) => ({ ...prev, danaNumber: e.target.value }))
              }
              placeholder="Contoh: 081234567890"
              className="mt-1.5 w-full rounded-lg border border-stone-300 px-3.5 py-2 text-sm text-stone-900"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700">
              Atas Nama Akun DANA
            </label>
            <input
              type="text"
              value={settings.danaAccountName}
              onChange={(e) =>
                setSettings((prev) => ({
                  ...prev,
                  danaAccountName: e.target.value,
                }))
              }
              placeholder="Contoh: YUMNA Digital / Nama Pemilik"
              className="mt-1.5 w-full rounded-lg border border-stone-300 px-3.5 py-2 text-sm text-stone-900"
            />
          </div>
        </section>

        {/* QRIS Settings */}
        <section className="space-y-4 rounded-2xl border border-stone-200 bg-white p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-800">
                <QrCode className="h-4 w-4" />
              </span>
              <div>
                <h2 className="text-base font-bold text-stone-900">
                  Pembayaran QRIS
                </h2>
                <p className="text-xs text-stone-500">
                  Tampilkan kode QRIS statis milik admin
                </p>
              </div>
            </div>

            <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold">
              <input
                type="checkbox"
                checked={settings.qrisEnabled}
                onChange={(e) =>
                  setSettings((prev) => ({
                    ...prev,
                    qrisEnabled: e.target.checked,
                  }))
                }
                className="h-4 w-4 accent-stone-900"
              />
              Aktif
            </label>
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700">
              Nama Merchant / Label QRIS
            </label>
            <input
              type="text"
              value={settings.qrisLabel}
              onChange={(e) =>
                setSettings((prev) => ({ ...prev, qrisLabel: e.target.value }))
              }
              placeholder="QRIS YUMNA Official"
              className="mt-1.5 w-full rounded-lg border border-stone-300 px-3.5 py-2 text-sm text-stone-900"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700">
              Gambar QRIS (Tersimpan di Neon)
            </label>
            <input
              ref={qrisFileRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={handleQrisUpload}
            />
            <div className="mt-1.5 flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={uploadingQris}
                onClick={() => qrisFileRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-stone-50 px-3 py-2 text-xs font-semibold text-stone-800 hover:bg-stone-100"
              >
                {uploadingQris ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <ImagePlus className="h-3.5 w-3.5 text-amber-700" />
                )}
                {uploadingQris ? "Mengunggah QRIS..." : "Upload Gambar QRIS"}
              </button>
              <input
                type="text"
                value={settings.qrisImageUrl}
                onChange={(e) =>
                  setSettings((prev) => ({
                    ...prev,
                    qrisImageUrl: e.target.value,
                  }))
                }
                placeholder="/api/media/... atau URL gambar QRIS"
                className="flex-1 rounded-lg border border-stone-300 px-3 py-2 text-xs text-stone-900"
              />
            </div>

            {settings.qrisImageUrl && isValidMediaSource(settings.qrisImageUrl) && (
              <div className="mt-3 flex justify-center rounded-xl border border-stone-200 bg-stone-50 p-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={settings.qrisImageUrl}
                  alt="Preview QRIS"
                  className="max-h-56 w-auto rounded-lg object-contain"
                />
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Instructions */}
      <section className="rounded-2xl border border-stone-200 bg-white p-6">
        <label className="block text-xs font-semibold text-stone-700">
          Instruksi Pembayaran untuk Pelanggan
        </label>
        <textarea
          rows={3}
          value={settings.instructions}
          onChange={(e) =>
            setSettings((prev) => ({ ...prev, instructions: e.target.value }))
          }
          className="mt-1.5 w-full rounded-lg border border-stone-300 px-3.5 py-2.5 text-sm text-stone-900"
        />

        <div className="mt-4 flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-stone-900 px-6 py-2.5 text-xs font-semibold text-amber-100 hover:bg-stone-800 disabled:opacity-60"
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            Simpan Pengaturan Pembayaran
          </button>
        </div>
      </section>
    </form>
  );
}
