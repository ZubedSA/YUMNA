import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

const proofSchema = z.object({
  proofImageUrl: z.string().trim().min(1, "Bukti transfer wajib diunggah."),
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

    if (order.status === "PAID" || order.status === "COMPLETED") {
      return NextResponse.json(
        { error: "Pesanan ini sudah lunas." },
        { status: 400 }
      );
    }

    const body = await request.json();
    const parsed = proofSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Mohon lengkapi bukti transfer dan nama pengirim." },
        { status: 400 }
      );
    }

    const payment = order.payments[0];
    const now = new Date();

    await db.$transaction(async (tx) => {
      await tx.payment.update({
        where: { id: payment.id },
        data: {
          rawResponse: {
            proofImageUrl: parsed.data.proofImageUrl,
            senderName: parsed.data.senderName,
            note: parsed.data.note || null,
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
            senderName: parsed.data.senderName,
            proofImageUrl: parsed.data.proofImageUrl,
          },
        },
      });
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
