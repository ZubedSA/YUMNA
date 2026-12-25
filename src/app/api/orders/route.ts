import { NextResponse } from "next/server";
import { randomBytes } from "crypto";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { getManualPaymentSettings } from "@/modules/commerce/payment-settings";
import { calculateOrderTotals } from "@/modules/commerce/pricing";
import { createUserNotification } from "@/modules/notifications/service";

const createOrderSchema = z.object({
  invitationId: z.string().min(1, "Undangan wajib dipilih."),
  packageSlug: z.string().min(1, "Paket wajib dipilih."),
  paymentMethod: z.enum(["DANA", "QRIS"]),
  couponCode: z.string().trim().toUpperCase().optional().or(z.literal("")),
});

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const parsed = createOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Data checkout tidak valid." },
        { status: 400 }
      );
    }

    const settings = await getManualPaymentSettings();
    if (parsed.data.paymentMethod === "DANA" && !settings.danaEnabled) {
      return NextResponse.json(
        { error: "Pembayaran melalui DANA sedang dinonaktifkan." },
        { status: 400 }
      );
    }
    if (parsed.data.paymentMethod === "QRIS" && !settings.qrisEnabled) {
      return NextResponse.json(
        { error: "Pembayaran melalui QRIS sedang dinonaktifkan." },
        { status: 400 }
      );
    }

    const [invitation, pkg] = await Promise.all([
      db.invitation.findFirst({
        where: { id: parsed.data.invitationId, userId: session.user.id, deletedAt: null },
        select: { id: true, title: true, templateId: true },
      }),
      db.package.findFirst({
        where: { slug: parsed.data.packageSlug, status: "ACTIVE", deletedAt: null },
        include: { features: true },
      }),
    ]);

    if (!invitation) {
      return NextResponse.json(
        { error: "Undangan tidak ditemukan." },
        { status: 404 }
      );
    }
    if (!pkg) {
      return NextResponse.json(
        { error: "Paket layanan tidak tersedia." },
        { status: 404 }
      );
    }

    const rawSubtotal = pkg.price;
    const orderNumber = `YMN-${Date.now().toString().slice(-6)}-${randomBytes(2)
      .toString("hex")
      .toUpperCase()}`;

    const created = await db.$transaction(async (tx) => {
      let couponForCalc: {
        discountType: "PERCENTAGE" | "FIXED";
        discountValue: number;
        maxDiscount?: number | null;
      } | null = null;
      let couponId: string | null = null;

      if (parsed.data.couponCode) {
        const coupon = await tx.coupon.findUnique({
          where: { code: parsed.data.couponCode },
        });

        const now = new Date();
        if (
          !coupon ||
          !coupon.isActive ||
          (coupon.startsAt && coupon.startsAt > now) ||
          (coupon.expiresAt && coupon.expiresAt < now) ||
          rawSubtotal < coupon.minTransaction
        ) {
          throw new Error("COUPON_INVALID");
        }

        const userUsage = await tx.couponUsage.count({
          where: { couponId: coupon.id, userId: session.user.id },
        });
        if (userUsage >= coupon.perUserLimit) {
          throw new Error("COUPON_USER_LIMIT");
        }

        // Atomic conditional increment prevents concurrent requests from exceeding usageLimit
        if (coupon.usageLimit !== null) {
          const reserved = await tx.coupon.updateMany({
            where: {
              id: coupon.id,
              usedCount: { lt: coupon.usageLimit },
            },
            data: { usedCount: { increment: 1 } },
          });
          if (reserved.count === 0) {
            throw new Error("COUPON_EXHAUSTED");
          }
        } else {
          await tx.coupon.update({
            where: { id: coupon.id },
            data: { usedCount: { increment: 1 } },
          });
        }

        couponForCalc = {
          discountType: coupon.discountType,
          discountValue: coupon.discountValue,
          maxDiscount: coupon.maxDiscount,
        };
        couponId = coupon.id;
      }

      const { subtotalAmount, discountAmount, totalAmount } =
        calculateOrderTotals(rawSubtotal, couponForCalc);

      const order = await tx.order.create({
        data: {
          orderNumber,
          userId: session.user.id,
          status: "PENDING_PAYMENT",
          subtotalAmount,
          discountAmount,
          totalAmount,
          couponId,
          expiredAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
        },
      });

      await tx.orderItem.create({
        data: {
          orderId: order.id,
          invitationId: invitation.id,
          templateId: invitation.templateId,
          packageId: pkg.id,
          itemName: `Paket ${pkg.name} — ${invitation.title}`,
          unitPrice: pkg.price,
          quantity: 1,
          totalPrice: pkg.price,
          packageSnapshot: {
            name: pkg.name,
            slug: pkg.slug,
            price: pkg.price,
            activeDays: pkg.activeDays,
            maxPhotos: pkg.maxPhotos,
            maxVideos: pkg.maxVideos,
            features: pkg.features,
          },
        },
      });

      const payment = await tx.payment.create({
        data: {
          orderId: order.id,
          provider: "MANUAL",
          externalOrderId: orderNumber,
          paymentType: parsed.data.paymentMethod,
          amount: totalAmount,
          status: "PENDING",
        },
      });

      if (couponId) {
        await tx.couponUsage.create({
          data: {
            couponId,
            userId: session.user.id,
            orderId: order.id,
          },
        });
      }

      return { order, payment };
    });

    await createUserNotification({
      userId: session.user.id,
      type: "ORDER_CREATED",
      title: `Pesanan #${created.order.orderNumber} Dibuat`,
      body: `Silakan selesaikan pembayaran ${parsed.data.paymentMethod} dan unggah bukti transfer agar undangan "${invitation.title}" segera aktif.`,
      data: { orderId: created.order.id },
    });

    return NextResponse.json(
      {
        message: "Pesanan berhasil dibuat. Silakan transfer dan unggah bukti pembayaran.",
        order: {
          id: created.order.id,
          orderNumber: created.order.orderNumber,
          totalAmount: created.order.totalAmount,
          status: created.order.status,
          paymentMethod: created.payment.paymentType,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "COUPON_INVALID") {
        return NextResponse.json(
          { error: "Kode kupon tidak valid atau sudah kedaluwarsa." },
          { status: 400 }
        );
      }
      if (error.message === "COUPON_USER_LIMIT") {
        return NextResponse.json(
          { error: "Batas penggunaan kupon untuk akun Anda telah tercapai." },
          { status: 400 }
        );
      }
      if (error.message === "COUPON_EXHAUSTED") {
        return NextResponse.json(
          { error: "Kuota kode kupon sudah habis." },
          { status: 400 }
        );
      }
    }
    console.error("Create order error:", error);
    return NextResponse.json(
      { error: "Gagal membuat pesanan." },
      { status: 500 }
    );
  }
}
