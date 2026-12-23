import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { recordAuditLog } from "@/lib/security";

const invitationAdminSchema = z.object({
  invitationId: z.string().min(1),
  status: z.enum(["DRAFT", "PUBLISHED", "SUSPENDED", "EXPIRED", "ARCHIVED"]),
  reason: z.string().trim().max(300).optional(),
});

export async function PATCH(request: Request) {
  const session = await auth();
  if (!session?.user?.id || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json();
  const parsed = invitationAdminSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Data tidak valid." }, { status: 400 });
  }

  const updated = await db.invitation.update({
    where: { id: parsed.data.invitationId },
    data: { status: parsed.data.status },
    select: { id: true, slug: true, status: true },
  });

  await recordAuditLog({
    actorId: session.user.id,
    action: `INVITATION_${parsed.data.status}`,
    entityType: "Invitation",
    entityId: updated.id,
    metadata: {
      slug: updated.slug,
      status: updated.status,
      reason: parsed.data.reason,
    },
  });

  return NextResponse.json({ invitation: updated });
}
