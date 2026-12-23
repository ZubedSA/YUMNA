import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth-helpers";
import { db } from "@/lib/db";
import { AdminShell } from "@/components/admin/admin-shell";
import { InvitationsManager } from "@/components/admin/invitations-manager";

export const metadata: Metadata = {
  title: "Admin — Pengawasan Undangan",
};

export default async function AdminInvitationsPage() {
  const session = await requireAdmin();

  const rows = await db.invitation.findMany({
    where: { deletedAt: null },
    orderBy: [{ updatedAt: "desc" }],
    include: {
      user: { select: { email: true } },
      category: { select: { name: true } },
      template: { select: { name: true } },
    },
  });

  return (
    <AdminShell adminEmail={session.user.email}>
      <div className="mb-6">
        <h1 className="font-display text-3xl font-bold text-stone-900">
          Pengawasan Undangan Publik
        </h1>
        <p className="mt-1 text-sm text-stone-600">
          Pantau status publikasi dan tangguhkan undangan apabila ditemukan
          pelanggaran kebijakan.
        </p>
      </div>

      <InvitationsManager
        initialInvitations={rows.map((r) => ({
          id: r.id,
          title: r.title,
          slug: r.slug,
          status: r.status,
          ownerEmail: r.user.email,
          categoryName: r.category.name,
          templateName: r.template.name,
          updatedAt: r.updatedAt.toISOString(),
        }))}
      />
    </AdminShell>
  );
}
