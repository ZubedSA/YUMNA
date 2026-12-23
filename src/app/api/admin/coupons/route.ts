import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { recordAuditLog } from "@/lib/security";

const couponSchema = z.object({
  id: z.string().optional(),
  code: z.string().trim().toUpperCase().min(3).max(32),
  description: z.string().trim().max(200).optional().or(z.literal("")),
  discountType: z.enum(["PERCENTAGE", "FIXED"]),
  discountValue: z.number().int().min(1),
  minTransaction: z.number().int().min(0).default(0),
  usageLimit: z.number().int().min(1).nullable().optional(),
  isActive: z.boolean().default(true),
});

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json();
  const parsed = couponSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Data kupon tidak valid." }, { status: 400 });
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
}

export async function PATCH(request: Request) {
  const session = await auth();
  if (!session?.user?.id || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = (await request.json()) as { id?: string; isActive?: boolean };
  if (!body.id || typeof body.isActive !== "boolean") {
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
}
