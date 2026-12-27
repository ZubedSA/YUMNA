import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { isOwnerOrAdmin } from "@/lib/auth-helpers";
import { db } from "@/lib/db";
import { recordAuditLog } from "@/lib/security";
import { getInvitationEntitlements } from "@/modules/commerce/entitlements";
import {
  buildPublishApprovalWhatsappUrl,
  getWhatsappConciergeSettings,
} from "@/modules/commerce/whatsapp-concierge";
import {
  createUserNotification,
  notifyAdmins,
} from "@/modules/notifications/service";

const publishSchema = z.object({
  action: z.enum(["publish", "unpublish"]).default("publish"),
});

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    const existing = await db.invitation.findFirst({
      where: { id, deletedAt: null },
      select: {
        id: true,
        userId: true,
        title: true,
        status: true,
        slug: true,
        publishedAt: true,
        expiresAt: true,
        extraData: true,
      },
    });

    if (!existing) {
      return NextResponse.json(
        { error: "Undangan tidak ditemukan." },
        { status: 404 }
      );
    }

    if (!isOwnerOrAdmin(session.user, existing.userId)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    if (existing.status === "SUSPENDED") {
      return NextResponse.json(
        {
          error:
            "Undangan sedang ditangguhkan oleh administrator dan tidak dapat diterbitkan.",
        },
        { status: 403 }
      );
    }

    const body = await request.json().catch(() => ({}));
    const parsed = publishSchema.safeParse(body);
    const action = parsed.success ? parsed.data.action : "publish";
    const now = new Date();
    const isAdmin = session.user.role === "ADMIN";

    if (action === "unpublish") {
      const updated = await db.invitation.update({
        where: { id: existing.id },
        data: { status: "DRAFT" },
        select: {
          id: true,
          slug: true,
          status: true,
          publishedAt: true,
          expiresAt: true,
        },
      });
      return NextResponse.json({
        message: "Undangan dikembalikan ke status Draft.",
        invitation: {
          ...updated,
          publishedAt: updated.publishedAt?.toISOString() ?? null,
          expiresAt: updated.expiresAt?.toISOString() ?? null,
        },
      });
    }

    const pkgInfo = await getInvitationEntitlements(existing.id, now);

    // Every customer publish request MUST be paid (or pending payment proof verification)
    // AND MUST go through Admin approval + manual WA confirmation before going live.
    if (!isAdmin) {
      const hasPaidOrPending =
        (pkgInfo.hasPaidOrder && pkgInfo.isPaidActive) ||
        pkgInfo.hasPendingOrder;

      if (!hasPaidOrPending) {
        return NextResponse.json(
          {
            error:
              "Silakan pilih paket dan selesaikan pembayaran (DANA / QRIS) terlebih dahulu sebelum mengajukan publikasi.",
            code: pkgInfo.hasPaidOrder ? "PACKAGE_EXPIRED" : "PAYMENT_REQUIRED",
            checkoutUrl: `/dashboard/checkout?invitationId=${existing.id}`,
          },
          { status: 402 }
        );
      }

      const [updated, whatsappSettings] = await Promise.all([
        db.invitation.update({
          where: { id: existing.id },
          data: { status: "READY" },
          select: {
            id: true,
            slug: true,
            status: true,
            publishedAt: true,
            expiresAt: true,
          },
        }),
        getWhatsappConciergeSettings(),
      ]);

      const appUrl =
        process.env.NEXT_PUBLIC_APP_URL ||
        new URL(request.url).origin;

      const whatsappUrl = buildPublishApprovalWhatsappUrl(
        whatsappSettings.whatsappNumber,
        {
          invitationId: existing.id,
          title: existing.title,
          slug: existing.slug,
          userEmail: session.user.email,
          packageName: pkgInfo.entitlements?.packageName ?? null,
          hasPaidOrder: pkgInfo.hasPaidOrder && pkgInfo.isPaidActive,
          appUrl,
        }
      );

      await Promise.all([
        notifyAdmins({
          type: "PUBLISH_APPROVAL_REQUESTED",
          title: `Permintaan Publish: "${existing.title}"`,
          body: `${session.user.email ?? "Pelanggan"} mengajukan persetujuan publikasi untuk /${existing.slug}. Status paket: ${
            pkgInfo.hasPaidOrder && pkgInfo.isPaidActive
              ? pkgInfo.entitlements?.packageName ?? "Lunas"
              : "Bukti bayar menunggu verifikasi"
          }.`,
          data: { invitationId: existing.id, slug: existing.slug },
        }),
        recordAuditLog({
          actorId: session.user.id,
          action: "INVITATION_PUBLISH_REQUESTED",
          entityType: "Invitation",
          entityId: existing.id,
          metadata: {
            slug: existing.slug,
            hasPaidOrder: pkgInfo.hasPaidOrder,
          },
        }),
      ]);

      return NextResponse.json({
        message:
          "Pengajuan publikasi terkirim! Silakan konfirmasi via WhatsApp admin agar undangan segera disetujui dan diterbitkan.",
        requiresApproval: true,
        whatsappUrl,
        invitation: {
          ...updated,
          publishedAt: updated.publishedAt?.toISOString() ?? null,
          expiresAt: updated.expiresAt?.toISOString() ?? null,
        },
      });
    }

    // ADMIN approves & publishes directly
    let targetExpiresAt: Date | null = existing.expiresAt;
    if (!targetExpiresAt || targetExpiresAt <= now) {
      if (pkgInfo.expiresAt && new Date(pkgInfo.expiresAt) > now) {
        targetExpiresAt = new Date(pkgInfo.expiresAt);
      } else {
        const extra = existing.extraData as {
          clientOrder?: { activeDays?: number };
        } | null;
        const activeDays =
          typeof extra?.clientOrder?.activeDays === "number" &&
          extra.clientOrder.activeDays >= 1
            ? extra.clientOrder.activeDays
            : 90;
        targetExpiresAt = new Date(now.getTime() + activeDays * 24 * 60 * 60 * 1000);
      }
    }

    const updated = await db.invitation.update({
      where: { id: existing.id },
      data: {
        status: "PUBLISHED",
        publishedAt: existing.publishedAt ?? now,
        expiresAt: targetExpiresAt,
      },
      select: {
        id: true,
        slug: true,
        status: true,
        publishedAt: true,
        expiresAt: true,
      },
    });

    if (existing.userId !== session.user.id) {
      await createUserNotification({
        userId: existing.userId,
        type: "INVITATION_APPROVED",
        title: `Undangan "${existing.title}" Disetujui & Aktif`,
        body: `Admin telah menyetujui dan menerbitkan undangan Anda di /${existing.slug}.`,
        data: { invitationId: existing.id, slug: existing.slug },
      });
    }

    await recordAuditLog({
      actorId: session.user.id,
      action: "INVITATION_PUBLISHED_BY_ADMIN",
      entityType: "Invitation",
      entityId: existing.id,
      metadata: { slug: existing.slug, expiresAt: targetExpiresAt.toISOString() },
    });

    return NextResponse.json({
      message: "Undangan disetujui dan berhasil diterbitkan ke publik.",
      invitation: {
        ...updated,
        publishedAt: updated.publishedAt?.toISOString() ?? null,
        expiresAt: updated.expiresAt?.toISOString() ?? null,
      },
    });
  } catch (error) {
    console.error("Publish invitation error:", error);
    return NextResponse.json(
      { error: "Gagal mengubah status publikasi undangan." },
      { status: 500 }
    );
  }
}
