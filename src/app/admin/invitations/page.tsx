import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth-helpers";
import { db } from "@/lib/db";
import { AdminShell } from "@/components/admin/admin-shell";
import { InvitationsManager } from "@/components/admin/invitations-manager";

export const metadata: Metadata = {
  title: "Admin — Pengawasan & Undangan Klien",
};

interface StoredClientOrder {
  source?: string;
  clientName?: string;
  clientWhatsapp?: string;
  packageName?: string;
  activeDays?: number;
}

export default async function AdminInvitationsPage() {
  const session = await requireAdmin();

  const [rows, templates, packages] = await Promise.all([
    db.invitation.findMany({
      where: { deletedAt: null },
      orderBy: [{ updatedAt: "desc" }],
      include: {
        user: { select: { email: true } },
        category: { select: { name: true } },
        template: { select: { name: true } },
      },
    }),
    db.template.findMany({
      where: { status: "ACTIVE", deletedAt: null },
      orderBy: [{ name: "asc" }],
      select: {
        slug: true,
        name: true,
        category: { select: { name: true } },
      },
    }),
    db.package.findMany({
      where: { status: "ACTIVE", deletedAt: null },
      orderBy: [{ sortOrder: "asc" }, { price: "asc" }],
      select: {
        name: true,
        activeDays: true,
      },
    }),
  ]);

  return (
    <AdminShell adminEmail={session.user.email}>
      <div className="mb-6">
        <h1 className="font-display text-3xl font-bold text-stone-900">
          Undangan Publik &amp; Pesanan Klien (WA)
        </h1>
        <p className="mt-1 text-sm text-stone-600">
          Buat undangan klien dari pesanan WhatsApp, edit langsung di Studio,
          pantau masa aktif, atau tangguhkan undangan bila diperlukan.
        </p>
      </div>

      <InvitationsManager
        initialInvitations={rows.map((r) => {
          const extra = (r.extraData as { clientOrder?: StoredClientOrder } | null) ?? null;
          const clientOrder =
            extra?.clientOrder?.source === "WHATSAPP" ? extra.clientOrder : null;
          return {
            id: r.id,
            title: r.title,
            slug: r.slug,
            status: r.status,
            ownerEmail: r.user.email,
            categoryName: r.category.name,
            templateName: r.template.name,
            expiresAt: r.expiresAt ? r.expiresAt.toISOString() : null,
            updatedAt: r.updatedAt.toISOString(),
            clientOrder: clientOrder
              ? {
                  clientName: clientOrder.clientName || "",
                  clientWhatsapp: clientOrder.clientWhatsapp || "",
                  packageName: clientOrder.packageName || "Terima Beres",
                }
              : null,
          };
        })}
        templates={templates.map((t) => ({
          slug: t.slug,
          name: t.name,
          categoryName: t.category.name,
        }))}
        packages={packages}
      />
    </AdminShell>
  );
}
