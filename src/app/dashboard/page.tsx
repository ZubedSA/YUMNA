import type { Metadata } from "next";
import { requireSession } from "@/lib/auth-helpers";
import { getCustomerInvitations } from "@/modules/invitations/repository";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { InvitationListClient } from "@/components/dashboard/invitation-list-client";

export const metadata: Metadata = {
  title: "Dashboard Pelanggan",
  description: "Kelola undangan digital, draft, RSVP, dan pesanan Anda di YUMNA.",
};

export default async function CustomerDashboardPage() {
  const session = await requireSession("/login");

  const { invitations, stats } = await getCustomerInvitations(session.user.id);

  const statCards = [
    { label: "Total Undangan", value: stats.total },
    { label: "Undangan Aktif", value: stats.published },
    { label: "Draft", value: stats.draft },
    { label: "Menunggu Pembayaran", value: stats.pendingPayment },
    { label: "Kedaluwarsa", value: stats.expired },
  ];

  return (
    <DashboardShell
      userEmail={session.user.email}
      isAdmin={session.user.role === "ADMIN"}
    >
      <div className="mb-8">
        <span className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-800">
          Dashboard Pelanggan
        </span>
        <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-stone-900">
          Selamat Datang, {session.user.name ?? "Sahabat YUMNA"}
        </h1>
        <p className="mt-1 text-sm text-stone-600">
          Kelola undangan digital yang tersimpan di Neon PostgreSQL dan lanjutkan
          desain Anda kapan saja.
        </p>
      </div>

      <section className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {statCards.map((card) => (
          <div
            key={card.label}
            className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm"
          >
            <p className="text-xs font-medium text-stone-500">{card.label}</p>
            <p className="mt-1.5 font-display text-3xl font-bold text-stone-900">
              {card.value}
            </p>
          </div>
        ))}
      </section>

      <section>
        <h2 className="mb-4 font-display text-xl font-bold text-stone-900">
          Daftar Undangan Saya
        </h2>
        <InvitationListClient
          initialInvitations={invitations}
          isAdmin={session.user.role === "ADMIN"}
        />
      </section>
    </DashboardShell>
  );
}
