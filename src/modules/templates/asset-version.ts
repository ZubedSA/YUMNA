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
