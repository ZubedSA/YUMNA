import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, HeartHandshake, ShieldCheck, Sparkles } from "lucide-react";

export const metadata: Metadata = {
  title: "Tentang YUMNA",
  description:
    "Kenali visi, misi, dan nilai utama YUMNA sebagai platform undangan digital multi-kategori Indonesia.",
};

const missions = [
  "Menyediakan desain undangan berkualitas tinggi untuk berbagai kategori acara.",
  "Mempermudah proses pembuatan undangan tanpa keahlian teknis.",
  "Memberikan fleksibilitas personalisasi dengan tetap menjaga estetika desain.",
  "Menghadirkan pengalaman penggunaan yang cepat dan nyaman di perangkat mobile.",
  "Mengembangkan sistem template modular yang terus bertumbuh.",
  "Menjaga keamanan data pelanggan serta keandalan transaksi.",
];

const values = [
  {
    icon: Sparkles,
    title: "Mudah & Fleksibel",
    description: "Formulir menyesuaikan template sehingga tidak ada kolom yang membingungkan.",
  },
  {
    icon: HeartHandshake,
    title: "Multi-Kategori",
    description: "Hadir untuk pernikahan, ulang tahun, pengajian, aqiqah, khitanan, wisuda, dan lainnya.",
  },
  {
    icon: ShieldCheck,
    title: "Aman & Terkendali",
    description: "Privasi data pelanggan dan verifikasi pembayaran server-side menjadi prioritas.",
  },
];

export default function AboutPage() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16">
      <div className="max-w-3xl">
        <span className="text-xs font-semibold uppercase tracking-wider text-amber-700">
          Tentang Kami
        </span>
        <h1 className="mt-1.5 text-3xl font-bold tracking-tight text-stone-900 sm:text-4xl">
          Memudahkan Siapa Pun Membuat Undangan Digital Profesional
        </h1>
        <p className="mt-4 text-base leading-relaxed text-stone-600">
          YUMNA adalah platform SaaS undangan digital yang dirancang khusus untuk
          kebutuhan acara di Indonesia. Kami memisahkan desain template, komponen
          visual, dan data acara agar setiap pelanggan mendapatkan pengalaman
          pembuatan undangan yang rapi, cepat, dan aman.
        </p>
      </div>

      <section className="mt-12 grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-stone-200 bg-white p-7">
          <h2 className="text-lg font-bold text-stone-900">Visi</h2>
          <p className="mt-3 text-sm leading-relaxed text-stone-600">
            Menjadi platform undangan digital yang memudahkan siapa pun membuat
            undangan berkualitas profesional untuk berbagai acara.
          </p>
        </div>

        <div className="rounded-2xl border border-stone-200 bg-white p-7">
          <h2 className="text-lg font-bold text-stone-900">Misi</h2>
          <ul className="mt-3 space-y-2.5 text-sm text-stone-600">
            {missions.map((mission) => (
              <li key={mission} className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                <span>{mission}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="mt-12 grid gap-6 sm:grid-cols-3">
        {values.map(({ icon: Icon, title, description }) => (
          <div
            key={title}
            className="rounded-2xl border border-stone-200 bg-white p-6"
          >
            <Icon className="h-5 w-5 text-amber-700" />
            <h3 className="mt-4 text-base font-semibold text-stone-900">
              {title}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-stone-600">
              {description}
            </p>
          </div>
        ))}
      </section>

      <div className="mt-14 rounded-2xl bg-stone-900 px-6 py-10 text-center text-white sm:px-10">
        <h2 className="text-xl font-bold sm:text-2xl">
          Ingin Melihat Pilihan Desain Kami?
        </h2>
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <Link
            href="/templates"
            className="rounded-lg bg-amber-500 px-5 py-2.5 text-sm font-semibold text-stone-950 hover:bg-amber-400"
          >
            Jelajahi Template
          </Link>
          <Link
            href="/contact"
            className="rounded-lg border border-stone-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-stone-800"
          >
            Hubungi Kami
          </Link>
        </div>
      </div>
    </main>
  );
}
