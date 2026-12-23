import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth-helpers";
import { db } from "@/lib/db";
import { AdminShell } from "@/components/admin/admin-shell";
import { CategoriesManager } from "@/components/admin/categories-manager";

export const metadata: Metadata = {
  title: "Admin — Manajemen Kategori",
};

export default async function AdminCategoriesPage() {
  const session = await requireAdmin();

  const rows = await db.category.findMany({
    where: { deletedAt: null },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    include: {
      _count: { select: { templates: true, invitations: true } },
    },
  });

  return (
    <AdminShell adminEmail={session.user.email}>
      <div className="mb-6">
        <h1 className="font-display text-3xl font-bold text-stone-900">
          Manajemen Kategori Dinamis
        </h1>
        <p className="mt-1 text-sm text-stone-600">
          Tambah atau kelola kategori acara tanpa perubahan kode. Kategori dengan
          relasi aktif dilindungi dari penghapusan.
        </p>
      </div>

      <CategoriesManager
        initialCategories={rows.map((r) => ({
          id: r.id,
          name: r.name,
          slug: r.slug,
          description: r.description,
          status: r.status,
          sortOrder: r.sortOrder,
          templateCount: r._count.templates,
          invitationCount: r._count.invitations,
        }))}
      />
    </AdminShell>
  );
}
