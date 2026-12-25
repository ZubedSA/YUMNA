import { unstable_cache } from "next/cache";
import { CACHE_TAGS, invalidateCacheTags } from "@/lib/cache";
import { db, withDbRetry } from "@/lib/db";

export interface ManualPaymentSettings {
  danaEnabled: boolean;
  danaNumber: string;
  danaAccountName: string;
  qrisEnabled: boolean;
  qrisLabel: string;
  qrisImageUrl: string;
  instructions: string;
}

export const DEFAULT_MANUAL_PAYMENT_SETTINGS: ManualPaymentSettings = {
  danaEnabled: true,
  danaNumber: "",
  danaAccountName: "YUMNA Digital",
  qrisEnabled: true,
  qrisLabel: "QRIS YUMNA Official",
  qrisImageUrl: "",
  instructions:
    "Silakan lakukan transfer sesuai nominal total pesanan melalui DANA atau QRIS di atas, lalu unggah bukti transfer agar pesanan segera diverifikasi oleh admin.",
};

const PAYMENT_SETTINGS_KEY = "manual_payment_settings";

const fetchManualPaymentSettingsCached = unstable_cache(
  async (): Promise<ManualPaymentSettings> => {
    const row = await withDbRetry(() =>
      db.siteContent.findUnique({
        where: { key: PAYMENT_SETTINGS_KEY },
      })
    );

    if (!row || !row.content) {
      return DEFAULT_MANUAL_PAYMENT_SETTINGS;
    }

    const stored = row.content as Partial<ManualPaymentSettings>;
    return {
      ...DEFAULT_MANUAL_PAYMENT_SETTINGS,
      ...stored,
    };
  },
  ["settings-manual-payment-v1"],
  { revalidate: 300, tags: [CACHE_TAGS.paymentSettings] }
);

export async function getManualPaymentSettings(): Promise<ManualPaymentSettings> {
  if (!process.env.DATABASE_URL) {
    return DEFAULT_MANUAL_PAYMENT_SETTINGS;
  }

  try {
    return await fetchManualPaymentSettingsCached();
  } catch {
    return DEFAULT_MANUAL_PAYMENT_SETTINGS;
  }
}

export async function saveManualPaymentSettings(
  settings: ManualPaymentSettings
): Promise<ManualPaymentSettings> {
  await db.siteContent.upsert({
    where: { key: PAYMENT_SETTINGS_KEY },
    update: { content: settings as unknown as object },
    create: {
      key: PAYMENT_SETTINGS_KEY,
      content: settings as unknown as object,
    },
  });

  invalidateCacheTags(CACHE_TAGS.paymentSettings);
  return settings;
}
