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

  return (
    <div>
      {/* Filter & Search Bar */}
      <div className="flex flex-col gap-4 rounded-2xl border border-stone-200 bg-white p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 sm:max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari nama template atau kategori..."
              className="w-full rounded-lg border border-stone-300 bg-stone-50 py-2 pl-9 pr-3.5 text-sm text-stone-900 placeholder:text-stone-400 focus:border-stone-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-stone-900/10"
            />
          </div>

          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 text-stone-500" />
            <label htmlFor="sort-select" className="text-xs font-medium text-stone-600">
              Urutkan:
            </label>
            <select
              id="sort-select"
              value={sort}
              onChange={(e) => setSort(e.target.value as TemplateSortOption)}
              className="rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-800 focus:border-stone-900 focus:outline-none"
            >
              {sortLabels.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSelectedCategory("all")}
            className={cn(
              "rounded-full px-3.5 py-1.5 text-xs font-semibold transition",
              selectedCategory === "all"
                ? "bg-stone-900 text-white"
                : "bg-stone-100 text-stone-700 hover:bg-stone-200"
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
                "rounded-full px-3.5 py-1.5 text-xs font-semibold transition",
                selectedCategory === cat.slug
                  ? "bg-stone-900 text-white"
                  : "bg-stone-100 text-stone-700 hover:bg-stone-200"
              )}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* Results Count */}
      <p className="mt-6 text-sm text-stone-600">
        Menampilkan{" "}
        <span className="font-semibold text-stone-900">
          {filteredTemplates.length}
        </span>{" "}
        template
      </p>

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
