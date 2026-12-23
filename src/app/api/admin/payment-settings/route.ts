import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { recordAuditLog } from "@/lib/security";
import {
  getManualPaymentSettings,
  saveManualPaymentSettings,
} from "@/modules/commerce/payment-settings";

const paymentSettingsSchema = z.object({
  danaEnabled: z.boolean(),
  danaNumber: z.string().trim().max(40).default(""),
  danaAccountName: z.string().trim().max(80).default(""),
  qrisEnabled: z.boolean(),
  qrisLabel: z.string().trim().max(80).default("QRIS YUMNA Official"),
  qrisImageUrl: z.string().trim().max(500).default(""),
  instructions: z.string().trim().max(1000).default(""),
});

export async function GET() {
  const session = await auth();
  if (!session?.user?.id || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const settings = await getManualPaymentSettings();
  return NextResponse.json({ settings });
}

export async function PUT(request: Request) {
  const session = await auth();
  if (!session?.user?.id || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json();
  const parsed = paymentSettingsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Pengaturan pembayaran tidak valid." },
      { status: 400 }
    );
  }

  const saved = await saveManualPaymentSettings(parsed.data);

  await recordAuditLog({
    actorId: session.user.id,
    action: "PAYMENT_SETTINGS_UPDATE",
    entityType: "SiteContent",
    entityId: "manual_payment_settings",
    metadata: {
      danaEnabled: saved.danaEnabled,
      qrisEnabled: saved.qrisEnabled,
    },
  });

  return NextResponse.json({
    message: "Pengaturan pembayaran DANA & QRIS berhasil disimpan.",
    settings: saved,
  });
}
