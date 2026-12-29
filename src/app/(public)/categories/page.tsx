import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getActiveCategories } from "@/modules/catalog/repository";
import {
  getCategoryCardObjectPosition,
  withTemplateAssetVersion,
} from "@/modules/templates/asset-version";

export const metadata: Metadata = {
  title: "Kategori Undangan",
  description:
    "Jelajahi kategori undangan digital sinematik YUMNA: pernikahan, ulang tahun, pengajian, aqiqah, khitanan, wisuda, dan lainnya.",
};

export default async function CategoriesPage() {
  const categories = await getActiveCategories();

  return (
    <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
      <div className="max-w-2xl">
        <span className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-700">
          Koleksi Multi-Kategori
        </span>
        <h1 className="mt-2 font-display text-4xl font-bold tracking-tight text-stone-900 sm:text-5xl">
          Setiap Momen Memiliki Estetikanya Sendiri
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-stone-600 sm:text-base">
          Dirancang khusus per kategori dengan tipografi, ornamen, dan struktur
          formulir yang relevan tanpa kompromi visual.
        </p>
      </div>

      {categories.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-dashed border-stone-300 bg-white p-12 text-center text-sm text-stone-500">
          Belum ada kategori aktif saat ini.
        </div>
      ) : (
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/categories/${cat.slug}`}
              className="group relative flex flex-col overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-sm transition duration-500 hover:-translate-y-1 hover:shadow-xl"
            >
              <div
                className="relative h-48 overflow-hidden"
                style={{ backgroundColor: cat.accentColor }}
              >
                {cat.imageUrl && (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={withTemplateAssetVersion(cat.imageUrl)}
                    alt={cat.name}
                    className={`h-full w-full object-cover ${getCategoryCardObjectPosition(cat.slug)} transition duration-700 group-hover:scale-105`}
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />
                <span className="absolute right-4 top-4 rounded-full border border-white/25 bg-black/45 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-md">
                  {cat.templateCount} desain
                </span>
                <h2 className="absolute bottom-4 left-5 font-display text-2xl font-bold text-white">
                  {cat.name}
                </h2>
              </div>

              <div className="flex flex-1 flex-col p-6">
                {cat.description && (
                  <p className="flex-1 text-sm leading-relaxed text-stone-600">
                    {cat.description}
                  </p>
                )}

                <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-stone-900 group-hover:text-amber-700">
                  Eksplorasi Koleksi
                  <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}
