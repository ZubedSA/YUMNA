import type { Metadata } from "next";
import { TemplateCatalogBrowser } from "@/components/catalog/template-catalog-browser";
import {
  getActiveCategories,
  getActivePackages,
  getTemplates,
} from "@/modules/catalog/repository";
import { getStartingPackagePrice } from "@/modules/catalog/pricing-helper";

export const metadata: Metadata = {
  title: "Katalog Template",
  description:
    "Pilih desain undangan digital responsif untuk pernikahan, ulang tahun, pengajian, aqiqah, khitanan, dan wisuda.",
};

interface TemplatesPageProps {
  searchParams: Promise<{ category?: string }>;
}

export default async function TemplatesPage({ searchParams }: TemplatesPageProps) {
  const { category } = await searchParams;
  const [categories, templates, packages] = await Promise.all([
    getActiveCategories(),
    getTemplates({ sort: "featured" }),
    getActivePackages(),
  ]);
  const startingPrice = getStartingPackagePrice(packages);

  return (
    <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
      <div className="max-w-2xl">
        <span className="text-xs font-semibold uppercase tracking-wider text-amber-700">
          Katalog Desain
        </span>
        <h1 className="mt-1.5 text-3xl font-bold tracking-tight text-stone-900">
          Temukan Template Undangan Terbaik
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-stone-600 sm:text-base">
          Coba demo interaktif sebelum memilih. Seluruh template mendukung
          personalisasi nama tamu dan tampil optimal di perangkat mobile.
        </p>
      </div>

      <div className="mt-8">
        <TemplateCatalogBrowser
          categories={categories}
          templates={templates}
          initialCategory={category || "all"}
          startingPrice={startingPrice}
        />
      </div>
    </main>
  );
}
