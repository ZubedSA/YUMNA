import { formatRupiah } from "@/lib/utils";

export interface WhatsappConciergeSettings {
  enabled: boolean;
  whatsappNumber: string;
  serviceLabel: string;
  serviceNote: string;
}

export const DEFAULT_WHATSAPP_CONCIERGE_SETTINGS: WhatsappConciergeSettings = {
  enabled: true,
  whatsappNumber: "081717594886",
  serviceLabel: "Terima Beres via WhatsApp",
  serviceNote:
    "Harga sudah tertera pada template/paket. Tanpa perlu buat akun — cukup kirim data & foto ke WhatsApp admin, tim kami yang bantu sampai siap sebar.",
};

/**
 * Normalizes Indonesian phone numbers into wa.me international format (e.g. 0817... -> 62817...).
 */
export function normalizeWhatsappNumber(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (!digits) return "6281717594886";
  if (digits.startsWith("0")) {
    return `62${digits.slice(1)}`;
  }
  if (digits.startsWith("62")) {
    return digits;
  }
  if (digits.startsWith("8")) {
    return `62${digits}`;
  }
  return digits;
}

export interface WhatsappOrderMessageParams {
  templateName: string;
  templateSlug?: string;
  categoryName?: string;
  basePrice?: number;
  demoUrl?: string;
  packageName?: string;
  packagePrice?: number;
  packageActiveDays?: number;
  clientName?: string;
  eventDate?: string;
  notes?: string;
  serviceLabel?: string;
}

export function buildWhatsappOrderMessage(
  params: WhatsappOrderMessageParams
): string {
  const lines: string[] = [
    `Halo Admin YUMNA, saya ingin pesan layanan *${params.serviceLabel || DEFAULT_WHATSAPP_CONCIERGE_SETTINGS.serviceLabel}* (dibantu edit penuh).`,
    "",
    `*Template:* ${params.templateName}`,
  ];

  if (params.categoryName) {
    lines.push(`*Kategori:* ${params.categoryName}`);
  }

  if (params.packageName) {
    const pricePart =
      typeof params.packagePrice === "number"
        ? ` — ${formatRupiah(params.packagePrice)}`
        : "";
    const durationPart =
      typeof params.packageActiveDays === "number" && params.packageActiveDays > 0
        ? ` (${params.packageActiveDays} hari aktif)`
        : "";
    lines.push(`*Paket:* ${params.packageName}${pricePart}${durationPart}`);
  } else if (typeof params.basePrice === "number" && params.basePrice > 0) {
    lines.push(`*Harga Paket:* Mulai ${formatRupiah(params.basePrice)}`);
  }

  if (params.demoUrl) {
    lines.push(`*Link Demo:* ${params.demoUrl}`);
  }

  if (params.clientName?.trim()) {
    lines.push(`*Nama Pemesan / Acara:* ${params.clientName.trim()}`);
  }

  if (params.eventDate?.trim()) {
    lines.push(`*Tanggal Acara:* ${params.eventDate.trim()}`);
  }

  if (params.notes?.trim()) {
    lines.push(`*Catatan:* ${params.notes.trim()}`);
  }

  lines.push("");
  lines.push(
    "Mohon info selanjutnya untuk pengiriman data, foto, dan pembayaran. Terima kasih!"
  );

  return lines.join("\n");
}

export function buildWhatsappOrderUrl(
  settings: Pick<WhatsappConciergeSettings, "whatsappNumber" | "serviceLabel">,
  params: WhatsappOrderMessageParams
): string {
  const normalized = normalizeWhatsappNumber(settings.whatsappNumber);
  const message = buildWhatsappOrderMessage({
    ...params,
    serviceLabel: params.serviceLabel ?? settings.serviceLabel,
  });
  return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`;
}

export interface PublishApprovalWhatsappParams {
  invitationId: string;
  title: string;
  slug: string;
  userEmail?: string | null;
  packageName?: string | null;
  hasPaidOrder?: boolean;
  appUrl?: string;
}

export function buildPublishApprovalWhatsappUrl(
  whatsappNumber: string,
  params: PublishApprovalWhatsappParams
): string {
  const normalized = normalizeWhatsappNumber(whatsappNumber);
  const lines = [
    "Halo Admin YUMNA, saya mengajukan *Persetujuan Publikasi Undangan*:",
    "",
    `*Judul:* ${params.title}`,
    `*Tautan:* /${params.slug}`,
  ];
  if (params.userEmail) {
    lines.push(`*Akun Email:* ${params.userEmail}`);
  }
  lines.push(
    `*Status Paket:* ${
      params.hasPaidOrder
        ? params.packageName
          ? `Lunas (${params.packageName})`
          : "Lunas"
        : "Belum bayar / Menunggu konfirmasi"
    }`
  );
  if (params.appUrl) {
    lines.push(`*Link Review Admin:* ${params.appUrl}/studio?id=${params.invitationId}`);
  }
  lines.push("");
  lines.push("Mohon dicek dan disetujui untuk dipublikasikan. Terima kasih!");

  return `https://wa.me/${normalized}?text=${encodeURIComponent(lines.join("\n"))}`;
}
