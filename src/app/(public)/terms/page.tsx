import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Ketentuan Layanan",
  description:
    "Syarat dan ketentuan penggunaan platform undangan digital YUMNA.",
};

export default function TermsPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
      <h1 className="text-3xl font-bold tracking-tight text-stone-900">
        Ketentuan Layanan
      </h1>
      <p className="mt-2 text-xs text-stone-500">
        Terakhir diperbarui: Desember 2026
      </p>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-stone-700">
        <section>
          <h2 className="text-base font-semibold text-stone-900">
            1. Penggunaan Akun
          </h2>
          <p className="mt-2">
            Pengguna bertanggung jawab menjaga kerahasiaan kredensial akun dan
            seluruh konten yang dipublikasikan melalui undangan digital miliknya.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-stone-900">
            2. Konten yang Diunggah
          </h2>
          <p className="mt-2">
            Pengguna menjamin memiliki hak penggunaan atas foto, video, teks, dan
            musik yang diunggah. Konten yang melanggar hukum atau merugikan pihak
            lain dapat ditangguhkan oleh administrator.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-stone-900">
            3. Transaksi &amp; Masa Aktif
          </h2>
          <p className="mt-2">
            Harga dan hak fitur yang dibeli berlaku sesuai snapshot transaksi
            saat pesanan dibuat. Masa aktif undangan mengikuti paket yang dipilih
            dan dapat diperpanjang sesuai kebijakan layanan yang tersedia.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-stone-900">
            4. Perubahan Layanan
          </h2>
          <p className="mt-2">
            YUMNA dapat memperbarui fitur, harga paket baru, atau ketentuan ini
            dari waktu ke waktu tanpa mengurangi hak transaksi yang telah lunas.
          </p>
        </section>
      </div>
    </main>
  );
}
