/**
 * Cache-busting revision token for local template images under `/images/templates/`.
 * Bump this value whenever template photo files are replaced in place so browsers
 * and the Next.js image optimizer immediately serve the refreshed photography.
 */
export const TEMPLATE_ASSET_VERSION = "20261229d";

export function withTemplateAssetVersion(url: string): string {
  if (!url || !url.startsWith("/images/templates/") || url.includes("?")) {
    return url;
  }
  return `${url}?v=${TEMPLATE_ASSET_VERSION}`;
}

/**
 * Shared focal point positioning for landscape category cards so portrait photos
 * keep faces and main subjects cleanly framed on both mobile and desktop.
 */
export function getCategoryCardObjectPosition(categorySlug: string): string {
  switch (categorySlug) {
    case "pernikahan":
      return "object-[center_36%]";
    case "ulang-tahun":
    case "lamaran-tunangan":
      return "object-[center_28%]";
    case "pengajian":
    case "aqiqah":
    case "acara-keluarga":
      return "object-center";
    case "khitanan":
      return "object-[center_24%]";
    case "wisuda":
      return "object-[center_30%]";
    case "baby-shower":
      return "object-[center_42%]";
    default:
      return "object-[center_32%]";
  }
}
