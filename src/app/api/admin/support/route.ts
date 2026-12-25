import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { recordAuditLog } from "@/lib/security";

const updateTicketSchema = z.object({
  id: z.string().min(1),
  status: z.enum(["OPEN", "IN_PROGRESS", "CLOSED"]),
});

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const tickets = await db.supportTicket.findMany({
      orderBy: [{ createdAt: "desc" }],
      take: 100,
    });

    return NextResponse.json({ tickets });
  } catch (error) {
    console.error("List support tickets error:", error);
    return NextResponse.json(
      { error: "Gagal memuat tiket bantuan." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await request.json().catch(() => null);
    const parsed = updateTicketSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Data tidak valid." }, { status: 400 });
    }

    const updated = await db.supportTicket.update({
      where: { id: parsed.data.id },
      data: { status: parsed.data.status },
    });

    await recordAuditLog({
      actorId: session.user.id,
      action: "SUPPORT_TICKET_STATUS_UPDATE",
      entityType: "SupportTicket",
      entityId: updated.id,
      metadata: { status: updated.status },
    });

    return NextResponse.json({ ticket: updated });
  } catch (error) {
    console.error("Update support ticket error:", error);
    return NextResponse.json(
      { error: "Gagal memperbarui status tiket." },
      { status: 500 }
    );
  }
}
