import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getActiveStorageBackend } from "@/lib/storage";

export const dynamic = "force-dynamic";

export async function GET() {
  const startedAt = Date.now();
  let dbStatus: "ok" | "error" | "unconfigured" = "unconfigured";

  if (process.env.DATABASE_URL) {
    try {
      await db.$queryRaw`SELECT 1`;
      dbStatus = "ok";
    } catch {
      dbStatus = "error";
    }
  }

  const healthy = dbStatus !== "error";
  return NextResponse.json(
    {
      status: healthy ? "ok" : "degraded",
      service: "yumna-digital-invitation",
      database: dbStatus,
      storage: getActiveStorageBackend(),
      latencyMs: Date.now() - startedAt,
      timestamp: new Date().toISOString(),
    },
    { status: healthy ? 200 : 503 }
  );
}
