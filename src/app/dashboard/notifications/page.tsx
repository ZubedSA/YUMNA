import type { Metadata } from "next";
import { requireSession } from "@/lib/auth-helpers";
import { getUserNotifications } from "@/modules/notifications/service";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { NotificationsClient } from "@/components/dashboard/notifications-client";

export const metadata: Metadata = {
  title: "Notifikasi",
  description: "Pantau notifikasi pesanan, pembayaran, dan RSVP terbaru.",
};

export default async function DashboardNotificationsPage() {
  const session = await requireSession("/login");
  const rows = await getUserNotifications(session.user.id);

  return (
    <DashboardShell userEmail={session.user.email}>
      <div className="mb-6">
        <h1 className="font-display text-3xl font-bold text-stone-900">
          Notifikasi Aktivitas
        </h1>
        <p className="mt-1 text-sm text-stone-600">
          Pembaruan status pesanan, verifikasi DANA/QRIS, dan konfirmasi RSVP
          tamu Anda.
        </p>
      </div>

      <NotificationsClient
        initialNotifications={rows.map((r) => ({
          id: r.id,
          type: r.type,
          title: r.title,
          body: r.body,
          isRead: r.isRead,
          createdAt: r.createdAt.toISOString(),
        }))}
      />
    </DashboardShell>
  );
}
