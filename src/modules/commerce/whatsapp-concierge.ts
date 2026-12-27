import { unstable_cache } from "next/cache";
import { CACHE_TAGS, invalidateCacheTags } from "@/lib/cache";
import { db, withDbRetry } from "@/lib/db";
import {
  DEFAULT_WHATSAPP_CONCIERGE_SETTINGS,
  buildPublishApprovalWhatsappUrl,
  buildWhatsappOrderMessage,
  buildWhatsappOrderUrl,
  normalizeWhatsappNumber,
  type PublishApprovalWhatsappParams,
  type WhatsappConciergeSettings,
  type WhatsappOrderMessageParams,
} from "./whatsapp-concierge-shared";

export {
  DEFAULT_WHATSAPP_CONCIERGE_SETTINGS,
  buildPublishApprovalWhatsappUrl,
  buildWhatsappOrderMessage,
  buildWhatsappOrderUrl,
  normalizeWhatsappNumber,
  type PublishApprovalWhatsappParams,
  type WhatsappConciergeSettings,
  type WhatsappOrderMessageParams,
};

const WHATSAPP_CONCIERGE_KEY = "whatsapp_concierge_settings";

const fetchWhatsappConciergeSettingsCached = unstable_cache(
  async (): Promise<WhatsappConciergeSettings> => {
    const row = await withDbRetry(() =>
      db.siteContent.findUnique({
        where: { key: WHATSAPP_CONCIERGE_KEY },
      })
    );
    if (!row?.content) return DEFAULT_WHATSAPP_CONCIERGE_SETTINGS;
    const stored = row.content as Partial<WhatsappConciergeSettings>;
    return {
      enabled:
        typeof stored.enabled === "boolean"
          ? stored.enabled
          : DEFAULT_WHATSAPP_CONCIERGE_SETTINGS.enabled,
      whatsappNumber:
        typeof stored.whatsappNumber === "string" && stored.whatsappNumber.trim()
          ? stored.whatsappNumber.trim()
          : DEFAULT_WHATSAPP_CONCIERGE_SETTINGS.whatsappNumber,
      serviceLabel:
        typeof stored.serviceLabel === "string" && stored.serviceLabel.trim()
          ? stored.serviceLabel.trim()
          : DEFAULT_WHATSAPP_CONCIERGE_SETTINGS.serviceLabel,
      serviceNote:
        typeof stored.serviceNote === "string" && stored.serviceNote.trim()
          ? stored.serviceNote.trim()
          : DEFAULT_WHATSAPP_CONCIERGE_SETTINGS.serviceNote,
    };
  },
  ["settings-whatsapp-concierge-v1"],
  { revalidate: 300, tags: [CACHE_TAGS.whatsappSettings] }
);

export async function getWhatsappConciergeSettings(): Promise<WhatsappConciergeSettings> {
  if (!process.env.DATABASE_URL) {
    return DEFAULT_WHATSAPP_CONCIERGE_SETTINGS;
  }

  try {
    return await fetchWhatsappConciergeSettingsCached();
  } catch {
    return DEFAULT_WHATSAPP_CONCIERGE_SETTINGS;
  }
}

export async function saveWhatsappConciergeSettings(
  next: WhatsappConciergeSettings
): Promise<WhatsappConciergeSettings> {
  const sanitized: WhatsappConciergeSettings = {
    enabled: Boolean(next.enabled),
    whatsappNumber: next.whatsappNumber.trim() || "081717594886",
    serviceLabel:
      next.serviceLabel.trim() ||
      DEFAULT_WHATSAPP_CONCIERGE_SETTINGS.serviceLabel,
    serviceNote:
      next.serviceNote.trim() ||
      DEFAULT_WHATSAPP_CONCIERGE_SETTINGS.serviceNote,
  };

  await db.siteContent.upsert({
    where: { key: WHATSAPP_CONCIERGE_KEY },
    update: { content: sanitized as unknown as object },
    create: {
      key: WHATSAPP_CONCIERGE_KEY,
      content: sanitized as unknown as object,
    },
  });

  invalidateCacheTags(CACHE_TAGS.whatsappSettings);
  return sanitized;
}
