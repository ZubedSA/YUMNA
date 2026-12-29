import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  Layers,
  MailOpen,
  Sparkles,
} from "lucide-react";
import { formatRupiah } from "@/lib/utils";
import { MonogramCrest } from "@/components/ornaments/luxury-ornaments";
import { WhatsappConciergeButton } from "@/components/catalog/whatsapp-concierge-button";
import {
  getActivePackages,
  getTemplateBySlug,
} from "@/modules/catalog/repository";
import { getStartingPackagePrice } from "@/modules/catalog/pricing-helper";
import { getWhatsappConciergeSettings } from "@/modules/commerce/whatsapp-concierge";
import { withTemplateAssetVersion } from "@/modules/templates/asset-version";

interface TemplateDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: TemplateDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const [template, packages, whatsappSettings] = await Promise.all([
    getTemplateBySlug(slug),
    getActivePackages(),
    getWhatsappConciergeSettings(),
  ]);
  if (!template) return { title: "Template Tidak Ditemukan" };

  const title = `${template.name} — Undangan ${template.categoryName}`;
  const description =
    template.description ??
    `Detail dan demo sinematik template undangan digital ${template.name}.`;
  const rawCover = template.thumbnailUrl || template.demoData.coverImageUrl || "";
  const ogImage = rawCover
    ? withTemplateAssetVersion(rawCover)
    : "/images/brand/og-yumna.png";

  return {
    title,
    description,
    openGraph: {
      type: "website",
      locale: "id_ID",
      siteName: "YUMNA",
      title,
      description,
      url: `/templates/${slug}`,
      images: [{ url: ogImage, alt: template.name }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
  };
}

export default async function TemplateDetailPage({
  params,
}: TemplateDetailPageProps) {
  const { slug } = await params;
  const [template, packages, whatsappSettings] = await Promise.all([
    getTemplateBySlug(slug),
    getActivePackages(),
    getWhatsappConciergeSettings(),
  ]);

  if (!template) {
    notFound();
  }

  const { demoData } = template;
  const startingPrice = getStartingPackagePrice(packages);
  const coverSrc = withTemplateAssetVersion(
    template.thumbnailUrl || demoData.coverImageUrl || ""
  );
  const stageDark = demoData.stageDarkColor || "#18120e";

  return (
    <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
      <Link
        href="/templates"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-600 hover:text-stone-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Kembali ke Katalog Desain
      </Link>

      <div className="mt-8 grid items-start gap-12 lg:grid-cols-12">
        {/* Realistic Smartphone Cinematic Mockup */}
        <div className="lg:col-span-5">
          <div className="mx-auto max-w-[360px] rounded-[42px] border-[8px] border-stone-900 bg-stone-900 p-1.5 shadow-[0_30px_80px_rgba(20,15,10,0.28)]">
            <div
              className="relative flex aspect-[9/17] flex-col justify-between overflow-hidden rounded-[32px] text-center text-white"
              style={{ backgroundColor: stageDark }}
            >
              {coverSrc && (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={coverSrc}
                  alt={template.name}
                  className="animate-ken-burns absolute inset-0 h-full w-full object-cover object-top"
                />
              )}
              <div
                className="absolute inset-0"
                style={{
                  background: `linear-gradient(180deg, rgba(10,8,7,0.5) 0%, rgba(10,8,7,0.15) 38%, rgba(10,8,7,0.78) 72%, ${stageDark} 100%)`,
                }}
              />
              <div
                className="pointer-events-none absolute inset-3 rounded-[24px] border"
                style={{ borderColor: `${demoData.themeAccent}55` }}
              />

              <div className="relative z-10 flex flex-col items-center pt-8">
                <MonogramCrest
                  title={demoData.title}
                  accentColor={demoData.themeAccent}
                  textColor="#fff8eb"
                  className="h-14 w-14"
                />
                <p className="mt-3 text-[9px] font-semibold uppercase tracking-[0.28em] text-amber-200">
                  {demoData.eyebrow}
                </p>
              </div>

              <div className="relative z-10 px-5 pb-8">
                <h2 className="font-script text-5xl text-[#fffaf0] drop-shadow">
                  {demoData.title}
                </h2>
                <div
                  className="mx-auto mt-4 rounded-2xl border px-4 py-3 backdrop-blur-md"
                  style={{
                    backgroundColor: "rgba(18,14,12,0.52)",
                    borderColor: `${demoData.themeAccent}55`,
                  }}
                >
                  <p className="text-[9px] uppercase tracking-[0.2em] text-white/70">
                    Kepada Bapak / Ibu / Saudara/i
                  </p>
                  <p className="mt-1 font-display text-lg font-semibold text-white">
                    Fulan
                  </p>
                </div>

                <Link
                  href={`/templates/${template.slug}/demo`}
                  className="mt-4 inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-[11px] font-bold uppercase tracking-widest text-stone-950 shadow-lg transition hover:scale-[1.02]"
                  style={{
                    background: `linear-gradient(135deg, ${demoData.themeAccent} 0%, #ead09c 50%, ${demoData.themeAccent} 100%)`,
                  }}
                >
                  <MailOpen className="h-3.5 w-3.5" />
                  Buka Demo Utuh
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Details & Specs */}
        <div className="lg:col-span-7">
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={`/categories/${template.categorySlug}`}
              className="rounded-full bg-stone-200/80 px-3 py-1 text-xs font-semibold text-stone-800 hover:bg-stone-300"
            >
              {template.categoryName}
            </Link>
            {demoData.styleLabel && (
              <span className="inline-flex items-center gap-1 rounded-full border border-amber-300 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-900">
                <Sparkles className="h-3 w-3" />
                {demoData.styleLabel}
              </span>
            )}
            <span className="inline-flex items-center gap-1 rounded-full bg-stone-100 px-3 py-1 text-xs font-medium text-stone-600">
              <Layers className="h-3 w-3" />v{template.version}
            </span>
          </div>

          <h1 className="mt-4 font-display text-4xl font-bold tracking-tight text-stone-900 sm:text-5xl">
            {template.name}
          </h1>

          {template.description && (
            <p className="mt-4 text-sm leading-relaxed text-stone-600 sm:text-base">
              {template.description}
            </p>
          )}

          <div className="mt-7 rounded-3xl border border-stone-200 bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-stone-500">
                  Harga Mengikuti Paket
                </p>
                <p className="mt-1 font-display text-4xl font-bold text-stone-900">
                  {startingPrice > 0
                    ? `Mulai ${formatRupiah(startingPrice)}`
                    : "Sesuai Paket"}
                </p>
              </div>
              <p className="text-xs text-stone-500">
                Dipilih oleh{" "}
                <strong className="text-stone-800">
                  {template.usageCount.toLocaleString("id-ID")}
                </strong>{" "}
                penyelenggara acara
              </p>
            </div>

            {packages.length > 0 && (
              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-stone-100 pt-4 text-xs">
                {packages.map((pkg) => (
                  <span
                    key={pkg.id}
                    className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 bg-stone-50 px-3 py-1 text-stone-700"
                  >
                    <strong className="text-stone-900">{pkg.name}</strong>
                    <span>{formatRupiah(pkg.price)}</span>
                  </span>
                ))}
                <Link
                  href="/pricing"
                  className="ml-auto text-[11px] font-semibold text-amber-800 hover:underline"
                >
                  Bandingkan Paket &rarr;
                </Link>
              </div>
            )}

            <div className="mt-6 space-y-3">
              <div className="flex flex-col gap-3 sm:flex-row">
                <Link
                  href={`/templates/${template.slug}/demo`}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border-2 border-stone-900 bg-white px-5 py-3.5 text-sm font-bold text-stone-900 transition hover:bg-stone-50"
                >
                  <Eye className="h-4 w-4" />
                  Rasakan Demo Sinematik
                </Link>
                <Link
                  href={`/studio?template=${template.slug}`}
                  className="inline-flex flex-1 items-center justify-center rounded-xl bg-stone-900 px-5 py-3.5 text-sm font-bold text-amber-100 transition hover:bg-stone-800"
                >
                  Edit Sendiri di Studio &rarr;
                </Link>
              </div>

              {whatsappSettings.enabled && (
                <div className="space-y-1.5 pt-1">
                  <WhatsappConciergeButton
                    settings={whatsappSettings}
                    template={{
                      name: template.name,
                      slug: template.slug,
                      categoryName: template.categoryName,
                      startingPrice,
                    }}
                    packages={packages.map((p) => ({
                      id: p.id,
                      name: p.name,
                      slug: p.slug,
                      price: p.price,
                      activeDays: p.activeDays,
                      isPopular: p.isPopular,
                    }))}
                  />
                  <p className="text-center text-[11px] text-stone-500">
                    {whatsappSettings.serviceNote}
                  </p>
                </div>
              )}
            </div>
          </div>

          <div className="mt-8">
            <h2 className="font-display text-2xl font-bold text-stone-900">
              Elemen Sinematik &amp; Fitur Interaktif
            </h2>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {template.features.map((feat) => (
                <li
                  key={feat.featureKey}
                  className="flex items-start gap-2.5 rounded-2xl border border-stone-200 bg-white p-4 text-sm text-stone-700"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                  <span>{feat.label}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </main>
  );
}
