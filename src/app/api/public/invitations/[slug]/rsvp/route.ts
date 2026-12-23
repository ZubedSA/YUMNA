import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { checkRateLimit, sanitizePlainText } from "@/lib/security";
import { createUserNotification } from "@/modules/notifications/service";

const publicRsvpSchema = z.object({
  guestName: z
    .string()
    .trim()
    .min(2, "Nama tamu minimal 2 karakter.")
    .max(80, "Nama tamu maksimal 80 karakter."),
  status: z.enum(["HADIR", "TIDAK_HADIR", "MASIH_RAGU"]),
  guestCount: z.number().int().min(0).max(20).default(1),
  message: z.string().trim().max(500, "Ucapan maksimal 500 karakter.").optional(),
});

export async function POST(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      "unknown";

    if (!checkRateLimit(`rsvp:${slug}:${ip}`, 8, 60_000)) {
      return NextResponse.json(
        { error: "Terlalu banyak kiriman dalam waktu singkat. Coba sebentar lagi." },
        { status: 429 }
      );
    }

    const invitation = await db.invitation.findFirst({
      where: {
        slug,
        status: "PUBLISHED",
        deletedAt: null,
      },
      select: { id: true, userId: true, title: true, expiresAt: true },
    });

    if (!invitation) {
      return NextResponse.json(
        { error: "Undangan tidak ditemukan atau belum diterbitkan." },
        { status: 404 }
      );
    }

    if (invitation.expiresAt && invitation.expiresAt < new Date()) {
      return NextResponse.json(
        { error: "Masa aktif undangan telah berakhir." },
        { status: 410 }
      );
    }

    const body = await request.json();
    const parsed = publicRsvpSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Mohon periksa kembali isian RSVP Anda.",
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const cleanName = sanitizePlainText(parsed.data.guestName);
    const cleanMessage = parsed.data.message
      ? sanitizePlainText(parsed.data.message)
      : "";

    const result = await db.$transaction(async (tx) => {
      const rsvp = await tx.invitationRSVP.create({
        data: {
          invitationId: invitation.id,
          guestName: cleanName,
          status: parsed.data.status,
          guestCount:
            parsed.data.status === "HADIR"
              ? Math.max(1, parsed.data.guestCount)
              : 0,
          message: cleanMessage || null,
        },
      });

      let guestMessage = null;
      if (cleanMessage.length > 0) {
        guestMessage = await tx.invitationMessage.create({
          data: {
            invitationId: invitation.id,
            senderName: cleanName,
            message: cleanMessage,
            moderationStatus: "APPROVED",
          },
        });
      }

      return { rsvp, guestMessage };
    });

    await createUserNotification({
      userId: invitation.userId,
      type: "NEW_RSVP",
      title: `RSVP Baru dari ${cleanName}`,
      body: `${cleanName} mengonfirmasi status ${parsed.data.status} untuk undangan "${invitation.title}".`,
      data: { invitationId: invitation.id },
    });

    return NextResponse.json(
      {
        message: "Konfirmasi kehadiran dan doa Anda berhasil tersimpan.",
        rsvp: {
          id: result.rsvp.id,
          guestName: result.rsvp.guestName,
          status: result.rsvp.status,
          guestCount: result.rsvp.guestCount,
          message: result.rsvp.message,
          createdAt: result.rsvp.createdAt.toISOString(),
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Public RSVP error:", error);
    return NextResponse.json(
      { error: "Gagal menyimpan konfirmasi kehadiran." },
      { status: 500 }
    );
  }
}
