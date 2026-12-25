import { revalidateTag } from "next/cache";

export const CACHE_TAGS = {
  categories: "yumna:categories",
  templates: "yumna:templates",
  templateSchemas: "yumna:template-schemas",
  packages: "yumna:packages",
  faqs: "yumna:faqs",
  testimonials: "yumna:testimonials",
  whatsappSettings: "yumna:whatsapp-settings",
  paymentSettings: "yumna:payment-settings",
} as const;

export type CacheTag = (typeof CACHE_TAGS)[keyof typeof CACHE_TAGS];

/**
 * Immediately invalidates Next.js cache tags so Admin updates appear right away
 * without hitting Neon on every public page load.
 */
export function invalidateCacheTags(...tags: CacheTag[]): void {
  for (const tag of tags) {
    try {
      revalidateTag(tag, { expire: 0 });
    } catch {
      // Safe no-op outside Next.js request/route handler context (e.g. scripts/tests)
    }
  }
}
