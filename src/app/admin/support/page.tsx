import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth-helpers";
import { db } from "@/lib/db";
import { AdminShell } from "@/components/admin/admin-shell";
import { SupportTicketsManager } from "@/components/admin/support-tickets-manager";

export const metadata: Metadata = {
  title: "Admin — Pesan & Tiket Bantuan",
};

export const dynamic = "force-dynamic";

export default async function AdminSupportPage() {
  const session = await requireAdmin();

  const tickets = await db.supportTicket.findMany({
    orderBy: [{ createdAt: "desc" }],
    take: 100,
  });

  return (
    <AdminShell adminEmail={session.user.email}>
      <div className="mb-6">
        <h1 className="font-display text-3xl font-bold text-stone-900">
          Pesan &amp; Tiket Bantuan
        </h1>
        <p className="mt-1 text-sm text-stone-600">
          Kelola pesan yang masuk dari formulir halaman Kontak pelanggan.
        </p>
      </div>

      <SupportTicketsManager
        initialTickets={tickets.map((t) => ({
          id: t.id,
          email: t.email,
          subject: t.subject,
          message: t.message,
          status: t.status,
          createdAt: t.createdAt.toISOString(),
        }))}
      />
    </AdminShell>
  );
}
