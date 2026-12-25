"use client";

import { useMemo, useState } from "react";
import { Search, SlidersHorizontal } from "lucide-react";
import { TemplateCard } from "@/components/catalog/template-card";
import { cn } from "@/lib/utils";
import type {
  CatalogCategory,
  CatalogTemplate,
  TemplateSortOption,
} from "@/modules/catalog/types";

interface TemplateCatalogBrowserProps {
  categories: CatalogCategory[];
  templates: CatalogTemplate[];
  initialCategory?: string;
}

const sortLabels: Array<{ value: TemplateSortOption; label: string }> = [
  { value: "featured", label: "Unggulan" },
  { value: "popular", label: "Terpopuler" },
  { value: "newest", label: "Terbaru" },
  { value: "price_asc", label: "Harga Terendah" },
  { value: "price_desc", label: "Harga Tertinggi" },
];

export function TemplateCatalogBrowser({
  categories,
  templates,
  initialCategory = "all",
}: TemplateCatalogBrowserProps) {
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<TemplateSortOption>("featured");

  const filteredTemplates = useMemo(() => {
    let list = [...templates];

    if (selectedCategory !== "all") {
      list = list.filter((item) => item.categorySlug === selectedCategory);
    }

    if (query.trim().length > 0) {
      const q = query.trim().toLowerCase();
      list = list.filter(
        (item) =>
          item.name.toLowerCase().includes(q) ||
          item.categoryName.toLowerCase().includes(q) ||
          (item.description ?? "").toLowerCase().includes(q)
      );
    }

    switch (sort) {
      case "popular":
        list.sort((a, b) => b.usageCount - a.usageCount || b.viewCount - a.viewCount);
        break;
      case "newest":
        list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
        break;
      case "price_asc":
        list.sort((a, b) => a.basePrice - b.basePrice);
        break;
      case "price_desc":
        list.sort((a, b) => b.basePrice - a.basePrice);
        break;
      case "featured":
      default:
        list.sort(
          (a, b) =>
            Number(b.isFeatured) - Number(a.isFeatured) || b.usageCount - a.usageCount
        );
        break;
    }

    return list;
  }, [templates, selectedCategory, query, sort]);

  const hasActiveFilter =
    selectedCategory !== "all" || query.trim().length > 0 || sort !== "featured";

  function resetFilters() {
    setSelectedCategory("all");
    setQuery("");
    setSort("featured");
  }

  return (
    <div>
      {/* Compact Search & Filter Bar */}
      <div className="space-y-3 rounded-2xl border border-stone-200/90 bg-white p-3 shadow-xs sm:p-4">
        <div className="flex items-center gap-2.5">
          <div className="relative min-w-0 flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari template..."
              aria-label="Cari nama template atau kategori"
              className="w-full rounded-xl border border-stone-200 bg-stone-50 py-2 pl-9 pr-3 text-sm text-stone-900 placeholder:text-stone-400 focus:border-[#c59b52] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#c59b52]/20"
            />
          </div>

          <div className="relative shrink-0">
            <SlidersHorizontal className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-stone-500" />
            <select
              id="sort-select"
              aria-label="Urutkan template"
              value={sort}
              onChange={(e) => setSort(e.target.value as TemplateSortOption)}
              className="rounded-xl border border-stone-200 bg-stone-50 py-2 pl-8 pr-7 text-xs font-medium text-stone-800 focus:border-[#c59b52] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#c59b52]/20 sm:text-sm"
            >
              {sortLabels.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Single-Row Scrollable Category Pills */}
        <div className="-mx-1 flex flex-nowrap items-center gap-1.5 overflow-x-auto px-1 pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <button
            type="button"
            onClick={() => setSelectedCategory("all")}
            className={cn(
              "shrink-0 whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-semibold transition",
              selectedCategory === "all"
                ? "border-[#c59b52]/70 bg-[#14100d] text-[#f6e7c4]"
                : "border-stone-200 bg-stone-50 text-stone-700 hover:bg-stone-100"
            )}
          >
            Semua ({templates.length})
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.slug)}
              className={cn(
                "shrink-0 whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-semibold transition",
                selectedCategory === cat.slug
                  ? "border-[#c59b52]/70 bg-[#14100d] text-[#f6e7c4]"
                  : "border-stone-200 bg-stone-50 text-stone-700 hover:bg-stone-100"
              )}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* Results Count + Quick Reset */}
      <div className="mt-5 flex items-center justify-between gap-3">
        <p className="text-xs text-stone-600 sm:text-sm">
          Menampilkan{" "}
          <span className="font-semibold text-stone-900">
            {filteredTemplates.length}
          </span>{" "}
          template
        </p>
        {hasActiveFilter && (
          <button
            type="button"
            onClick={resetFilters}
            className="text-xs font-semibold text-[#9a7330] hover:underline"
          >
            Reset Filter
          </button>
        )}
      </div>

      {/* Grid */}
      {filteredTemplates.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-stone-300 bg-white p-12 text-center">
          <p className="text-sm text-stone-600">
            Tidak ada template yang cocok dengan pencarian Anda.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory("all");
              setQuery("");
              setSort("featured");
            }}
            className="mt-4 rounded-lg border border-stone-300 bg-white px-4 py-2 text-sm font-medium text-stone-800 hover:bg-stone-50"
          >
            Reset Filter
          </button>
        </div>
      ) : (
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredTemplates.map((template) => (
            <TemplateCard key={template.id} template={template} />
          ))}
        </div>
      )}
    </div>
  );
}
