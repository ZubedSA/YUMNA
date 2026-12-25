import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { calculateOrderTotals } from "@/modules/commerce/pricing";

const previewSchema = z.object({
  packageSlug: z.string().min(1),
  couponCode: z.string().trim().toUpperCase().min(1),
});

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json().catch(() => null);
    const parsed = previewSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Masukkan kode kupon yang valid." },
        { status: 400 }
      );
    }

    const [pkg, coupon] = await Promise.all([
      db.package.findFirst({
        where: { slug: parsed.data.packageSlug, status: "ACTIVE", deletedAt: null },
        select: { price: true, name: true },
      }),
      db.coupon.findUnique({ where: { code: parsed.data.couponCode } }),
    ]);

    if (!pkg) {
      return NextResponse.json({ error: "Paket tidak ditemukan." }, { status: 404 });
    }

    const now = new Date();
    if (
      !coupon ||
      !coupon.isActive ||
      (coupon.startsAt && coupon.startsAt > now) ||
      (coupon.expiresAt && coupon.expiresAt < now)
    ) {
      return NextResponse.json(
        { error: "Kode kupon tidak valid atau sudah kedaluwarsa." },
        { status: 400 }
      );
    }

    if (coupon.usageLimit !== null && coupon.usedCount >= coupon.usageLimit) {
      return NextResponse.json(
        { error: "Kuota kode kupon sudah habis." },
        { status: 400 }
      );
    }

    if (pkg.price < coupon.minTransaction) {
      return NextResponse.json(
        { error: `Minimal transaksi kupon ini Rp${coupon.minTransaction.toLocaleString("id-ID")}.` },
        { status: 400 }
      );
    }

    const userUsage = await db.couponUsage.count({
      where: { couponId: coupon.id, userId: session.user.id },
    });
    if (userUsage >= coupon.perUserLimit) {
      return NextResponse.json(
        { error: "Anda sudah mencapai batas pemakaian kupon ini." },
        { status: 400 }
      );
    }

    const totals = calculateOrderTotals(pkg.price, {
      discountType: coupon.discountType,
      discountValue: coupon.discountValue,
      maxDiscount: coupon.maxDiscount,
    });

    return NextResponse.json({
      code: coupon.code,
      ...totals,
    });
  } catch (error) {
    console.error("Preview coupon error:", error);
    return NextResponse.json(
      { error: "Gagal memeriksa kupon." },
      { status: 500 }
    );
  }
}
