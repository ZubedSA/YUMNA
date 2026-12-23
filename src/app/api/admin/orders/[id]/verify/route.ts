import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { recordAuditLog } from "@/lib/security";
import { createUserNotification } from "@/modules/notifications/service";

const verifyOrderSchema = z.object({
  action: z.enum(["approve", "reject"]),
  note: z.string().trim().max(300).optional(),
});

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await context.params;
  const body = await request.json();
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

    const snapshot = (item?.packageSnapshot ?? {}) as { activeDays?: number };
    const activeDays =
      typeof snapshot.activeDays === "number" && snapshot.activeDays > 0
        ? snapshot.activeDays
        : 90;
    const expiresAt = new Date(now.getTime() + activeDays * 24 * 60 * 60 * 1000);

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

      if (item?.invitationId) {
        await tx.invitation.update({
          where: { id: item.invitationId },
          data: {
            status: "PUBLISHED",
            publishedAt: now,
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
      body: `Pembayaran Anda telah diverifikasi. Undangan Anda kini aktif selama ${activeDays} hari.`,
      data: { orderId: order.id, invitationId: item?.invitationId ?? null },
    });

    return NextResponse.json({
      message: "Pembayaran disetujui dan undangan otomatis diaktifkan!",
      status: "PAID",
    });
  }

  // Reject payment
  await db.$transaction(async (tx) => {
    await tx.order.update({
      where: { id: order.id },
      data: {
        status: "CANCELLED",
        notes: parsed.data.note || "Bukti pembayaran ditolak oleh admin.",
      },
    });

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
    message: "Pembayaran ditolak dan pesanan dibatalkan.",
    status: "CANCELLED",
  });
}
