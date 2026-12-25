import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { recordAuditLog } from "@/lib/security";
import {
  getWhatsappConciergeSettings,
  saveWhatsappConciergeSettings,
} from "@/modules/commerce/whatsapp-concierge";

const whatsappConciergeSchema = z.object({
  enabled: z.boolean(),
  whatsappNumber: z
    .string()
    .trim()
    .min(8, "Nomor WhatsApp minimal 8 digit.")
    .max(25),
  serviceLabel: z.string().trim().min(2).max(80),
  serviceNote: z.string().trim().max(400).default(""),
});

export async function GET() {
  const session = await auth();
  if (!session?.user?.id || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const settings = await getWhatsappConciergeSettings();
  return NextResponse.json({ settings });
}

export async function PUT(request: Request) {
  const session = await auth();
  if (!session?.user?.id || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Format JSON tidak valid." }, { status: 400 });
  }

  const parsed = whatsappConciergeSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Pengaturan WhatsApp Terima Beres tidak valid." },
      { status: 400 }
    );
  }

  const saved = await saveWhatsappConciergeSettings(parsed.data);

  await recordAuditLog({
    actorId: session.user.id,
    action: "WHATSAPP_CONCIERGE_SETTINGS_UPDATE",
    entityType: "SiteContent",
    entityId: "whatsapp_concierge_settings",
    metadata: {
      enabled: saved.enabled,
      whatsappNumber: saved.whatsappNumber,
      serviceLabel: saved.serviceLabel,
    },
  });

  return NextResponse.json({
    message: "Pengaturan Layanan Terima Beres (WhatsApp) berhasil disimpan.",
    settings: saved,
  });
}
