import { unstable_cache } from "next/cache";
import { CACHE_TAGS } from "@/lib/cache";
import { db, withDbRetry } from "@/lib/db";
import {
  FALLBACK_CATEGORIES,
  FALLBACK_FAQS,
  FALLBACK_PACKAGES,
  FALLBACK_TEMPLATES,
  FALLBACK_TESTIMONIALS,
} from "./fallback-data";
import type {
  CatalogCategory,
  CatalogFaq,
  CatalogPackage,
  CatalogTemplate,
  CatalogTestimonial,
  TemplateDemoData,
  TemplateFilterParams,
} from "./types";

function hasDatabaseUrl(): boolean {
  return Boolean(process.env.DATABASE_URL && process.env.DATABASE_URL.trim().length > 0);
}

function getAccentForSlug(slug: string): string {
  const palette: Record<string, string> = {
    pernikahan: "#b45309",
    "ulang-tahun": "#be123c",
    pengajian: "#047857",
    aqiqah: "#0f766e",
    khitanan: "#1d4ed8",
    wisuda: "#4338ca",
    "baby-shower": "#c026d3",
    "acara-keluarga": "#475569",
  };
  return palette[slug] ?? "#334155";
}

function buildFallbackDemoData(name: string, categoryName: string): TemplateDemoData {
  return {
    eyebrow: `Contoh Undangan ${categoryName}`,
    title: name,
    subtitle: "Contoh tampilan undangan menggunakan data simulasi",
    dateLabel: "Sabtu, 14 Maret 2027",
    eventIsoDate: "2027-03-14T09:00:00+07:00",
    timeLabel: "09.00 – 12.00 WIB",
    venueName: "Gedung Serbaguna Nusantara",
    venueAddress: "Jl. Merdeka No. 10, Jakarta Pusat",
    hostLine: "Diselenggarakan oleh Keluarga Besar",
    openingQuote:
      "Kehadiran dan doa restu Anda merupakan kebahagiaan yang sangat berarti bagi kami.",
    themeBg: "#fafaf9",
    themeSurface: "#ffffff",
    themePrimary: "#1c1917",
    themeAccent: "#b45309",
    themeText: "#292524",
    highlights: [
      { label: "Sesi Utama", value: "09.00 – 11.00 WIB", detail: "Ruang Utama" },
      { label: "Ramah Tamah", value: "11.00 – 12.00 WIB", detail: "Area Jamuan" },
    ],
    galleryCaptions: ["Momen 1", "Momen 2", "Momen 3"],
    hasMusic: false,
    hasRsvp: true,
    hasGuestbook: true,
    hasDigitalGift: false,
  };
}

const fetchActiveCategoriesCached = unstable_cache(
  async (): Promise<CatalogCategory[]> => {
    const rows = await withDbRetry(() =>
      db.category.findMany({
        where: { status: "ACTIVE", deletedAt: null },
        orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
        include: {
          _count: {
            select: {
              templates: { where: { status: "ACTIVE", deletedAt: null } },
            },
          },
        },
      })
    );

    if (rows.length === 0) return FALLBACK_CATEGORIES;

    return rows.map((row) => {
      const fallbackCat = FALLBACK_CATEGORIES.find((c) => c.slug === row.slug);
      return {
        id: row.id,
        name: row.name,
        slug: row.slug,
        description: row.description ?? fallbackCat?.description ?? null,
        imageUrl: row.imageUrl?.trim() || fallbackCat?.imageUrl || null,
        sortOrder: row.sortOrder,
        templateCount: row._count.templates,
        accentColor: fallbackCat?.accentColor ?? getAccentForSlug(row.slug),
      };
    });
  },
  ["catalog-active-categories-v1"],
  { revalidate: 300, tags: [CACHE_TAGS.categories, CACHE_TAGS.templates] }
);

export async function getActiveCategories(): Promise<CatalogCategory[]> {
  if (!hasDatabaseUrl()) {
    return FALLBACK_CATEGORIES;
  }

  try {
    return await fetchActiveCategoriesCached();
  } catch {
    return FALLBACK_CATEGORIES;
  }
}

export async function getCategoryBySlug(slug: string): Promise<CatalogCategory | null> {
  const categories = await getActiveCategories();
  return categories.find((c) => c.slug === slug) ?? null;
}

const fetchActiveTemplatesCached = unstable_cache(
  async (): Promise<CatalogTemplate[]> => {
    const rows = await withDbRetry(() =>
      db.template.findMany({
        where: {
          status: "ACTIVE",
          deletedAt: null,
          category: { status: "ACTIVE", deletedAt: null },
        },
        include: {
          category: true,
          features: true,
          versions: {
            where: { status: "PUBLISHED" },
            orderBy: { versionNumber: "desc" },
            take: 1,
          },
        },
      })
    );

    if (rows.length === 0) {
      return [...FALLBACK_TEMPLATES];
    }

    return rows.map((row) => {
      const fallbackMatch = FALLBACK_TEMPLATES.find((t) => t.slug === row.slug);
      const demoConfig = row.demoConfig as Partial<TemplateDemoData> | null;
      return {
        id: row.id,
        categoryId: row.categoryId,
        categoryName: row.category.name,
        categorySlug: row.category.slug,
        name: row.name,
        slug: row.slug,
        description: row.description,
        thumbnailUrl: row.thumbnailUrl?.trim() || fallbackMatch?.thumbnailUrl || null,
        basePrice: row.basePrice,
        isFeatured: row.isFeatured,
        viewCount: row.viewCount,
        usageCount: row.usageCount,
        version: row.versions[0]?.version ?? "2.0.0",
        createdAt: row.createdAt.toISOString(),
        features: row.features
          .filter((f) => f.isEnabled)
          .map((f) => ({
            featureKey: f.featureKey,
            label: f.label,
            description: f.description,
          })),
        demoData:
          demoConfig && demoConfig.title
            ? {
                ...buildFallbackDemoData(row.name, row.category.name),
                ...(fallbackMatch?.demoData ?? {}),
                ...demoConfig,
                coverImageUrl:
                  row.thumbnailUrl?.trim() ||
                  demoConfig.coverImageUrl?.trim() ||
                  fallbackMatch?.demoData.coverImageUrl,
                styleLabel:
                  demoConfig.styleLabel ?? fallbackMatch?.demoData.styleLabel,
                stageDarkColor:
                  demoConfig.stageDarkColor ??
                  fallbackMatch?.demoData.stageDarkColor,
              }
            : fallbackMatch?.demoData ??
              buildFallbackDemoData(row.name, row.category.name),
      };
    });
  },
  ["catalog-active-templates-v1"],
  { revalidate: 300, tags: [CACHE_TAGS.templates, CACHE_TAGS.categories] }
);

export async function getTemplates(
  filters: TemplateFilterParams = {}
): Promise<CatalogTemplate[]> {
  let items: CatalogTemplate[];

  if (!hasDatabaseUrl()) {
    items = [...FALLBACK_TEMPLATES];
  } else {
    try {
      items = [...(await fetchActiveTemplatesCached())];
    } catch {
      items = [...FALLBACK_TEMPLATES];
    }
  }

  // Apply filtering
  if (filters.categorySlug && filters.categorySlug !== "all") {
    items = items.filter((item) => item.categorySlug === filters.categorySlug);
  }

  if (filters.query && filters.query.trim().length > 0) {
    const q = filters.query.trim().toLowerCase();
    items = items.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.categoryName.toLowerCase().includes(q) ||
        (item.description ?? "").toLowerCase().includes(q)
    );
  }

  if (typeof filters.maxPrice === "number" && Number.isFinite(filters.maxPrice)) {
    items = items.filter((item) => item.basePrice <= filters.maxPrice!);
  }

  // Apply sorting
  switch (filters.sort) {
    case "popular":
      items.sort((a, b) => b.usageCount - a.usageCount || b.viewCount - a.viewCount);
      break;
    case "newest":
      items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      break;
    case "price_asc":
      items.sort((a, b) => a.basePrice - b.basePrice);
      break;
    case "price_desc":
      items.sort((a, b) => b.basePrice - a.basePrice);
      break;
    case "featured":
    default:
      items.sort(
        (a, b) => Number(b.isFeatured) - Number(a.isFeatured) || b.usageCount - a.usageCount
      );
      break;
  }

  return items;
}

export async function getFeaturedTemplates(limit = 4): Promise<CatalogTemplate[]> {
  const templates = await getTemplates({ sort: "featured" });
  return templates.slice(0, limit);
}

export async function getTemplateBySlug(slug: string): Promise<CatalogTemplate | null> {
  const templates = await getTemplates();
  return templates.find((t) => t.slug === slug) ?? null;
}

const fetchActivePackagesCached = unstable_cache(
  async (): Promise<CatalogPackage[]> => {
    const rows = await withDbRetry(() =>
      db.package.findMany({
        where: { status: "ACTIVE", deletedAt: null },
        orderBy: [{ sortOrder: "asc" }, { price: "asc" }],
        include: { features: true },
      })
    );

    if (rows.length === 0) return FALLBACK_PACKAGES;

    return rows.map((row) => ({
      id: row.id,
      name: row.name,
      slug: row.slug,
      description: row.description,
      price: row.price,
      activeDays: row.activeDays,
      maxPhotos: row.maxPhotos,
      maxVideos: row.maxVideos,
      isPopular: row.isPopular,
      sortOrder: row.sortOrder,
      features: row.features.map((f) => ({
        featureKey: f.featureKey,
        label: f.label,
        value: f.value,
        isEnabled: f.isEnabled,
      })),
    }));
  },
  ["catalog-active-packages-v1"],
  { revalidate: 300, tags: [CACHE_TAGS.packages] }
);

export async function getActivePackages(): Promise<CatalogPackage[]> {
  if (!hasDatabaseUrl()) {
    return FALLBACK_PACKAGES;
  }

  try {
    return await fetchActivePackagesCached();
  } catch {
    return FALLBACK_PACKAGES;
  }
}

const fetchActiveFaqsCached = unstable_cache(
  async (): Promise<CatalogFaq[]> => {
    const rows = await withDbRetry(() =>
      db.fAQ.findMany({
        where: { isActive: true },
        orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
      })
    );

    if (rows.length === 0) return FALLBACK_FAQS;

    return rows.map((row) => ({
      id: row.id,
      question: row.question,
      answer: row.answer,
      sortOrder: row.sortOrder,
    }));
  },
  ["catalog-active-faqs-v1"],
  { revalidate: 300, tags: [CACHE_TAGS.faqs] }
);

export async function getActiveFaqs(): Promise<CatalogFaq[]> {
  if (!hasDatabaseUrl()) {
    return FALLBACK_FAQS;
  }

  try {
    return await fetchActiveFaqsCached();
  } catch {
    return FALLBACK_FAQS;
  }
}

const fetchApprovedTestimonialsCached = unstable_cache(
  async (): Promise<CatalogTestimonial[]> => {
    const rows = await withDbRetry(() =>
      db.testimonial.findMany({
        where: { isApproved: true },
        orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
      })
    );

    if (rows.length === 0) return FALLBACK_TESTIMONIALS;

    return rows.map((row) => ({
      id: row.id,
      authorName: row.authorName,
      authorRole: row.authorRole,
      content: row.content,
      rating: row.rating,
    }));
  },
  ["catalog-approved-testimonials-v1"],
  { revalidate: 300, tags: [CACHE_TAGS.testimonials] }
);

export async function getApprovedTestimonials(): Promise<CatalogTestimonial[]> {
  if (!hasDatabaseUrl()) {
    return FALLBACK_TESTIMONIALS;
  }

  try {
    return await fetchApprovedTestimonialsCached();
  } catch {
    return FALLBACK_TESTIMONIALS;
  }
}
