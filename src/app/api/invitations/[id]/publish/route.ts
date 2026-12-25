import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { isOwnerOrAdmin } from "@/lib/auth-helpers";
import { db } from "@/lib/db";
import {
  evaluatePublishPermission,
  getInvitationEntitlements,
} from "@/modules/commerce/entitlements";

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
    let targetExpiresAt: Date | null = existing.expiresAt;

    if (action === "publish") {
      const pkgInfo = await getInvitationEntitlements(existing.id, now);
      const permission = evaluatePublishPermission({
        role: session.user.role,
        hasPaidOrder: pkgInfo.hasPaidOrder,
        isPaidActive: pkgInfo.isPaidActive,
        hasPendingOrder: pkgInfo.hasPendingOrder,
        computedExpiresAt: pkgInfo.expiresAt ? new Date(pkgInfo.expiresAt) : null,
        now,
      });

      if (!permission.allowed) {
        return NextResponse.json(
          {
            error: permission.error,
            code: permission.code,
            checkoutUrl: `/dashboard/checkout?invitationId=${existing.id}`,
          },
          { status: 402 }
        );
      }

      targetExpiresAt = permission.expiresAt;
      if (session.user.role === "ADMIN" && existing.expiresAt) {
        targetExpiresAt = existing.expiresAt;
      } else if (session.user.role === "ADMIN" && !existing.expiresAt) {
        const extra = existing.extraData as {
          clientOrder?: { activeDays?: number };
        } | null;
        const activeDays = extra?.clientOrder?.activeDays;
        if (typeof activeDays === "number" && activeDays >= 1) {
          targetExpiresAt = new Date(now.getTime() + activeDays * 24 * 60 * 60 * 1000);
        }
      }
    }

    const updated = await db.invitation.update({
      where: { id: existing.id },
      data:
        action === "publish"
          ? {
              status: "PUBLISHED",
              publishedAt: existing.publishedAt ?? now,
              expiresAt: targetExpiresAt,
            }
          : {
              status: "DRAFT",
            },
      select: {
        id: true,
        slug: true,
        status: true,
        publishedAt: true,
        expiresAt: true,
      },
    });

    return NextResponse.json({
      message:
        action === "publish"
          ? "Undangan berhasil diterbitkan dan dapat diakses publik."
          : "Undangan dikembalikan ke status Draft.",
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
