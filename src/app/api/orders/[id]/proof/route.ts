import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { isSafeProofImageUrl } from "@/lib/safe-url";
import { checkRateLimit, sanitizePlainText } from "@/lib/security";
import { notifyAdmins } from "@/modules/notifications/service";

const proofSchema = z.object({
  proofImageUrl: z
    .string()
    .trim()
    .min(1, "Bukti transfer wajib diunggah.")
    .refine((val) => isSafeProofImageUrl(val), {
      message: "URL bukti transfer harus berasal dari unggahan media YUMNA.",
    }),
  senderName: z
    .string()
    .trim()
    .min(2, "Nama pengirim minimal 2 karakter.")
    .max(80),
  note: z.string().trim().max(300).optional().or(z.literal("")),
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

    if (!checkRateLimit(`proof:${session.user.id}`, 10, 60_000)) {
      return NextResponse.json(
        { error: "Terlalu banyak percobaan unggah bukti. Coba sebentar lagi." },
        { status: 429 }
      );
    }

    const { id } = await context.params;
    const order = await db.order.findFirst({
      where: { id, userId: session.user.id },
      include: {
        payments: { orderBy: [{ createdAt: "desc" }], take: 1 },
      },
    });

    if (!order || !order.payments[0]) {
      return NextResponse.json(
        { error: "Pesanan tidak ditemukan." },
        { status: 404 }
      );
    }

    if (order.status !== "PENDING_PAYMENT" && order.status !== "PROCESSING") {
      return NextResponse.json(
        {
          error:
            order.status === "PAID" || order.status === "COMPLETED"
              ? "Pesanan ini sudah lunas."
              : "Pesanan ini sudah dibatalkan atau kedaluwarsa. Silakan buat pesanan baru.",
        },
        { status: 400 }
      );
    }

    const body = await request.json();
    const parsed = proofSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ||
            "Mohon lengkapi bukti transfer dan nama pengirim.",
        },
        { status: 400 }
      );
    }

    const payment = order.payments[0];
    const now = new Date();
    const cleanSender = sanitizePlainText(parsed.data.senderName);
    const cleanNote = parsed.data.note ? sanitizePlainText(parsed.data.note) : null;

    await db.$transaction(async (tx) => {
      await tx.payment.update({
        where: { id: payment.id },
        data: {
          rawResponse: {
            proofImageUrl: parsed.data.proofImageUrl,
            senderName: cleanSender,
            note: cleanNote,
            submittedAt: now.toISOString(),
          },
        },
      });

      await tx.order.update({
        where: { id: order.id },
        data: { status: "PROCESSING" },
      });

      await tx.paymentEvent.create({
        data: {
          paymentId: payment.id,
          idempotencyKey: `proof-${order.id}-${now.getTime()}`,
          eventType: "MANUAL_PROOF_UPLOADED",
          status: "PROCESSING",
          payload: {
            senderName: cleanSender,
            proofImageUrl: parsed.data.proofImageUrl,
          },
        },
      });
    });

    await notifyAdmins({
      type: "PAYMENT_PROOF_SUBMITTED",
      title: `Bukti Transfer Masuk #${order.orderNumber}`,
      body: `${cleanSender} mengunggah bukti pembayaran untuk pesanan #${order.orderNumber}. Segera verifikasi di halaman Pesanan Admin.`,
      data: { orderId: order.id, orderNumber: order.orderNumber },
    });

    return NextResponse.json({
      message:
        "Bukti transfer berhasil dikirim! Admin akan segera memverifikasi pembayaran Anda.",
      status: "PROCESSING",
    });
  } catch (error) {
    console.error("Upload payment proof error:", error);
    return NextResponse.json(
      { error: "Gagal mengirim bukti transfer." },
      { status: 500 }
    );
  }
}
