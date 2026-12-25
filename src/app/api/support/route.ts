import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { checkRateLimit } from "@/lib/security";
import { contactSchema } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      "unknown";
    if (!checkRateLimit(`support:${ip}`, 6, 10 * 60_000)) {
      return NextResponse.json(
        {
          error:
            "Terlalu banyak pesan dikirim dalam waktu singkat. Coba sebentar lagi.",
        },
        { status: 429 }
      );
    }

    const body = await request.json();
    const parsed = contactSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Mohon periksa kembali isian formulir Anda.",
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    if (!process.env.DATABASE_URL) {
      return NextResponse.json(
        {
          message:
            "Pesan berhasil divalidasi (mode pratinjau — belum tersimpan karena DATABASE_URL belum dikonfigurasi).",
          stored: false,
        },
        { status: 200 }
      );
    }

    const ticket = await db.supportTicket.create({
      data: {
        email: parsed.data.email.toLowerCase(),
        subject: parsed.data.subject,
        message: `Nama pengirim: ${parsed.data.name}\n\n${parsed.data.message}`,
        status: "OPEN",
      },
      select: { id: true, createdAt: true },
    });

    return NextResponse.json(
      {
        message: "Terima kasih! Pesan Anda telah kami terima dan akan segera kami balas.",
        ticketId: ticket.id,
        stored: true,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Support ticket error:", error);
    return NextResponse.json(
      { error: "Gagal mengirim pesan. Silakan coba beberapa saat lagi." },
      { status: 500 }
    );
  }
}
