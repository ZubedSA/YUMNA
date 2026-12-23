import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { isOwnerOrAdmin } from "@/lib/auth-helpers";
import { db } from "@/lib/db";

const moderateSchema = z.object({
  moderationStatus: z.enum(["APPROVED", "HIDDEN", "REJECTED"]),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string; messageId: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id, messageId } = await context.params;
    const invitation = await db.invitation.findFirst({
      where: { id, deletedAt: null },
      select: { id: true, userId: true },
    });

    if (!invitation) {
      return NextResponse.json({ error: "Undangan tidak ditemukan." }, { status: 404 });
    }
    if (!isOwnerOrAdmin(session.user, invitation.userId)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await request.json();
    const parsed = moderateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Status moderasi tidak valid." }, { status: 400 });
    }

    const updated = await db.invitationMessage.updateMany({
      where: { id: messageId, invitationId: id },
      data: { moderationStatus: parsed.data.moderationStatus },
    });

    if (updated.count === 0) {
      return NextResponse.json({ error: "Ucapan tidak ditemukan." }, { status: 404 });
    }

    return NextResponse.json({ message: "Status ucapan diperbarui." });
  } catch (error) {
    console.error("Moderate message error:", error);
    return NextResponse.json(
      { error: "Gagal memperbarui moderasi ucapan." },
      { status: 500 }
    );
  }
}
