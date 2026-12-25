import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { recordAuditLog } from "@/lib/security";

const couponSchema = z
  .object({
    id: z.string().optional(),
    code: z.string().trim().toUpperCase().min(3).max(32),
    description: z.string().trim().max(200).optional().or(z.literal("")),
    discountType: z.enum(["PERCENTAGE", "FIXED"]),
    discountValue: z.number().int().min(1),
    minTransaction: z.number().int().min(0).default(0),
    usageLimit: z.number().int().min(1).nullable().optional(),
    isActive: z.boolean().default(true),
  })
  .refine(
    (data) => data.discountType !== "PERCENTAGE" || data.discountValue <= 100,
    {
      message: "Diskon persentase maksimal 100%.",
      path: ["discountValue"],
    }
  );

export async function POST(request: Request) {
  try {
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

    const parsed = couponSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data kupon tidak valid." },
        { status: 400 }
      );
    }

    const exists = await db.coupon.findUnique({ where: { code: parsed.data.code } });
    if (exists) {
      return NextResponse.json({ error: "Kode kupon sudah terdaftar." }, { status: 409 });
    }

    const coupon = await db.coupon.create({
      data: {
        code: parsed.data.code,
        description: parsed.data.description || null,
        discountType: parsed.data.discountType,
        discountValue: parsed.data.discountValue,
        minTransaction: parsed.data.minTransaction,
        usageLimit: parsed.data.usageLimit ?? null,
        isActive: parsed.data.isActive,
      },
    });

    await recordAuditLog({
      actorId: session.user.id,
      action: "COUPON_CREATE",
      entityType: "Coupon",
      entityId: coupon.id,
      metadata: { code: coupon.code, discountValue: coupon.discountValue },
    });

    return NextResponse.json({ coupon }, { status: 201 });
  } catch (error) {
    console.error("Create coupon error:", error);
    return NextResponse.json({ error: "Gagal membuat kupon." }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = (await request.json().catch(() => null)) as {
      id?: string;
      isActive?: boolean;
    } | null;
    if (!body?.id || typeof body.isActive !== "boolean") {
      return NextResponse.json({ error: "Data tidak valid." }, { status: 400 });
    }

    const updated = await db.coupon.update({
      where: { id: body.id },
      data: { isActive: body.isActive },
    });

    await recordAuditLog({
      actorId: session.user.id,
      action: "COUPON_TOGGLE",
      entityType: "Coupon",
      entityId: updated.id,
      metadata: { isActive: updated.isActive },
    });

    return NextResponse.json({ coupon: updated });
  } catch (error) {
    console.error("Toggle coupon error:", error);
    return NextResponse.json({ error: "Gagal memperbarui kupon." }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "ID kupon wajib diisi." }, { status: 400 });
    }

    const coupon = await db.coupon.findUnique({
      where: { id },
      select: { id: true, code: true, usedCount: true },
    });
    if (!coupon) {
      return NextResponse.json({ error: "Kupon tidak ditemukan." }, { status: 404 });
    }
    if (coupon.usedCount > 0) {
      return NextResponse.json(
        {
          error:
            "Kupon sudah pernah dipakai pada pesanan. Nonaktifkan saja agar riwayat transaksi tetap akurat.",
        },
        { status: 409 }
      );
    }

    await db.coupon.delete({ where: { id } });
    await recordAuditLog({
      actorId: session.user.id,
      action: "COUPON_DELETE",
      entityType: "Coupon",
      entityId: id,
      metadata: { code: coupon.code },
    });

    return NextResponse.json({ message: "Kupon berhasil dihapus." });
  } catch (error) {
    console.error("Delete coupon error:", error);
    return NextResponse.json({ error: "Gagal menghapus kupon." }, { status: 500 });
  }
}
