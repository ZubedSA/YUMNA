import { isValidMediaSource } from "./schema";
import type {
  InvitationDataMap,
  SectionComponentKey,
  TemplateSectionDefinition,
} from "./types";

export const SECTION_BG_NONE_SENTINEL = "__none__";

export function getSectionBgUrlKey(sectionKey: string): string {
  return `__sec_bg_${sectionKey}`;
}

export function getSectionBgOpacityKey(sectionKey: string): string {
  return `__sec_bg_opacity_${sectionKey}`;
}

/**
 * Legacy field keys used by older templates for per-section backgrounds.
 */
export const LEGACY_BG_FIELD_BY_COMPONENT: Partial<
  Record<SectionComponentKey, string>
> = {
  cover: "cover_photo_url",
  opening_quote: "quote_bg_url",
  couple_profile: "profile_bg_url",
  birthday_profile: "profile_bg_url",
  pengajian_info: "profile_bg_url",
  aqiqah_profile: "profile_bg_url",
  khitan_profile: "profile_bg_url",
  graduation_profile: "profile_bg_url",
  love_story: "story_bg_url",
  event_details: "event_bg_url",
  countdown: "countdown_bg_url",
  location: "location_bg_url",
  gallery: "gallery_bg_url",
  digital_gift: "gift_bg_url",
  rsvp: "rsvp_bg_url",
  closing: "closing_photo_url",
};

export const REDUNDANT_LEGACY_BG_KEYS = new Set([
  "quote_bg_url",
  "profile_bg_url",
  "story_bg_url",
  "event_bg_url",
  "countdown_bg_url",
  "location_bg_url",
  "gallery_bg_url",
  "gift_bg_url",
  "rsvp_bg_url",
]);

/**
 * Returns a curated system default editorial background image for any category and section.
 */
export function getSystemDefaultSectionBackground(
  categorySlug: string,
  componentKey: SectionComponentKey
): { imageUrl: string; defaultOpacity: number } {
  const cat = (categorySlug || "").toLowerCase();

  // Category-primary hero/cover/closing image
  const categoryHero = cat.includes("ulang")
    ? "/images/templates/birthday-festive-cover.jpg"
    : cat.includes("pengajian")
      ? "/images/templates/pengajian-serenity-cover.jpg"
      : cat.includes("aqiqah")
        ? "/images/templates/aqiqah-pearl-cover.jpg"
        : cat.includes("khitan")
          ? "/images/templates/khitan-royal-cover.jpg"
          : cat.includes("wisuda")
            ? "/images/templates/wisuda-prestige-cover.jpg"
            : "/images/templates/wedding-royal-cover.jpg";

  switch (componentKey) {
    case "cover":
      return { imageUrl: categoryHero, defaultOpacity: 55 };
    case "closing":
      return {
        imageUrl: cat.includes("pernikahan")
          ? "/images/templates/wedding-royal-closeup.jpg"
          : categoryHero,
        defaultOpacity: 62,
      };
    case "opening_quote":
      return {
        imageUrl: cat.includes("pengajian") || cat.includes("aqiqah")
          ? "/images/templates/pengajian-serenity-cover.jpg"
          : "/images/templates/wedding-botanical-detail.jpg",
        defaultOpacity: 88,
      };
    case "couple_profile":
    case "birthday_profile":
    case "pengajian_info":
    case "aqiqah_profile":
    case "khitan_profile":
    case "graduation_profile":
      return {
        imageUrl: "/images/templates/wedding-botanical-detail.jpg",
        defaultOpacity: 90,
      };
    case "love_story":
      return {
        imageUrl: "/images/templates/wedding-noir-couple.jpg",
        defaultOpacity: 82,
      };
    case "countdown":
      return {
        imageUrl: "/images/templates/wedding-table-closeup.jpg",
        defaultOpacity: 78,
      };
    case "event_details":
      return {
        imageUrl: "/images/templates/wedding-table-closeup.jpg",
        defaultOpacity: 88,
      };
    case "location":
      return {
        imageUrl: "/images/templates/wedding-botanical-cover.jpg",
        defaultOpacity: 88,
      };
    case "gallery":
      return {
        imageUrl: "/images/templates/wedding-noir-cover.jpg",
        defaultOpacity: 84,
      };
    case "digital_gift":
      return {
        imageUrl: "/images/templates/wedding-table-closeup.jpg",
        defaultOpacity: 90,
      };
    case "rsvp":
    case "guestbook":
      return {
        imageUrl: "/images/templates/wedding-botanical-detail.jpg",
        defaultOpacity: 90,
      };
    case "custom_banner":
    case "custom_cards":
    case "custom_video":
    default:
      return {
        imageUrl: categoryHero,
        defaultOpacity: 86,
      };
  }
}

export interface ResolvedSectionBackground {
  imageUrl: string;
  overlayOpacity: number; // 0 to 95
  source: "user" | "admin" | "system" | "none";
}

/**
 * Resolves the effective background image and overlay opacity for ANY section.
 * Priority:
 * 1. Explicit user "none" sentinel (plain color)
 * 2. User universal override (__sec_bg_<sectionKey>)
 * 3. Legacy per-section background field (e.g. quote_bg_url, gallery_bg_url, closing_photo_url)
 * 4. Admin template section styleConfig.backgroundImageUrl
 * 5. Curated system default background for that category + component
 */
export function resolveSectionBackground(
  section: TemplateSectionDefinition,
  data: InvitationDataMap,
  categorySlug: string
): ResolvedSectionBackground {
  const bgKey = getSectionBgUrlKey(section.sectionKey);
  const opacityKey = getSectionBgOpacityKey(section.sectionKey);

  const systemDefault = getSystemDefaultSectionBackground(
    categorySlug,
    section.componentKey
  );

  const rawOpacity = data[opacityKey];
  const resolvedOpacity =
    typeof rawOpacity === "number" && !Number.isNaN(rawOpacity)
      ? Math.min(95, Math.max(0, rawOpacity))
      : typeof section.styleConfig?.overlayOpacity === "number"
        ? Math.min(95, Math.max(0, section.styleConfig.overlayOpacity))
        : systemDefault.defaultOpacity;

  const universalVal = data[bgKey];
  if (universalVal === SECTION_BG_NONE_SENTINEL) {
    return {
      imageUrl: "",
      overlayOpacity: resolvedOpacity,
      source: "none",
    };
  }

  if (typeof universalVal === "string" && isValidMediaSource(universalVal)) {
    return {
      imageUrl: universalVal.trim(),
      overlayOpacity: resolvedOpacity,
      source: "user",
    };
  }

  const legacyKey = LEGACY_BG_FIELD_BY_COMPONENT[section.componentKey];
  if (legacyKey) {
    const legacyVal = data[legacyKey];
    if (typeof legacyVal === "string" && isValidMediaSource(legacyVal)) {
      return {
        imageUrl: legacyVal.trim(),
        overlayOpacity: resolvedOpacity,
        source: "user",
      };
    }
  }

  const adminBg = section.styleConfig?.backgroundImageUrl;
  if (typeof adminBg === "string" && isValidMediaSource(adminBg)) {
    return {
      imageUrl: adminBg.trim(),
      overlayOpacity: resolvedOpacity,
      source: "admin",
    };
  }

  // Only Cover and Closing use automatic full-bleed photography by default.
  // All inner sections stay clean (pure theme surface/pattern) in previews until
  // the user or admin explicitly uploads a custom section background.
  if (section.componentKey === "cover" || section.componentKey === "closing") {
    return {
      imageUrl: systemDefault.imageUrl,
      overlayOpacity: resolvedOpacity,
      source: "system",
    };
  }

  return {
    imageUrl: "",
    overlayOpacity: resolvedOpacity,
    source: "none",
  };
}

/**
 * Resolves the primary cover photo URL from a template's sections so admin UIs
 * can sync the catalog thumbnail with the cover photo in one click.
 */
export function resolveTemplateCoverPhotoUrl(
  sections: TemplateSectionDefinition[]
): string {
  const coverSection = sections.find((s) => s.componentKey === "cover");

  const pickValidUrl = (val: unknown): string =>
    typeof val === "string" && isValidMediaSource(val) ? val.trim() : "";

  if (coverSection) {
    const preferredCoverKeys = ["cover_photo_url", "hero_photo_url"];
    for (const key of preferredCoverKeys) {
      const field = coverSection.fields.find((f) => f.fieldKey === key);
      const url = pickValidUrl(field?.defaultValue);
      if (url) return url;
    }

    const coverBg = pickValidUrl(coverSection.styleConfig?.backgroundImageUrl);
    if (coverBg) return coverBg;

    for (const field of coverSection.fields) {
      if (field.type === "IMAGE") {
        const url = pickValidUrl(field.defaultValue);
        if (url) return url;
      }
    }
  }

  for (const key of ["cover_photo_url", "hero_photo_url"]) {
    for (const section of sections) {
      const field = section.fields.find((f) => f.fieldKey === key);
      const url = pickValidUrl(field?.defaultValue);
      if (url) return url;
    }
  }

  for (const section of sections) {
    for (const field of section.fields) {
      if (field.type === "IMAGE") {
        const url = pickValidUrl(field.defaultValue);
        if (url) return url;
      }
    }
  }

  return "";
}
