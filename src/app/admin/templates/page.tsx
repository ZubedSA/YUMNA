import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth-helpers";
import { db } from "@/lib/db";
import { TEMPLATE_VERSION_PRESETS } from "@/modules/templates/presets";
import { AdminShell } from "@/components/admin/admin-shell";
import { TemplatesManager } from "@/components/admin/templates-manager";

export const metadata: Metadata = {
  title: "Admin — Manajemen Template & Builder",
};

export default async function AdminTemplatesPage() {
  const session = await requireAdmin();

  const [rows, categories] = await Promise.all([
    db.template.findMany({
      where: { deletedAt: null },
      orderBy: [{ isFeatured: "desc" }, { usageCount: "desc" }],
      include: {
        category: { select: { name: true } },
        versions: {
          orderBy: [{ versionNumber: "desc" }],
          take: 1,
          select: { version: true },
        },
      },
    }),
    db.category.findMany({
      where: { deletedAt: null },
      orderBy: [{ sortOrder: "asc" }],
      select: { id: true, name: true, slug: true },
    }),
  ]);

  return (
    <AdminShell adminEmail={session.user.email}>
      <div className="mb-6">
        <h1 className="font-display text-3xl font-bold text-stone-900">
          Manajemen Template &amp; Builder
        </h1>
        <p className="mt-1 text-sm text-stone-600">
          Buat template baru, atur section &amp; field dinamis, tema warna, dan
          publikasi versi langsung dari dashboard.
        </p>
      </div>

      <TemplatesManager
        initialTemplates={rows.map((r) => ({
          id: r.id,
          name: r.name,
          slug: r.slug,
          categoryName: r.category.name,
          basePrice: r.basePrice,
          isFeatured: r.isFeatured,
          status: r.status,
          usageCount: r.usageCount,
          latestVersion: r.versions[0]?.version ?? "1.0.0",
        }))}
        categories={categories}
        starterPresets={TEMPLATE_VERSION_PRESETS.map((p) => ({
          slug: p.templateSlug,
          name: p.templateName,
          categoryName: p.categoryName,
        }))}
      />
    </AdminShell>
  );
}
