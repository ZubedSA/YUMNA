import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth-helpers";
import { db } from "@/lib/db";
import { AdminShell } from "@/components/admin/admin-shell";
import { UsersManager } from "@/components/admin/users-manager";

export const metadata: Metadata = {
  title: "Admin — Manajemen Pelanggan",
};

export default async function AdminUsersPage() {
  const session = await requireAdmin();

  const rows = await db.user.findMany({
    where: { deletedAt: null },
    orderBy: [{ createdAt: "desc" }],
    include: {
      _count: { select: { invitations: true, orders: true } },
    },
  });

  return (
    <AdminShell adminEmail={session.user.email}>
      <div className="mb-6">
        <h1 className="font-display text-3xl font-bold text-stone-900">
          Manajemen Pelanggan
        </h1>
        <p className="mt-1 text-sm text-stone-600">
          Pantau daftar pelanggan terdaftar, jumlah undangan, dan status akun.
        </p>
      </div>

      <UsersManager
        initialUsers={rows.map((u) => ({
          id: u.id,
          name: u.name,
          email: u.email,
          phone: u.phone,
          role: u.role,
          status: u.status,
          invitationCount: u._count.invitations,
          orderCount: u._count.orders,
          createdAt: u.createdAt.toISOString(),
        }))}
      />
    </AdminShell>
  );
}
