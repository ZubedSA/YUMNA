import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { TemplateCard } from "@/components/catalog/template-card";
import {
  getActivePackages,
  getCategoryBySlug,
  getTemplates,
} from "@/modules/catalog/repository";
import { getStartingPackagePrice } from "@/modules/catalog/pricing-helper";
import { withTemplateAssetVersion } from "@/modules/templates/asset-version";

interface CategoryDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: CategoryDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);
  if (!category) return { title: "Kategori Tidak Ditemukan" };

  const title = `Template ${category.name}`;
  const description =
    category.description ??
    `Pilihan desain undangan digital untuk acara ${category.name}.`;
  const ogImage = category.imageUrl
    ? withTemplateAssetVersion(category.imageUrl)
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
      url: `/categories/${slug}`,
      images: [{ url: ogImage, alt: category.name }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
  };
}

export default async function CategoryDetailPage({
  params,
}: CategoryDetailPageProps) {
  const { slug } = await params;
  const [category, templates, packages] = await Promise.all([
    getCategoryBySlug(slug),
    getTemplates({ categorySlug: slug, sort: "featured" }),
    getActivePackages(),
  ]);
  const startingPrice = getStartingPackagePrice(packages);

  if (!category) {
    notFound();
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
      <Link
        href="/categories"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-600 hover:text-stone-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Semua Kategori
      </Link>

      <div className="mt-5 flex flex-col justify-between gap-4 border-b border-stone-200 pb-8 sm:flex-row sm:items-end">
        <div className="max-w-2xl">
          <span
            className="inline-flex rounded-full px-3 py-1 text-xs font-semibold text-white"
            style={{ backgroundColor: category.accentColor }}
          >
            {templates.length} template tersedia
          </span>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-stone-900">
            Undangan {category.name}
          </h1>
          {category.description && (
            <p className="mt-2 text-sm leading-relaxed text-stone-600 sm:text-base">
              {category.description}
            </p>
          )}
        </div>
        <Link
          href="/templates"
          className="text-sm font-semibold text-stone-800 hover:text-amber-700"
        >
          Buka Katalog Lengkap &rarr;
        </Link>
      </div>

      {templates.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-dashed border-stone-300 bg-white p-12 text-center">
          <p className="text-sm text-stone-600">
            Template untuk kategori <strong>{category.name}</strong> sedang
            disiapkan.
          </p>
          <Link
            href="/templates"
            className="mt-4 inline-flex rounded-lg bg-stone-900 px-4 py-2 text-sm font-semibold text-white hover:bg-stone-800"
          >
            Jelajahi Template Lainnya
          </Link>
        </div>
      ) : (
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {templates.map((template) => (
            <TemplateCard
              key={template.id}
              template={template}
              startingPrice={startingPrice}
            />
          ))}
        </div>
      )}
    </main>
  );
}
