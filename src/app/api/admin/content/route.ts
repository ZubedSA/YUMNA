import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { CACHE_TAGS, invalidateCacheTags } from "@/lib/cache";
import { db } from "@/lib/db";
import { recordAuditLog } from "@/lib/security";

const contentActionSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("testimonial_toggle"),
    id: z.string().min(1),
    isApproved: z.boolean(),
  }),
  z.object({
    type: z.literal("faq_create"),
    question: z.string().trim().min(5).max(300),
    answer: z.string().trim().min(10).max(2000),
  }),
  z.object({
    type: z.literal("faq_toggle"),
    id: z.string().min(1),
    isActive: z.boolean(),
  }),
]);

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json();
  const parsed = contentActionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Data konten tidak valid." }, { status: 400 });
  }

  const payload = parsed.data;

  if (payload.type === "testimonial_toggle") {
    const updated = await db.testimonial.update({
      where: { id: payload.id },
      data: { isApproved: payload.isApproved },
    });
    await recordAuditLog({
      actorId: session.user.id,
      action: "TESTIMONIAL_MODERATE",
      entityType: "Testimonial",
      entityId: updated.id,
      metadata: { isApproved: updated.isApproved },
    });
    invalidateCacheTags(CACHE_TAGS.testimonials);
    return NextResponse.json({ testimonial: updated });
  }

  if (payload.type === "faq_create") {
    const faq = await db.fAQ.create({
      data: {
        question: payload.question,
        answer: payload.answer,
        isActive: true,
      },
    });
    await recordAuditLog({
      actorId: session.user.id,
      action: "FAQ_CREATE",
      entityType: "FAQ",
      entityId: faq.id,
    });
    invalidateCacheTags(CACHE_TAGS.faqs);
    return NextResponse.json({ faq }, { status: 201 });
  }

  const faq = await db.fAQ.update({
    where: { id: payload.id },
    data: { isActive: payload.isActive },
  });
  await recordAuditLog({
    actorId: session.user.id,
    action: "FAQ_TOGGLE",
    entityType: "FAQ",
    entityId: faq.id,
    metadata: { isActive: faq.isActive },
  });
  invalidateCacheTags(CACHE_TAGS.faqs);
  return NextResponse.json({ faq });
}
