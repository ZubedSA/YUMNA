import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { recordAuditLog } from "@/lib/security";
import {
  getCleanupPreview,
  runRetentionCleanup,
  saveRetentionSettings,
} from "@/modules/invitations/retention";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const retentionSettingsSchema = z.object({
  autoCleanupEnabled: z.boolean(),
  expiredGraceDays: z.number().int().min(1).max(365),
  cleanupAbandonedDrafts: z.boolean(),
  draftGraceDays: z.number().int().min(7).max(365),
  warningDaysBeforeDelete: z.number().int().min(1).max(30),
});

const cleanupRunSchema = z.object({
  invitationIds: z.array(z.string().min(1)).optional(),
  sendWarnings: z.boolean().optional(),
});

export async function GET() {
  const session = await auth();
  if (!session?.user?.id || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const preview = await getCleanupPreview();
    return NextResponse.json({ preview });
  } catch (err) {
    console.error("GET /api/admin/cleanup failed:", err);
    return NextResponse.json(
      { error: "Gagal memuat ringkasan pembersihan data." },
      { status: 500 }
    );
  }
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

  const parsed = retentionSettingsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Pengaturan retensi tidak valid.",
        details: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const saved = await saveRetentionSettings(parsed.data);

  await recordAuditLog({
    actorId: session.user.id,
    action: "RETENTION_SETTINGS_UPDATE",
    entityType: "SiteContent",
    entityId: "retention_cleanup_settings",
    metadata: {
      autoCleanupEnabled: saved.autoCleanupEnabled,
      expiredGraceDays: saved.expiredGraceDays,
      cleanupAbandonedDrafts: saved.cleanupAbandonedDrafts,
      draftGraceDays: saved.draftGraceDays,
      warningDaysBeforeDelete: saved.warningDaysBeforeDelete,
    },
  });

  const preview = await getCleanupPreview(saved);
  return NextResponse.json({
    message: "Pengaturan pembersihan otomatis berhasil disimpan.",
    settings: saved,
    preview,
  });
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  let body: unknown = {};
  try {
    const text = await request.text();
    if (text.trim()) body = JSON.parse(text);
  } catch {
    return NextResponse.json({ error: "Format JSON tidak valid." }, { status: 400 });
  }

  const parsed = cleanupRunSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Parameter pembersihan tidak valid." },
      { status: 400 }
    );
  }

  try {
    const result = await runRetentionCleanup({
      actorId: session.user.id,
      source: "admin",
      invitationIds: parsed.data.invitationIds,
      sendWarnings: parsed.data.sendWarnings ?? true,
    });
    const preview = await getCleanupPreview();

    return NextResponse.json({
      message:
        result.purgedInvitationsCount > 0
          ? `Berhasil menghapus ${result.purgedInvitationsCount} undangan dan ${result.deletedMediaCount} file foto.`
          : result.warningsSentCount > 0
            ? `Berhasil mengirim ${result.warningsSentCount} notifikasi peringatan H-7.`
            : "Tidak ada undangan yang perlu dihapus saat ini.",
      result,
      preview,
    });
  } catch (err) {
    console.error("POST /api/admin/cleanup failed:", err);
    return NextResponse.json(
      { error: "Terjadi kesalahan saat menjalankan pembersihan." },
      { status: 500 }
    );
  }
}
