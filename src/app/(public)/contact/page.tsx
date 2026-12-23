import type { Metadata } from "next";
import { Clock, Mail, MapPin } from "lucide-react";
import { ContactForm } from "@/components/public/contact-form";

export const metadata: Metadata = {
  title: "Kontak",
  description:
    "Hubungi tim YUMNA untuk pertanyaan produk, bantuan pemesanan, maupun kerja sama.",
};

export default function ContactPage() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16">
      <div className="max-w-2xl">
        <span className="text-xs font-semibold uppercase tracking-wider text-amber-700">
          Hubungi Kami
        </span>
        <h1 className="mt-1.5 text-3xl font-bold tracking-tight text-stone-900">
          Ada Pertanyaan? Kami Siap Membantu
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-stone-600 sm:text-base">
          Kirimkan pesan melalui formulir di bawah ini untuk pertanyaan seputar
          template, paket, pembayaran, atau kendala teknis.
        </p>
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-4">
          <div className="rounded-2xl border border-stone-200 bg-white p-5">
            <Mail className="h-5 w-5 text-amber-700" />
            <h2 className="mt-3 text-sm font-semibold text-stone-900">Email</h2>
            <p className="mt-1 text-sm text-stone-600">halo@yumna.id</p>
          </div>
          <div className="rounded-2xl border border-stone-200 bg-white p-5">
            <Clock className="h-5 w-5 text-amber-700" />
            <h2 className="mt-3 text-sm font-semibold text-stone-900">
              Jam Operasional
            </h2>
            <p className="mt-1 text-sm text-stone-600">
              Senin – Sabtu, 09.00 – 17.00 WIB
            </p>
          </div>
          <div className="rounded-2xl border border-stone-200 bg-white p-5">
            <MapPin className="h-5 w-5 text-amber-700" />
            <h2 className="mt-3 text-sm font-semibold text-stone-900">Lokasi</h2>
            <p className="mt-1 text-sm text-stone-600">Indonesia</p>
          </div>
        </div>

        <div className="rounded-2xl border border-stone-200 bg-white p-6 sm:p-8 lg:col-span-8">
          <ContactForm />
        </div>
      </div>
    </main>
  );
}
