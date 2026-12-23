"use client";

import { useState } from "react";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";

interface ProfileFormProps {
  initialName: string;
  email: string;
  initialPhone: string;
}

export function ProfileForm({
  initialName,
  email,
  initialPhone,
}: ProfileFormProps) {
  const [name, setName] = useState(initialName);
  const [phone, setPhone] = useState(initialPhone);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSuccess(null);
    setIsLoading(true);

    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          phone,
          currentPassword: currentPassword || undefined,
          newPassword: newPassword || undefined,
        }),
      });
      const data = (await res.json()) as { error?: string; message?: string };

      if (!res.ok) {
        setError(data.error ?? "Gagal memperbarui profil.");
      } else {
        setSuccess(data.message ?? "Profil berhasil diperbarui.");
        setCurrentPassword("");
        setNewPassword("");
      }
    } catch {
      setError("Koneksi gagal saat menyimpan profil.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="max-w-xl space-y-4 rounded-2xl border border-stone-200 bg-white p-6"
    >
      {error && (
        <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-800">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      <div>
        <label className="block text-xs font-semibold text-stone-700">
          Email Akun
        </label>
        <input
          type="email"
          disabled
          value={email}
          className="mt-1.5 w-full rounded-lg border border-stone-200 bg-stone-100 px-3.5 py-2.5 text-sm text-stone-500"
        />
      </div>

      <div>
        <label
          htmlFor="p-name"
          className="block text-xs font-semibold text-stone-700"
        >
          Nama Lengkap
        </label>
        <input
          id="p-name"
          type="text"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="mt-1.5 w-full rounded-lg border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 focus:border-stone-900 focus:outline-none"
        />
      </div>

      <div>
        <label
          htmlFor="p-phone"
          className="block text-xs font-semibold text-stone-700"
        >
          Nomor WhatsApp
        </label>
        <input
          id="p-phone"
          type="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="08xxxxxxxxxx"
          className="mt-1.5 w-full rounded-lg border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 focus:border-stone-900 focus:outline-none"
        />
      </div>

      <div className="border-t border-stone-200 pt-4">
        <p className="text-xs font-semibold text-stone-900">
          Ubah Password (Opsional)
        </p>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <div>
            <label
              htmlFor="p-curr"
              className="block text-xs font-medium text-stone-600"
            >
              Password Saat Ini
            </label>
            <input
              id="p-curr"
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm text-stone-900 focus:border-stone-900 focus:outline-none"
            />
          </div>
          <div>
            <label
              htmlFor="p-new"
              className="block text-xs font-medium text-stone-600"
            >
              Password Baru
            </label>
            <input
              id="p-new"
              type="password"
              minLength={8}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Min. 8 karakter"
              className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm text-stone-900 focus:border-stone-900 focus:outline-none"
            />
          </div>
        </div>
      </div>

      <button
        type="submit"
        disabled={isLoading}
        className="inline-flex items-center gap-2 rounded-xl bg-stone-900 px-5 py-2.5 text-xs font-semibold text-amber-100 hover:bg-stone-800 disabled:opacity-60"
      >
        {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
        {isLoading ? "Menyimpan..." : "Simpan Perubahan Profil"}
      </button>
    </form>
  );
}
