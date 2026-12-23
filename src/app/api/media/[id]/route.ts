import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { isOwnerOrAdmin } from "@/lib/auth-helpers";
import { db } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const asset = await db.mediaAsset.findFirst({
      where: { id, deletedAt: null },
      select: {
        data: true,
        mimeType: true,
        fileName: true,
        sizeBytes: true,
      },
    });

    if (!asset || !asset.data) {
      return NextResponse.json(
        { error: "Media tidak ditemukan." },
        { status: 404 }
      );
    }

    const safeDispositionName = asset.fileName.replace(/["\\\r\n]/g, "_");
    return new NextResponse(new Uint8Array(asset.data), {
      status: 200,
      headers: {
        "Content-Type": asset.mimeType,
        "Content-Length": String(asset.data.byteLength),
        "Content-Disposition": `inline; filename="${safeDispositionName}"`,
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
      select: { id: true, userId: true },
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
