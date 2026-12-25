import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { checkRateLimit } from "@/lib/security";
import {
  buildObjectStorageKey,
  buildPostgresFallbackKey,
  deleteObjectFromStorage,
  getActiveStorageBackend,
  isObjectStorageConfigured,
  putObjectToStorage,
} from "@/lib/storage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "audio/mpeg",
  "audio/mp4",
  "audio/ogg",
  "video/mp4",
]);

const EXTENSION_MIME_MAP: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  jfif: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  gif: "image/gif",
  mp3: "audio/mpeg",
  m4a: "audio/mp4",
  ogg: "audio/ogg",
  mp4: "video/mp4",
};

const MAX_FILE_SIZE_BYTES = 4 * 1024 * 1024; // 4 MB limit per upload

function sanitizeFileName(name: string): string {
  return (
    name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9._-]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 80) || "file"
  );
}

function resolveNormalizedMimeType(file: File): string {
  const raw = (file.type || "").toLowerCase().trim();
  if (raw === "image/jpg" || raw === "image/pjpeg") return "image/jpeg";
  if (raw === "image/x-png") return "image/png";
  if (ALLOWED_MIME_TYPES.has(raw)) return raw;

  if (!raw || raw === "application/octet-stream") {
    const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
    if (ext && EXTENSION_MIME_MAP[ext]) {
      return EXTENSION_MIME_MAP[ext];
    }
  }

  return raw;
}

function hasValidImageMagicBytes(mimeType: string, buf: Buffer): boolean {
  if (buf.length < 12) return false;
  if (mimeType === "image/jpeg") {
    return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  }
  if (mimeType === "image/png") {
    return (
      buf[0] === 0x89 &&
      buf[1] === 0x50 &&
      buf[2] === 0x4e &&
      buf[3] === 0x47
    );
  }
  if (mimeType === "image/gif") {
    const head = buf.subarray(0, 4).toString("ascii");
    return head === "GIF8";
  }
  if (mimeType === "image/webp") {
    const riff = buf.subarray(0, 4).toString("ascii");
    const webp = buf.subarray(8, 12).toString("ascii");
    return riff === "RIFF" && webp === "WEBP";
  }
  return true;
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

    return NextResponse.json({
      assets,
      storageBackend: getActiveStorageBackend(),
    });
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

    if (!checkRateLimit(`media-upload:${session.user.id}`, 25, 60_000)) {
      return NextResponse.json(
        { error: "Terlalu banyak unggahan dalam waktu singkat. Coba sebentar lagi." },
        { status: 429 }
      );
    }

    const formData = await request.formData();
    const file = formData.get("file");
    const purpose = String(formData.get("purpose") || "invitation_photo").slice(
      0,
      80
    );

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "File tidak ditemukan pada permintaan." },
        { status: 400 }
      );
    }

    const mimeType = resolveNormalizedMimeType(file);
    if (!ALLOWED_MIME_TYPES.has(mimeType)) {
      return NextResponse.json(
        {
          error:
            "Format file tidak didukung. Gunakan JPG, PNG, WebP, GIF, MP3, atau MP4.",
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

    if (
      mimeType.startsWith("image/") &&
      !hasValidImageMagicBytes(mimeType, buffer)
    ) {
      return NextResponse.json(
        {
          error:
            "Isi file gambar tidak valid atau rusak. Pastikan file benar-benar berformat JPG, PNG, WebP, atau GIF.",
        },
        { status: 400 }
      );
    }

    const safeName = sanitizeFileName(file.name);
    const assetId = `ma_${randomUUID().replace(/-/g, "").slice(0, 22)}`;
    const publicUrl = `/api/media/${assetId}`;
    const useObjectStorage = isObjectStorageConfigured();

    let storageKey: string;
    if (useObjectStorage) {
      storageKey = buildObjectStorageKey(session.user.id, assetId, safeName);
      await putObjectToStorage({
        key: storageKey,
        body: buffer,
        contentType: mimeType,
      });
    } else {
      storageKey = buildPostgresFallbackKey(
        session.user.id,
        assetId,
        safeName
      );
    }

    // Store binary payload ONLY when falling back to PostgreSQL.
    // When Neon Object Storage is configured, MediaAsset holds lightweight metadata only.
    let created;
    try {
      created = await db.mediaAsset.create({
        data: {
          id: assetId,
          userId: session.user.id,
          storageKey,
          url: publicUrl,
          fileName: safeName,
          mimeType,
          sizeBytes: buffer.byteLength,
          data: useObjectStorage ? null : buffer,
          purpose,
        },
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
    } catch (dbErr) {
      // Prevent orphan object in S3 if DB metadata insert fails
      if (useObjectStorage) {
        await deleteObjectFromStorage(storageKey).catch(() => {});
      }
      throw dbErr;
    }

    return NextResponse.json(
      {
        asset: created,
        storageBackend: useObjectStorage
          ? "neon_object_storage"
          : "neon_postgres",
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Media upload error:", error);
    const errCode =
      typeof error === "object" && error && "code" in error
        ? String((error as { code?: unknown }).code)
        : null;
    const errName =
      typeof error === "object" && error && "name" in error
        ? String((error as { name?: unknown }).name)
        : null;
    const detail = errCode || (errName && errName !== "Error" ? errName : null);
    return NextResponse.json(
      {
        error: detail
          ? `Gagal menyimpan media ke Neon Storage (${detail}). Periksa konfigurasi bucket dan coba lagi.`
          : "Gagal menyimpan media ke Neon Storage. Periksa koneksi & konfigurasi bucket lalu coba lagi.",
      },
      { status: 500 }
    );
  }
}
