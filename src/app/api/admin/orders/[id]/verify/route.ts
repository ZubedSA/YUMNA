import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { recordAuditLog } from "@/lib/security";
import { computeActiveExpiry } from "@/modules/commerce/entitlements";
import { createUserNotification } from "@/modules/notifications/service";

const verifyOrderSchema = z.object({
  action: z.enum(["approve", "reject"]),
  note: z.string().trim().max(300).optional(),
});

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.id || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { id } = await context.params;
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Format JSON tidak valid." },
        { status: 400 }
      );
    }

    const parsed = verifyOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Aksi verifikasi tidak valid." },
        { status: 400 }
      );
    }

    const order = await db.order.findUnique({
      where: { id },
      include: {
        items: true,
        payments: { orderBy: [{ createdAt: "desc" }], take: 1 },
      },
    });

    if (!order) {
      return NextResponse.json(
        { error: "Pesanan tidak ditemukan." },
        { status: 404 }
      );
    }

    const payment = order.payments[0];
    const item = order.items[0];
    const now = new Date();

    if (parsed.data.action === "approve") {
      if (order.status === "PAID" || order.status === "COMPLETED") {
        return NextResponse.json(
          { error: "Pesanan ini sudah diverifikasi sebelumnya." },
          { status: 400 }
        );
      }
      if (order.status !== "PENDING_PAYMENT" && order.status !== "PROCESSING") {
        return NextResponse.json(
          {
            error:
              "Pesanan yang sudah dibatalkan/kedaluwarsa tidak dapat disetujui.",
          },
          { status: 400 }
        );
      }

      const snapshot = (item?.packageSnapshot ?? {}) as { activeDays?: number };
      const activeDays =
        typeof snapshot.activeDays === "number" && snapshot.activeDays > 0
          ? snapshot.activeDays
          : 90;

      const existingInvitation = item?.invitationId
        ? await db.invitation.findUnique({
            where: { id: item.invitationId },
            select: { id: true, status: true, expiresAt: true, publishedAt: true },
          })
        : null;

      // Preserve remaining active days when extending/upgrading an active invitation
      const expiresAt = computeActiveExpiry(
        now,
        activeDays,
        existingInvitation?.expiresAt && existingInvitation.expiresAt > now
          ? new Date(existingInvitation.expiresAt.getTime() + activeDays * 24 * 60 * 60 * 1000)
          : null
      );

      await db.$transaction(async (tx) => {
        await tx.order.update({
          where: { id: order.id },
          data: {
            status: "PAID",
            paidAt: now,
            notes: parsed.data.note || order.notes,
          },
        });

        if (payment) {
          await tx.payment.update({
            where: { id: payment.id },
            data: {
              status: "SETTLEMENT",
              paidAt: now,
            },
          });

          await tx.paymentEvent.create({
            data: {
              paymentId: payment.id,
              idempotencyKey: `manual-approve-${order.id}-${now.getTime()}`,
              eventType: "MANUAL_APPROVE",
              status: "SETTLEMENT",
              payload: {
                verifiedBy: session.user.email,
                note: parsed.data.note ?? null,
              },
            },
          });
        }

        if (existingInvitation && existingInvitation.status !== "SUSPENDED") {
          await tx.invitation.update({
            where: { id: existingInvitation.id },
            data: {
              status: "PUBLISHED",
              publishedAt: existingInvitation.publishedAt ?? now,
              expiresAt,
            },
          });
        }
      });

      await recordAuditLog({
        actorId: session.user.id,
        action: "ORDER_PAYMENT_APPROVED",
        entityType: "Order",
        entityId: order.id,
        metadata: {
          orderNumber: order.orderNumber,
          activeDays,
          invitationId: item?.invitationId ?? null,
        },
      });

      await createUserNotification({
        userId: order.userId,
        type: "PAYMENT_APPROVED",
        title: `Pembayaran #${order.orderNumber} Disetujui`,
        body:
          existingInvitation?.status === "SUSPENDED"
            ? "Pembayaran telah diverifikasi. Undangan masih dalam penangguhan admin—silakan hubungi tim YUMNA."
            : `Pembayaran Anda telah diverifikasi. Undangan Anda aktif hingga ${expiresAt.toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })}.`,
        data: { orderId: order.id, invitationId: item?.invitationId ?? null },
      });

      return NextResponse.json({
        message: "Pembayaran disetujui dan undangan otomatis diaktifkan!",
        status: "PAID",
      });
    }

    // Reject payment & release reserved coupon quota if any
    if (order.status === "PAID" || order.status === "COMPLETED") {
      return NextResponse.json(
        { error: "Pesanan yang sudah lunas tidak dapat ditolak dari sini." },
        { status: 400 }
      );
    }

    await db.$transaction(async (tx) => {
      await tx.order.update({
        where: { id: order.id },
        data: {
          status: "CANCELLED",
          notes: parsed.data.note || "Bukti pembayaran ditolak oleh admin.",
        },
      });

      if (order.couponId) {
        const deletedUsages = await tx.couponUsage.deleteMany({
          where: { orderId: order.id, couponId: order.couponId },
        });
        if (deletedUsages.count > 0) {
          await tx.coupon.updateMany({
            where: { id: order.couponId, usedCount: { gt: 0 } },
            data: { usedCount: { decrement: 1 } },
          });
        }
      }

      if (payment) {
        await tx.payment.update({
          where: { id: payment.id },
          data: { status: "DENY" },
        });

        await tx.paymentEvent.create({
          data: {
            paymentId: payment.id,
            idempotencyKey: `manual-reject-${order.id}-${now.getTime()}`,
            eventType: "MANUAL_REJECT",
            status: "DENY",
            payload: {
              rejectedBy: session.user.email,
              note: parsed.data.note ?? null,
            },
          },
        });
      }
    });

    await recordAuditLog({
      actorId: session.user.id,
      action: "ORDER_PAYMENT_REJECTED",
      entityType: "Order",
      entityId: order.id,
      metadata: { orderNumber: order.orderNumber, note: parsed.data.note },
    });

    await createUserNotification({
      userId: order.userId,
      type: "PAYMENT_REJECTED",
      title: `Pembayaran #${order.orderNumber} Ditolak`,
      body:
        parsed.data.note ||
        "Bukti pembayaran tidak sesuai. Silakan hubungi tim YUMNA atau buat pesanan ulang.",
      data: { orderId: order.id },
    });

    return NextResponse.json({
      message: "Pembayaran ditolak, kupon dikembalikan (jika ada), dan pesanan dibatalkan.",
      status: "CANCELLED",
    });
  } catch (error) {
    console.error("Verify order error:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan saat memverifikasi pesanan." },
      { status: 500 }
    );
  }
}
