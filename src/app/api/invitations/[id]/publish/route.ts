import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { isOwnerOrAdmin } from "@/lib/auth-helpers";
import { db } from "@/lib/db";

const publishSchema = z.object({
  action: z.enum(["publish", "unpublish"]).default("publish"),
});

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
    const existing = await db.invitation.findFirst({
      where: { id, deletedAt: null },
      select: {
        id: true,
        userId: true,
        status: true,
        slug: true,
        publishedAt: true,
        expiresAt: true,
      },
    });

    if (!existing) {
      return NextResponse.json(
        { error: "Undangan tidak ditemukan." },
        { status: 404 }
      );
    }

    if (!isOwnerOrAdmin(session.user, existing.userId)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    if (existing.status === "SUSPENDED") {
      return NextResponse.json(
        {
          error:
            "Undangan sedang ditangguhkan oleh administrator dan tidak dapat diterbitkan.",
        },
        { status: 403 }
      );
    }

    const body = await request.json().catch(() => ({}));
    const parsed = publishSchema.safeParse(body);
    const action = parsed.success ? parsed.data.action : "publish";

    const now = new Date();
    const defaultExpiry = new Date(now.getTime() + 90 * 24 * 60 * 60 * 1000);

    const updated = await db.invitation.update({
      where: { id: existing.id },
      data:
        action === "publish"
          ? {
              status: "PUBLISHED",
              publishedAt: existing.publishedAt ?? now,
              expiresAt: existing.expiresAt ?? defaultExpiry,
            }
          : {
              status: "DRAFT",
            },
      select: {
        id: true,
        slug: true,
        status: true,
        publishedAt: true,
        expiresAt: true,
      },
    });

    return NextResponse.json({
      message:
        action === "publish"
          ? "Undangan berhasil diterbitkan dan dapat diakses publik."
          : "Undangan dikembalikan ke status Draft.",
      invitation: {
        ...updated,
        publishedAt: updated.publishedAt?.toISOString() ?? null,
        expiresAt: updated.expiresAt?.toISOString() ?? null,
      },
    });
  } catch (error) {
    console.error("Publish invitation error:", error);
    return NextResponse.json(
      { error: "Gagal mengubah status publikasi undangan." },
      { status: 500 }
    );
  }
}
