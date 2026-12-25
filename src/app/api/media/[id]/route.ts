import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { isOwnerOrAdmin } from "@/lib/auth-helpers";
import { db } from "@/lib/db";
import { collectGlobalProtectedMediaIds } from "@/modules/invitations/retention";
import {
  deleteObjectFromStorage,
  getObjectFromStorage,
  isObjectStorageConfigured,
  isObjectStorageKey,
} from "@/lib/storage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const meta = await db.mediaAsset.findFirst({
      where: { id, deletedAt: null },
      select: {
        storageKey: true,
        mimeType: true,
        fileName: true,
        sizeBytes: true,
      },
    });

    if (!meta) {
      return NextResponse.json(
        { error: "Media tidak ditemukan." },
        { status: 404 }
      );
    }

    const etag = `"${id}-${meta.sizeBytes}"`;
    if (request.headers.get("if-none-match") === etag) {
      return new NextResponse(null, {
        status: 304,
        headers: {
          ETag: etag,
          "Cache-Control": "public, max-age=31536000, immutable",
        },
      });
    }

    let payloadBytes: Uint8Array | null = null;
    let contentType = meta.mimeType;

    // Primary: fetch from Neon Object Storage when key belongs to the bucket
    if (isObjectStorageKey(meta.storageKey) && isObjectStorageConfigured()) {
      const obj = await getObjectFromStorage(meta.storageKey);
      if (obj) {
        payloadBytes = obj.bytes;
        if (obj.contentType) contentType = obj.contentType;
      }
    }

    // Fallback: only load legacy Postgres bytea blob when Object Storage didn't serve it
    if (!payloadBytes) {
      const legacy = await db.mediaAsset.findFirst({
        where: { id, deletedAt: null },
        select: { data: true },
      });
      if (legacy?.data) {
        payloadBytes = new Uint8Array(legacy.data);
      }
    }

    if (!payloadBytes) {
      return NextResponse.json(
        { error: "File media tidak ditemukan di penyimpanan." },
        { status: 404 }
      );
    }

    const safeDispositionName = meta.fileName.replace(/["\\\r\n]/g, "_");
    return new NextResponse(Buffer.from(payloadBytes), {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Content-Length": String(payloadBytes.byteLength),
        "Content-Disposition": `inline; filename="${safeDispositionName}"`,
        ETag: etag,
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    console.error("Media fetch error:", error);
    return NextResponse.json(
      { error: "Gagal mengambil media." },
      { status: 500 }
    );
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    const asset = await db.mediaAsset.findFirst({
      where: { id, deletedAt: null },
      select: { id: true, userId: true, storageKey: true },
    });

    if (!asset) {
      return NextResponse.json(
        { error: "Media tidak ditemukan." },
        { status: 404 }
      );
    }

    if (!asset.userId || !isOwnerOrAdmin(session.user, asset.userId)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Protect media actively used in invitations, payment proofs, QRIS, categories, or templates
    const protectedIds = await collectGlobalProtectedMediaIds();
    if (protectedIds.has(asset.id)) {
      return NextResponse.json(
        {
          error:
            "Media ini masih digunakan oleh undangan aktif, bukti pembayaran, QRIS, atau template sehingga tidak dapat dihapus.",
        },
        { status: 409 }
      );
    }

    if (isObjectStorageKey(asset.storageKey) && isObjectStorageConfigured()) {
      await deleteObjectFromStorage(asset.storageKey);
    }

    await db.mediaAsset.update({
      where: { id: asset.id },
      data: {
        deletedAt: new Date(),
        data: null,
      },
    });

    return NextResponse.json({ message: "Media berhasil dihapus." });
  } catch (error) {
    console.error("Media delete error:", error);
    return NextResponse.json(
      { error: "Gagal menghapus media." },
      { status: 500 }
    );
  }
}
