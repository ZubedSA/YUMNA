import type { Metadata } from "next";
import Link from "next/link";
import { FaqAccordion } from "@/components/public/faq-accordion";
import { getActiveFaqs } from "@/modules/catalog/repository";

export const metadata: Metadata = {
  title: "FAQ",
  description:
    "Pertanyaan yang sering diajukan mengenai cara membuat undangan digital, pembayaran, dan pengelolaan acara di YUMNA.",
};

export default async function FaqPage() {
  const faqs = await getActiveFaqs();

  return (
    <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
      <div className="text-center">
        <span className="text-xs font-semibold uppercase tracking-wider text-amber-700">
          Pusat Bantuan
        </span>
        <h1 className="mt-1.5 text-3xl font-bold tracking-tight text-stone-900">
          Pertanyaan yang Sering Ditanyakan
        </h1>
        <p className="mt-3 text-sm text-stone-600 sm:text-base">
          Temukan jawaban cepat tentang penggunaan platform, paket, dan keamanan
          transaksi di YUMNA.
        </p>
      </div>

      <div className="mt-10">
        <FaqAccordion items={faqs} />
      </div>

      <div className="mt-10 rounded-2xl border border-stone-200 bg-white p-6 text-center">
        <p className="text-sm text-stone-600">
          Belum menemukan jawaban yang Anda cari?
        </p>
        <Link
          href="/contact"
          className="mt-3 inline-flex rounded-lg bg-stone-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-stone-800"
        >
          Hubungi Tim YUMNA
        </Link>
      </div>
    </main>
  );
}
