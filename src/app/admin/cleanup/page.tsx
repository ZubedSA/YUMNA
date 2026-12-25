import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth-helpers";
import { getCleanupPreview } from "@/modules/invitations/retention";
import { AdminShell } from "@/components/admin/admin-shell";
import { CleanupManager } from "@/components/admin/cleanup-manager";

export const metadata: Metadata = {
  title: "Admin — Pembersihan & Retensi Data",
};

export const dynamic = "force-dynamic";

export default async function AdminCleanupPage() {
  const session = await requireAdmin();
  const preview = await getCleanupPreview();

  return (
    <AdminShell adminEmail={session.user.email}>
      <div className="mb-6">
        <h1 className="font-display text-3xl font-bold text-stone-900">
          Pembersihan Otomatis &amp; Retensi Data
        </h1>
        <p className="mt-1 text-sm text-stone-600">
          Kelola penghapusan otomatis undangan non-aktif setelah masa tenggang{" "}
          {preview.settings.expiredGraceDays} hari beserta foto yang tidak lagi
          dipakai agar database tetap ringan dan stabil.
        </p>
      </div>

      <CleanupManager initialPreview={preview} />
    </AdminShell>
  );
}
