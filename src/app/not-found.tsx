import Link from "next/link";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col bg-stone-50 text-stone-900">
      <SiteHeader />
      <main className="flex flex-1 flex-col items-center justify-center px-4 py-20 text-center">
        <span className="text-xs font-semibold uppercase tracking-widest text-amber-700">
          404
        </span>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-stone-900">
          Halaman Tidak Ditemukan
        </h1>
        <p className="mt-3 max-w-md text-sm text-stone-600">
          Maaf, halaman yang Anda cari tidak tersedia atau telah dipindahkan.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href="/"
            className="rounded-lg bg-stone-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-stone-800"
          >
            Kembali ke Beranda
          </Link>
          <Link
            href="/templates"
            className="rounded-lg border border-stone-300 bg-white px-5 py-2.5 text-sm font-semibold text-stone-800 hover:bg-stone-100"
          >
            Lihat Template
          </Link>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
