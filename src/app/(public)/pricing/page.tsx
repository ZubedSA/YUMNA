import type { Metadata } from "next";
import Link from "next/link";
import { PricingCards } from "@/components/public/pricing-cards";
import { FaqAccordion } from "@/components/public/faq-accordion";
import { getActiveFaqs, getActivePackages } from "@/modules/catalog/repository";

export const metadata: Metadata = {
  title: "Paket & Harga",
  description:
    "Pilihan paket undangan digital YUMNA dengan masa aktif fleksibel, fitur RSVP, buku tamu, musik, dan hadiah digital.",
};

export default async function PricingPage() {
  const [packages, faqs] = await Promise.all([
    getActivePackages(),
    getActiveFaqs(),
  ]);

  return (
    <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
      <div className="mx-auto max-w-2xl text-center">
        <span className="text-xs font-semibold uppercase tracking-wider text-amber-700">
          Paket &amp; Harga
        </span>
        <h1 className="mt-1.5 text-3xl font-bold tracking-tight text-stone-900 sm:text-4xl">
          Harga Jelas untuk Setiap Kebutuhan
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-stone-600 sm:text-base">
          Pilih paket sesuai masa aktif dan kapasitas media acara Anda. Harga di
          bawah adalah simulasi awal yang dapat disesuaikan administrator.
        </p>
      </div>

      <div className="mt-12">
        <PricingCards packages={packages} />
      </div>

      <section className="mx-auto mt-20 max-w-3xl">
        <h2 className="text-center text-2xl font-bold text-stone-900">
          Pertanyaan Seputar Paket &amp; Pembayaran
        </h2>
        <div className="mt-6">
          <FaqAccordion items={faqs.slice(0, 4)} />
        </div>
        <p className="mt-6 text-center text-sm text-stone-600">
          Masih punya pertanyaan?{" "}
          <Link
            href="/contact"
            className="font-semibold text-stone-900 hover:text-amber-700"
          >
            Hubungi tim kami
          </Link>
        </p>
      </section>
    </main>
  );
}
