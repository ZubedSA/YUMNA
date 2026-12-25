"use client";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="id">
      <body className="flex min-h-screen items-center justify-center bg-[#faf8f5] px-4 text-stone-900">
        <div className="w-full max-w-md rounded-3xl border border-stone-200 bg-white p-8 text-center shadow-sm">
          <h1 className="text-2xl font-bold text-stone-900">
            Aplikasi Sedang Mengalami Gangguan
          </h1>
          <p className="mt-2 text-sm text-stone-600">
            Silakan coba muat ulang halaman. Jika kendala berlanjut, hubungi tim
            YUMNA melalui WhatsApp.
          </p>
          <button
            type="button"
            onClick={() => reset()}
            className="mt-6 rounded-xl bg-[#14100d] px-5 py-2.5 text-sm font-semibold text-[#e6c88b] hover:opacity-95"
          >
            Muat Ulang
          </button>
        </div>
      </body>
    </html>
  );
}
