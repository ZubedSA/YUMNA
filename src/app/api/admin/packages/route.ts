import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { CACHE_TAGS, invalidateCacheTags } from "@/lib/cache";
import { db } from "@/lib/db";
import { recordAuditLog } from "@/lib/security";

const packageUpdateSchema = z.object({
  id: z.string().min(1),
  name: z.string().trim().min(2).max(60),
  price: z.number().int().min(0),
  activeDays: z.number().int().min(1),
  maxPhotos: z.number().int().min(0),
  maxVideos: z.number().int().min(0),
  isPopular: z.boolean(),
  status: z.enum(["DRAFT", "ACTIVE", "INACTIVE", "ARCHIVED"]),
});

export async function PATCH(request: Request) {
  const session = await auth();
  if (!session?.user?.id || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json();
  const parsed = packageUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Data paket tidak valid." }, { status: 400 });
  }

  const { id, ...data } = parsed.data;
  const updated = await db.package.update({
    where: { id },
    data,
  });

  await recordAuditLog({
    actorId: session.user.id,
    action: "PACKAGE_UPDATE",
    entityType: "Package",
    entityId: updated.id,
    metadata: data,
  });

  invalidateCacheTags(CACHE_TAGS.packages);
  return NextResponse.json({ package: updated });
}
