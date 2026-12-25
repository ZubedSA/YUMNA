"use client";

import { useState } from "react";
import { CheckCircle2, Loader2, MessageCircle, Save } from "lucide-react";
import {
  normalizeWhatsappNumber,
  type WhatsappConciergeSettings,
} from "@/modules/commerce/whatsapp-concierge-shared";

export function WhatsappConciergeSettingsManager({
  initialSettings,
}: {
  initialSettings: WhatsappConciergeSettings;
}) {
  const [settings, setSettings] =
    useState<WhatsappConciergeSettings>(initialSettings);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    setError(null);

    try {
      const res = await fetch("/api/admin/whatsapp-concierge", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      const data = (await res.json()) as {
        error?: string;
        message?: string;
        settings?: WhatsappConciergeSettings;
      };
      if (!res.ok) {
        setError(data.error ?? "Gagal menyimpan pengaturan WhatsApp.");
      } else {
        if (data.settings) setSettings(data.settings);
        setFeedback(
          data.message ??
            "Pengaturan Layanan Terima Beres (WhatsApp) berhasil disimpan."
        );
      }
    } catch {
      setError("Koneksi gagal saat menyimpan.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-2xl border border-emerald-200 bg-white p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
            <MessageCircle className="h-4 w-4" />
          </span>
          <div>
            <h2 className="text-base font-bold text-stone-900">
              Layanan Terima Beres via WhatsApp (Tanpa Akun)
            </h2>
            <p className="text-xs text-stone-500">
              Menampilkan pop-up singkat di halaman template agar pelanggan bisa
              langsung pesan ke WhatsApp admin tanpa membuat akun.
            </p>
          </div>
        </div>

        <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold">
          <input
            type="checkbox"
            checked={settings.enabled}
            onChange={(e) =>
              setSettings((prev) => ({ ...prev, enabled: e.target.checked }))
            }
            className="h-4 w-4 accent-emerald-700"
          />
          Aktif
        </label>
      </div>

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

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-semibold text-stone-700">
            Nomor WhatsApp Admin
          </label>
          <input
            type="text"
            value={settings.whatsappNumber}
            onChange={(e) =>
              setSettings((prev) => ({
                ...prev,
                whatsappNumber: e.target.value,
              }))
            }
            placeholder="081717594886"
            className="mt-1.5 w-full rounded-lg border border-stone-300 px-3.5 py-2 text-sm text-stone-900"
          />
          <p className="mt-1 text-[11px] text-stone-500">
            Link tujuan: wa.me/{normalizeWhatsappNumber(settings.whatsappNumber)}
          </p>
        </div>

        <div>
          <label className="block text-xs font-semibold text-stone-700">
            Label Tombol / Layanan
          </label>
          <input
            type="text"
            value={settings.serviceLabel}
            onChange={(e) =>
              setSettings((prev) => ({
                ...prev,
                serviceLabel: e.target.value,
              }))
            }
            placeholder="Terima Beres via WhatsApp"
            className="mt-1.5 w-full rounded-lg border border-stone-300 px-3.5 py-2 text-sm text-stone-900"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-stone-700">
          Keterangan Singkat di Halaman Template &amp; Pop-up
        </label>
        <textarea
          rows={2}
          value={settings.serviceNote}
          onChange={(e) =>
            setSettings((prev) => ({ ...prev, serviceNote: e.target.value }))
          }
          className="mt-1.5 w-full rounded-lg border border-stone-300 px-3.5 py-2 text-sm text-stone-900"
        />
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-2.5 text-xs font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
        >
          {saving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          Simpan Pengaturan WhatsApp
        </button>
      </div>
    </form>
  );
}
