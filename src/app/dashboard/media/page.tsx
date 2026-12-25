import type { Metadata } from "next";
import { requireSession } from "@/lib/auth-helpers";
import { getActiveStorageBackend } from "@/lib/storage";
import { getCustomerMediaAssets } from "@/modules/invitations/repository";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { MediaManagerClient } from "@/components/dashboard/media-manager-client";

export const metadata: Metadata = {
  title: "Media Saya",
  description: "Kelola foto dan aset undangan Anda yang tersimpan di Neon PostgreSQL.",
};

export default async function DashboardMediaPage() {
  const session = await requireSession("/login");
  const rows = await getCustomerMediaAssets(session.user.id);
  const storageBackend = getActiveStorageBackend();

  const initialAssets = rows.map((row) => ({
    ...row,
    createdAt: row.createdAt.toISOString(),
  }));

  return (
    <DashboardShell
      userEmail={session.user.email}
      isAdmin={session.user.role === "ADMIN"}
    >
      <div className="mb-6">
        <h1 className="font-display text-3xl font-bold text-stone-900">
          Media Saya
        </h1>
        <p className="mt-1 text-sm text-stone-600">
          {storageBackend === "neon_object_storage"
            ? "Seluruh foto baru disimpan langsung di Neon Object Storage dan siap dipakai di berbagai template."
            : "Seluruh foto yang Anda unggah tersimpan aman di Neon dan siap dipakai di berbagai template."}
        </p>
      </div>

      <MediaManagerClient
        initialAssets={initialAssets}
        storageBackend={storageBackend}
      />
    </DashboardShell>
  );
}
