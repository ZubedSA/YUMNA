import crypto from "node:crypto";
import { NextResponse } from "next/server";
import {
  getRetentionSettings,
  runRetentionCleanup,
} from "@/modules/invitations/retention";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function isAuthorizedCronRequest(request: Request): {
  ok: boolean;
  status: number;
  error?: string;
} {
  const secret = process.env.CRON_SECRET?.trim();
  if (!secret) {
    return {
      ok: false,
      status: 503,
      error: "CRON_SECRET belum dikonfigurasi pada environment server.",
    };
  }

  const authHeader = request.headers.get("authorization") ?? "";
  const bearerToken = authHeader.toLowerCase().startsWith("bearer ")
    ? authHeader.slice(7).trim()
    : "";
  const altHeader = request.headers.get("x-cron-secret")?.trim() ?? "";
  const provided = bearerToken || altHeader;

  if (!provided) {
    return { ok: false, status: 401, error: "Unauthorized" };
  }

  const expectedBuf = Buffer.from(secret, "utf8");
  const providedBuf = Buffer.from(provided, "utf8");

  if (expectedBuf.length !== providedBuf.length) {
    return { ok: false, status: 401, error: "Unauthorized" };
  }

  if (!crypto.timingSafeEqual(expectedBuf, providedBuf)) {
    return { ok: false, status: 401, error: "Unauthorized" };
  }

  return { ok: true, status: 200 };
}

async function handleCronCleanup(request: Request) {
  const authCheck = isAuthorizedCronRequest(request);
  if (!authCheck.ok) {
    return NextResponse.json(
      { error: authCheck.error },
      { status: authCheck.status }
    );
  }

  const settings = await getRetentionSettings();
  if (!settings.autoCleanupEnabled) {
    return NextResponse.json({
      skipped: true,
      reason: "autoCleanupEnabled dinonaktifkan oleh admin.",
    });
  }

  try {
    const result = await runRetentionCleanup({
      source: "cron",
      sendWarnings: true,
    });

    return NextResponse.json({
      ok: true,
      executedAt: new Date().toISOString(),
      result,
    });
  } catch (err) {
    console.error("Cron retention cleanup failed:", err);
    return NextResponse.json(
      { error: "Gagal menjalankan pembersihan otomatis." },
      { status: 500 }
    );
  }
}

export async function GET(request: Request) {
  return handleCronCleanup(request);
}

export async function POST(request: Request) {
  return handleCronCleanup(request);
}
