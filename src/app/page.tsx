import Link from "next/link";
import {
  ArrowRight,
  CalendarHeart,
  CheckCircle2,
  LayoutTemplate,
  MailOpen,
  Palette,
  Send,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Star,
  Zap,
} from "lucide-react";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { FloatingWhatsappButton } from "@/components/layout/floating-whatsapp-button";
import { TemplateCard } from "@/components/catalog/template-card";
import { PricingCards } from "@/components/public/pricing-cards";
import { FaqAccordion } from "@/components/public/faq-accordion";
import { MonogramCrest } from "@/components/ornaments/luxury-ornaments";
import {
  getCategoryCardObjectPosition,
  withTemplateAssetVersion,
} from "@/modules/templates/asset-version";
import {
  getActiveCategories,
  getActiveFaqs,
  getActivePackages,
  getApprovedTestimonials,
  getFeaturedTemplates,
} from "@/modules/catalog/repository";
import { getStartingPackagePrice } from "@/modules/catalog/pricing-helper";
import { getWhatsappConciergeSettings } from "@/modules/commerce/whatsapp-concierge";

const steps = [
  {
    number: "01",
    icon: LayoutTemplate,
    title: "Pilih Koleksi Sinematik",
    description:
      "Jelajahi desain eksklusif sesuai kategori acara—pernikahan, aqiqah, pengajian, ulang tahun, hingga wisuda.",
  },
  {
    number: "02",
    icon: CalendarHeart,
    title: "Isi Form Cerdas",
    description:
      "Formulir otomatis menyesuaikan struktur template pilihan Anda lengkap dengan kisah perjalanan dan jadwal sesi.",
  },
  {
    number: "03",
    icon: Palette,
    title: "Personalisasi Estetika",
    description:
      "Pilih preset arsitektur kartu, nuansa warna emas/velvet, urutan section, dan lihat live preview seketika.",
  },
  {
    number: "04",
    icon: Send,
    title: "Bagikan Tautan Tamu",
    description:
      "Aktifkan tautan unik dengan plakat nama penerima personal, alunan musik latar, dan pantau RSVP secara langsung.",
  },
];

const advantages = [
  {
    icon: Sparkles,
    title: "Art Direction Kelas Butik",
    description:
      "Perpaduan kaligrafi eksklusif, fotografi penuh layar Ken Burns, bingkai lengkung katedral, dan ornamen filigri halus.",
  },
  {
    icon: Smartphone,
    title: "Pengalaman Mobile Sinematik",
    description:
      "Gerbang pembuka interaktif, piringan musik mengambang, navigasi cepat, dan lightbox galeri yang mulus di ponsel.",
  },
  {
    icon: Zap,
    title: "Multi-Kategori Dinamis",
    description:
      "Bukan sekadar undangan pernikahan—mendukung ulang tahun, majelis pengajian, aqiqah, khitanan, dan syukuran wisuda.",
  },
  {
    icon: ShieldCheck,
    title: "Aman & Tidak Kehilangan Data",
    description:
      "Bebas berganti template kapan saja tanpa kehilangan data yang sudah diisi, dengan transaksi terverifikasi server.",
  },
];

export default async function HomePage() {
  const [
    categories,
    featuredTemplates,
    packages,
    testimonials,
    faqs,
    whatsappSettings,
  ] = await Promise.all([
    getActiveCategories(),
    getFeaturedTemplates(4),
    getActivePackages(),
    getApprovedTestimonials(),
    getActiveFaqs(),
    getWhatsappConciergeSettings(),
  ]);

  const startingPrice = getStartingPackagePrice(packages);

  return (
    <div className="flex min-h-screen flex-col bg-[#faf8f5] text-stone-900">
      <SiteHeader />

      <main className="flex-1">
        {/* Luxury Dark-Velvet & Champagne Hero Section */}
        <section className="relative overflow-hidden border-b border-stone-800 bg-[#14100d] text-stone-100">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-35"
            style={{
              background:
                "radial-gradient(circle at 20% 25%, rgba(197, 155, 82, 0.26), transparent 48%), radial-gradient(circle at 82% 70%, rgba(140, 168, 142, 0.16), transparent 45%)",
            }}
          />

          <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <span className="inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-400/10 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-amber-200">
                <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                Atelier Undangan Digital Sinematik Indonesia
              </span>

              <h1 className="mt-6 font-display text-4xl font-bold leading-[1.1] tracking-tight text-white sm:text-6xl">
                Hadirkan Kesan Pertama yang{" "}
                <span className="gold-foil-text italic">Anggun, Mewah,</span>{" "}
                dan Tak Terlupakan
              </h1>

              <p className="mt-6 max-w-xl text-base leading-relaxed text-stone-300 sm:text-lg">
                Rancang undangan digital kelas butik dengan gerbang sampul layar
                penuh, tipografi kaligrafi, ornamen arsitektural, alunan musik
                harmonis, hingga papan kehadiran RSVP real-time untuk setiap
                momen berharga Anda.
              </p>

              <div className="mt-8 flex flex-wrap gap-3.5">
                <Link
                  href="/templates/sakinah-ivory/demo"
                  className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#c59b52] via-[#e6c88b] to-[#c59b52] px-6 py-3.5 text-sm font-bold text-stone-950 shadow-lg transition hover:scale-[1.01]"
                >
                  Rasakan Demo Sinematik
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/templates"
                  className="inline-flex items-center rounded-full border border-white/20 bg-white/5 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/10"
                >
                  Jelajahi Katalog Desain
                </Link>
              </div>

              <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-stone-300">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-amber-300" />
                  5 Preset Estetika Eksklusif
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-amber-300" />
                  Plakat Tamu Personal (?to=)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-amber-300" />
                  Amplop Digital &amp; Lightbox Galeri
                </span>
              </div>
            </div>

            {/* Realistic Cinematic Phone Frame Showcase */}
            <div className="relative lg:col-span-5">
              <div className="mx-auto max-w-[330px] rounded-[42px] border-[7px] border-stone-800 bg-stone-950 p-1.5 shadow-[0_35px_90px_rgba(0,0,0,0.75)]">
                <div className="relative flex aspect-[9/16] flex-col justify-between overflow-hidden rounded-[32px] bg-[#1b130f] text-center text-white">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={withTemplateAssetVersion(
                      "/images/templates/wedding-royal-cover.jpg"
                    )}
                    alt="Preview Sakinah Royal Heritage"
                    decoding="async"
                    fetchPriority="high"
                    className="animate-ken-burns absolute inset-0 h-full w-full object-cover object-top"
                  />
                  <div
                    className="absolute inset-0"
                    style={{
                      background:
                        "linear-gradient(180deg, rgba(10,8,7,0.52) 0%, rgba(10,8,7,0.14) 38%, rgba(10,8,7,0.82) 74%, #1b130f 100%)",
                    }}
                  />
                  <div className="pointer-events-none absolute inset-3 rounded-[24px] border border-[#c59b52]/45" />

                  <div className="relative z-10 flex flex-col items-center pt-7">
                    <MonogramCrest
                      title="Nayla & Rofii"
                      accentColor="#c59b52"
                      textColor="#fff8eb"
                      className="h-12 w-12"
                    />
                    <p className="mt-2.5 text-[8px] font-semibold uppercase tracking-[0.28em] text-amber-200">
                      The Royal Wedding Of
                    </p>
                  </div>

                  <div className="relative z-10 px-5 pb-7">
                    <p className="font-script text-5xl leading-none text-[#fffaf0] drop-shadow">
                      Nayla &amp; Rofii
                    </p>
                    <p className="mt-1.5 font-display text-xs italic text-white/80">
                      14 &middot; 03 &middot; 2027
                    </p>

                    <div className="mx-auto mt-4 rounded-2xl border border-[#c59b52]/45 bg-black/45 px-4 py-2.5 backdrop-blur-md">
                      <p className="text-[8px] uppercase tracking-[0.2em] text-white/70">
                        Kepada Bapak / Ibu / Saudara/i
                      </p>
                      <p className="mt-0.5 font-display text-base font-semibold text-white">
                        Fulan
                      </p>
                    </div>

                    <Link
                      href="/templates/sakinah-ivory/demo?to=Fulan"
                      className="animate-pulse-gold mt-4 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#c59b52] via-[#e7c98c] to-[#c59b52] px-5 py-2.5 text-[10px] font-bold uppercase tracking-[0.18em] text-stone-950 shadow-lg"
                    >
                      <MailOpen className="h-3.5 w-3.5" />
                      Buka Undangan
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Signature Templates Showcase (Moved right below Hero for immediate visual impact!) */}
        <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-800">
                Koleksi Signature
              </span>
              <h2 className="mt-1.5 font-display text-3xl font-bold tracking-tight text-stone-900 sm:text-4xl">
                Desain Sinematik Siap Dipersonalisasi
              </h2>
            </div>
            <Link
              href="/templates"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-stone-900 hover:text-amber-800"
            >
              Lihat Seluruh Koleksi
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid gap-7 sm:grid-cols-2 lg:grid-cols-4">
            {featuredTemplates.map((template) => (
              <TemplateCard
                key={template.id}
                template={template}
                startingPrice={startingPrice}
              />
            ))}
          </div>
        </section>

        {/* Kategori Undangan with Visual Photography */}
        <section className="border-y border-stone-200 bg-white">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
            <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <span className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-800">
                  Multi-Kategori Dinamis
                </span>
                <h2 className="mt-1.5 font-display text-3xl font-bold tracking-tight text-stone-900 sm:text-4xl">
                  Satu Platform untuk Berbagai Perayaan
                </h2>
              </div>
              <Link
                href="/categories"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-stone-900 hover:text-amber-800"
              >
                Semua Kategori
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {categories.slice(0, 6).map((cat) => (
                <Link
                  key={cat.id}
                  href={`/categories/${cat.slug}`}
                  className="group relative flex h-56 flex-col justify-end overflow-hidden rounded-3xl border border-stone-200 p-6 text-white shadow-sm transition duration-500 hover:-translate-y-1 hover:shadow-xl"
                  style={{ backgroundColor: cat.accentColor }}
                >
                  {cat.imageUrl && (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={withTemplateAssetVersion(cat.imageUrl)}
                      alt={cat.name}
                      loading="lazy"
                      decoding="async"
                      className={`absolute inset-0 h-full w-full object-cover ${getCategoryCardObjectPosition(cat.slug)} transition duration-700 group-hover:scale-105`}
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/10" />
                  <span className="absolute right-4 top-4 rounded-full border border-white/20 bg-black/40 px-3 py-1 text-[11px] font-medium text-white backdrop-blur-md">
                    {cat.templateCount} desain
                  </span>

                  <div className="relative z-10">
                    <h3 className="font-display text-2xl font-bold text-white">
                      {cat.name}
                    </h3>
                    {cat.description && (
                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-white/80">
                        {cat.description}
                      </p>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Cara Kerja */}
        <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-800">
              Alur Pembuatan
            </span>
            <h2 className="mt-1.5 font-display text-3xl font-bold tracking-tight text-stone-900 sm:text-4xl">
              Undangan Eksklusif Siap dalam 4 Langkah
            </h2>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map(({ number, icon: Icon, title, description }) => (
              <div
                key={number}
                className="rounded-3xl border border-stone-200 bg-white p-6 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-50 text-amber-800">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="font-display text-xl font-bold text-stone-300">
                    {number}
                  </span>
                </div>
                <h3 className="mt-5 font-display text-xl font-bold text-stone-900">
                  {title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-stone-600 sm:text-sm">
                  {description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Keunggulan */}
        <section className="border-y border-stone-800 bg-[#14100d] text-stone-100">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
            <div className="max-w-2xl">
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-300">
                Standar Kualitas YUMNA
              </span>
              <h2 className="mt-1.5 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Detail Artistik yang Membedakan Acara Anda
              </h2>
            </div>

            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {advantages.map(({ icon: Icon, title, description }) => (
                <div
                  key={title}
                  className="rounded-3xl border border-white/10 bg-white/[0.04] p-6"
                >
                  <Icon className="h-5 w-5 text-amber-300" />
                  <h3 className="mt-4 font-display text-xl font-bold text-white">
                    {title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-stone-300 sm:text-sm">
                    {description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Paket & Harga */}
        <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-800">
              Paket &amp; Harga
            </span>
            <h2 className="mt-1.5 font-display text-3xl font-bold tracking-tight text-stone-900 sm:text-4xl">
              Investasi Jelas Sesuai Kebutuhan Acara
            </h2>
            <p className="mt-3 text-sm text-stone-600">
              Transparan tanpa biaya tersembunyi. Hak paket tersimpan permanen
              sesuai transaksi saat pembelian.
            </p>
          </div>

          <div className="mt-10">
            <PricingCards packages={packages} />
          </div>
        </section>

        {/* Testimoni */}
        <section className="border-y border-stone-200 bg-white">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
            <div className="mx-auto max-w-2xl text-center">
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-800">
                Kesan Pelanggan
              </span>
              <h2 className="mt-1.5 font-display text-3xl font-bold tracking-tight text-stone-900 sm:text-4xl">
                Dipercaya untuk Momen Paling Berarti
              </h2>
            </div>

            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {testimonials.map((item) => (
                <figure
                  key={item.id}
                  className="flex flex-col rounded-3xl border border-stone-200 bg-[#faf8f5] p-7"
                >
                  <div className="flex gap-1 text-amber-500">
                    {Array.from({ length: item.rating }).map((_, idx) => (
                      <Star
                        key={idx}
                        className="h-4 w-4 fill-amber-500 text-amber-500"
                      />
                    ))}
                  </div>
                  <blockquote className="mt-4 flex-1 font-display text-base italic leading-relaxed text-stone-800">
                    &ldquo;{item.content}&rdquo;
                  </blockquote>
                  <figcaption className="mt-5 border-t border-stone-200 pt-4">
                    <p className="text-sm font-bold text-stone-900">
                      {item.authorName}
                    </p>
                    {item.authorRole && (
                      <p className="text-xs text-stone-500">{item.authorRole}</p>
                    )}
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6 sm:py-24">
          <div className="text-center">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-800">
              Pertanyaan Umum
            </span>
            <h2 className="mt-1.5 font-display text-3xl font-bold tracking-tight text-stone-900 sm:text-4xl">
              Sering Ditanyakan
            </h2>
          </div>

          <div className="mt-8">
            <FaqAccordion items={faqs.slice(0, 5)} />
          </div>

          <div className="mt-6 text-center">
            <Link
              href="/faq"
              className="text-sm font-semibold text-stone-800 hover:text-amber-800"
            >
              Lihat semua pertanyaan &rarr;
            </Link>
          </div>
        </section>

        {/* Final CTA */}
        <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
          <div className="rounded-[36px] border border-stone-800 bg-[#14100d] px-6 py-14 text-center text-white sm:px-12 sm:py-20">
            <span className="text-xs font-semibold uppercase tracking-[0.25em] text-amber-300">
              Mulai Hari Ini
            </span>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-5xl">
              Ciptakan Undangan Sinematik Anda Sendiri
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-sm text-stone-300 sm:text-base">
              Coba langsung pengalaman editor interaktif kami tanpa biaya dan
              rasakan bedanya kualitas desain kelas butik.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
              <Link
                href="/studio?template=sakinah-ivory"
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#c59b52] via-[#e6c88b] to-[#c59b52] px-7 py-3.5 text-sm font-bold text-stone-950 transition hover:scale-[1.01]"
              >
                Buka Invitation Studio
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/templates"
                className="inline-flex items-center rounded-full border border-white/20 bg-white/5 px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                Lihat Semua Desain
              </Link>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
      <FloatingWhatsappButton settings={whatsappSettings} />
    </div>
  );
}
