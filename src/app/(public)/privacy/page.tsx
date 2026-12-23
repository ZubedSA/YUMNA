import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Kebijakan Privasi",
  description:
    "Kebijakan privasi YUMNA mengenai pengumpulan, penggunaan, penyimpanan, dan perlindungan data pribadi pelanggan.",
};

export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
      <h1 className="text-3xl font-bold tracking-tight text-stone-900">
        Kebijakan Privasi
      </h1>
      <p className="mt-2 text-xs text-stone-500">
        Terakhir diperbarui: Desember 2026
      </p>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-stone-700">
        <section>
          <h2 className="text-base font-semibold text-stone-900">
            1. Data yang Kami Kumpulkan
          </h2>
          <p className="mt-2">
            YUMNA hanya mengumpulkan data yang diperlukan untuk menjalankan
            layanan, seperti nama, email, nomor telepon opsional, data acara yang
            Anda masukkan pada undangan, serta informasi transaksi pembayaran.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-stone-900">
            2. Penggunaan Data
          </h2>
          <p className="mt-2">
            Data digunakan untuk menyediakan editor undangan, menampilkan halaman
            undangan publik sesuai pengaturan publikasi Anda, memproses
            pembayaran, mengirim notifikasi layanan, dan meningkatkan kualitas
            platform.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-stone-900">
            3. Keamanan &amp; Penyimpanan
          </h2>
          <p className="mt-2">
            Password disimpan dalam bentuk terenkripsi (hash). File media
            pelanggan disimpan terpisah dengan kontrol akses, dan seluruh
            verifikasi pembayaran dilakukan pada sisi server.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-stone-900">
            4. Hak Pelanggan
          </h2>
          <p className="mt-2">
            Anda berhak mengakses, memperbarui, maupun mengajukan penghapusan
            data akun Anda melalui halaman kontak atau email ke{" "}
            <span className="font-medium text-stone-900">halo@yumna.id</span>.
          </p>
        </section>
      </div>
    </main>
  );
}
