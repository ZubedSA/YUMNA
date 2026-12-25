"use client";

import Link from "next/link";
import { RefreshCw, WifiOff } from "lucide-react";

export default function StudioError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const isDbConnection =
    error.message?.includes("Can't reach database server") ||
    error.message?.includes("P1001") ||
    error.message?.includes("Connection timed out");

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#faf7f2] px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-stone-200 bg-white p-8 text-center shadow-sm">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-amber-100 text-amber-700">
          <WifiOff className="h-6 w-6" />
        </div>
        <h1 className="font-display text-2xl font-bold text-stone-900">
          {isDbConnection
            ? "Database Sedang Bangun"
            : "Studio Gagal Dimuat"}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-stone-600">
          {isDbConnection
            ? "Koneksi ke server database Neon sempat terputus atau sedang bangun dari mode hemat daya. Tunggu beberapa detik lalu coba lagi."
            : "Terjadi gangguan sementara saat memuat undangan Anda. Silakan coba muat ulang halaman."}
        </p>
        <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
          <button
            type="button"
            onClick={() => reset()}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-stone-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-stone-800"
          >
            <RefreshCw className="h-4 w-4" />
            Coba Lagi
          </button>
          <Link
            href="/dashboard"
            className="inline-flex items-center justify-center rounded-xl border border-stone-300 bg-white px-5 py-2.5 text-sm font-semibold text-stone-700 transition hover:bg-stone-50"
          >
            Kembali ke Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
