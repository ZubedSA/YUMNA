import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { recordAuditLog } from "@/lib/security";

const userStatusSchema = z.object({
  userId: z.string().min(1),
  status: z.enum(["ACTIVE", "SUSPENDED"]),
});

export async function PATCH(request: Request) {
  const session = await auth();
  if (!session?.user?.id || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json();
  const parsed = userStatusSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Data tidak valid." }, { status: 400 });
  }

  if (parsed.data.userId === session.user.id) {
    return NextResponse.json(
      { error: "Admin tidak dapat menangguhkan akunnya sendiri." },
      { status: 400 }
    );
  }

  const updated = await db.user.update({
    where: { id: parsed.data.userId },
    data: { status: parsed.data.status },
    select: { id: true, email: true, status: true },
  });

  await recordAuditLog({
    actorId: session.user.id,
    action: `USER_${parsed.data.status}`,
    entityType: "User",
    entityId: updated.id,
    metadata: { email: updated.email, status: updated.status },
  });

  return NextResponse.json({ user: updated });
}
