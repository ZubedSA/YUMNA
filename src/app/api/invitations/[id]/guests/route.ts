import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { isOwnerOrAdmin } from "@/lib/auth-helpers";
import { db } from "@/lib/db";
import { slugify } from "@/lib/utils";

const guestSchema = z.object({
  name: z.string().trim().min(2, "Nama tamu minimal 2 karakter.").max(80),
  groupName: z.string().trim().max(60).optional().or(z.literal("")),
  phone: z.string().trim().max(25).optional().or(z.literal("")),
});

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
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

    const [guests, rsvps, messages] = await Promise.all([
      db.invitationGuest.findMany({
        where: { invitationId: id },
        orderBy: [{ createdAt: "desc" }],
      }),
      db.invitationRSVP.findMany({
        where: { invitationId: id },
        orderBy: [{ createdAt: "desc" }],
      }),
      db.invitationMessage.findMany({
        where: { invitationId: id },
        orderBy: [{ createdAt: "desc" }],
      }),
    ]);

    return NextResponse.json({ guests, rsvps, messages });
  } catch (error) {
    console.error("Get guests error:", error);
    return NextResponse.json({ error: "Gagal memuat daftar tamu." }, { status: 500 });
  }
}

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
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
    const parsed = guestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Data tamu tidak valid." },
        { status: 400 }
      );
    }

    const baseSlug = slugify(parsed.data.name) || "tamu";
    let personalSlug = baseSlug;
    const conflict = await db.invitationGuest.findUnique({
      where: {
        invitationId_personalSlug: {
          invitationId: id,
          personalSlug,
        },
      },
    });
    if (conflict) {
      personalSlug = `${baseSlug}-${Date.now().toString(36).slice(-4)}`;
    }

    const guest = await db.invitationGuest.create({
      data: {
        invitationId: id,
        name: parsed.data.name,
        groupName: parsed.data.groupName || null,
        phone: parsed.data.phone || null,
        personalSlug,
      },
    });

    return NextResponse.json({ guest }, { status: 201 });
  } catch (error) {
    console.error("Create guest error:", error);
    return NextResponse.json({ error: "Gagal menambahkan tamu." }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    const { searchParams } = new URL(request.url);
    const guestId = searchParams.get("guestId");

    if (!guestId) {
      return NextResponse.json({ error: "guestId wajib diisi." }, { status: 400 });
    }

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

    await db.invitationGuest.deleteMany({
      where: { id: guestId, invitationId: id },
    });

    return NextResponse.json({ message: "Tamu dihapus." });
  } catch (error) {
    console.error("Delete guest error:", error);
    return NextResponse.json({ error: "Gagal menghapus tamu." }, { status: 500 });
  }
}
