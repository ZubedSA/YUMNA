/**
 * Validates that a callback/redirect URL stays strictly on the same origin
 * (prevents open-redirect attacks such as `https://evil.com` or `//evil.com`).
 */
export function sanitizeRedirectPath(
  raw: string | null | undefined,
  fallback = "/dashboard"
): string {
  if (!raw) return fallback;
  const trimmed = raw.trim();
  if (!trimmed.startsWith("/")) return fallback;
  if (trimmed.startsWith("//") || trimmed.includes("\\")) return fallback;
  if (/[\r\n\0]/.test(trimmed)) return fallback;
  return trimmed;
}

/**
 * Ensures uploaded payment proof URLs point strictly to YUMNA's media API
 * (blocks javascript:, data:, or arbitrary external tracking/phishing URLs).
 */
export function isSafeProofImageUrl(raw: string | null | undefined): boolean {
  if (!raw) return false;
  const trimmed = raw.trim();
  return /^\/api\/media\/[a-zA-Z0-9_-]+$/.test(trimmed);
}
