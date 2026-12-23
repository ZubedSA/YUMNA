import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "audio/mpeg",
  "audio/mp4",
  "audio/ogg",
  "video/mp4",
]);

const MAX_FILE_SIZE_BYTES = 4 * 1024 * 1024; // 4 MB limit for Neon PostgreSQL storage

function sanitizeFileName(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80) || "file";
}

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const assets = await db.mediaAsset.findMany({
      where: { userId: session.user.id, deletedAt: null },
      orderBy: [{ createdAt: "desc" }],
      select: {
        id: true,
        url: true,
        fileName: true,
        mimeType: true,
        sizeBytes: true,
        purpose: true,
        createdAt: true,
      },
    });

    return NextResponse.json({ assets });
  } catch (error) {
    console.error("List media error:", error);
    return NextResponse.json(
      { error: "Gagal memuat daftar media." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Autentikasi diperlukan untuk mengunggah media." },
        { status: 401 }
      );
    }

    const formData = await request.formData();
    const file = formData.get("file");
    const purpose = String(formData.get("purpose") || "invitation_photo");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "File tidak ditemukan pada permintaan." },
        { status: 400 }
      );
    }

    if (!ALLOWED_MIME_TYPES.has(file.type)) {
      return NextResponse.json(
        {
          error:
            "Format file tidak didukung. Gunakan JPG, PNG, WebP, MP3, atau MP4.",
        },
        { status: 400 }
      );
    }

    if (file.size <= 0 || file.size > MAX_FILE_SIZE_BYTES) {
      return NextResponse.json(
        {
          error: "Ukuran file harus antara 1 byte hingga maksimal 4 MB.",
        },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const safeName = sanitizeFileName(file.name);
    const storageKey = `neon/${session.user.id}/${randomUUID()}-${safeName}`;

    const created = await db.mediaAsset.create({
      data: {
        userId: session.user.id,
        storageKey,
        url: "", // populated immediately below using generated ID
        fileName: safeName,
        mimeType: file.type,
        sizeBytes: file.size,
        data: buffer,
        purpose,
      },
      select: {
        id: true,
        fileName: true,
        mimeType: true,
        sizeBytes: true,
        purpose: true,
        createdAt: true,
      },
    });

    const publicUrl = `/api/media/${created.id}`;

    await db.mediaAsset.update({
      where: { id: created.id },
      data: { url: publicUrl },
    });

    return NextResponse.json(
      {
        asset: {
          ...created,
          url: publicUrl,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Media upload error:", error);
    return NextResponse.json(
      { error: "Gagal menyimpan media ke database Neon." },
      { status: 500 }
    );
  }
}
