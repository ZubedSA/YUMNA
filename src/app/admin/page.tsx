import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth-helpers";
import { db } from "@/lib/db";
import { formatRupiah } from "@/lib/utils";
import { AdminShell } from "@/components/admin/admin-shell";

export const metadata: Metadata = {
  title: "Administrator Dashboard",
  description: "Panel pengelola platform undangan digital YUMNA.",
};

export default async function AdminDashboardPage() {
  const session = await requireAdmin();

  const [
    totalCustomers,
    totalInvitations,
    activeInvitations,
    totalOrders,
    paidOrdersAgg,
    pendingPayments,
    popularTemplates,
    popularCategories,
    recentLogs,
  ] = await Promise.all([
    db.user.count({ where: { role: "CUSTOMER", deletedAt: null } }),
    db.invitation.count({ where: { deletedAt: null } }),
    db.invitation.count({ where: { status: "PUBLISHED", deletedAt: null } }),
    db.order.count(),
    db.order.aggregate({
      where: { status: { in: ["PAID", "COMPLETED"] } },
      _count: { id: true },
      _sum: { totalAmount: true },
    }),
    db.order.count({ where: { status: "PENDING_PAYMENT" } }),
    db.template.findMany({
      where: { deletedAt: null },
      orderBy: [{ usageCount: "desc" }],
      take: 5,
      select: { id: true, name: true, slug: true, usageCount: true, basePrice: true },
    }),
    db.category.findMany({
      where: { deletedAt: null },
      orderBy: [{ sortOrder: "asc" }],
      take: 6,
      include: { _count: { select: { invitations: true, templates: true } } },
    }),
    db.auditLog.findMany({
      orderBy: [{ createdAt: "desc" }],
      take: 8,
      include: { actor: { select: { email: true, name: true } } },
    }),
  ]);

  const metrics = [
    { label: "Total Pelanggan", value: String(totalCustomers) },
    { label: "Total Undangan", value: String(totalInvitations) },
    { label: "Undangan Aktif", value: String(activeInvitations) },
    { label: "Total Pesanan", value: String(totalOrders) },
    { label: "Transaksi Berhasil", value: String(paidOrdersAgg._count.id) },
    {
      label: "Pendapatan",
      value: formatRupiah(paidOrdersAgg._sum.totalAmount ?? 0),
    },
    { label: "Pembayaran Pending", value: String(pendingPayments) },
  ];

  return (
    <AdminShell adminEmail={session.user.email}>
      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold text-stone-900">
          Ringkasan Operasional YUMNA
        </h1>
        <p className="mt-1 text-sm text-stone-600">
          Pantau metrik pelanggan, undangan, transaksi, dan aktivitas sistem
          secara langsung dari Neon PostgreSQL.
        </p>
      </div>

      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
        {metrics.map((m) => (
          <div
            key={m.label}
            className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm"
          >
            <p className="text-[11px] font-medium text-stone-500">{m.label}</p>
            <p className="mt-1.5 font-display text-2xl font-bold text-stone-900">
              {m.value}
            </p>
          </div>
        ))}
      </section>

      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        {/* Popular Templates */}
        <section className="rounded-2xl border border-stone-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-stone-900">
              Template Populer
            </h2>
            <Link
              href="/admin/templates"
              className="text-xs font-semibold text-amber-800 hover:underline"
            >
              Kelola &rarr;
            </Link>
          </div>
          <div className="mt-4 space-y-2.5">
            {popularTemplates.map((tpl) => (
              <div
                key={tpl.id}
                className="flex items-center justify-between rounded-xl bg-stone-50 px-3.5 py-2.5 text-xs"
              >
                <div>
                  <p className="font-semibold text-stone-900">{tpl.name}</p>
                  <p className="text-stone-500">{formatRupiah(tpl.basePrice)}</p>
                </div>
                <span className="rounded-full bg-white px-2.5 py-0.5 font-semibold text-stone-700">
                  {tpl.usageCount} pakai
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Popular Categories */}
        <section className="rounded-2xl border border-stone-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-stone-900">
              Kategori Acara
            </h2>
            <Link
              href="/admin/categories"
              className="text-xs font-semibold text-amber-800 hover:underline"
            >
              Kelola &rarr;
            </Link>
          </div>
          <div className="mt-4 space-y-2.5">
            {popularCategories.map((cat) => (
              <div
                key={cat.id}
                className="flex items-center justify-between rounded-xl bg-stone-50 px-3.5 py-2.5 text-xs"
              >
                <span className="font-semibold text-stone-900">{cat.name}</span>
                <span className="text-stone-500">
                  {cat._count.templates} template &middot;{" "}
                  {cat._count.invitations} undangan
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Recent Audit Activity */}
        <section className="rounded-2xl border border-stone-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-stone-900">
              Aktivitas Terbaru
            </h2>
            <Link
              href="/admin/audit-logs"
              className="text-xs font-semibold text-amber-800 hover:underline"
            >
              Semua Log &rarr;
            </Link>
          </div>
          <div className="mt-4 space-y-2.5">
            {recentLogs.length === 0 ? (
              <p className="text-xs text-stone-500">
                Belum ada aktivitas audit yang tercatat.
              </p>
            ) : (
              recentLogs.map((log) => (
                <div
                  key={log.id}
                  className="rounded-xl bg-stone-50 px-3.5 py-2.5 text-xs"
                >
                  <p className="font-semibold text-stone-900">{log.action}</p>
                  <p className="mt-0.5 text-[11px] text-stone-500">
                    {log.entityType} &middot;{" "}
                    {log.actor?.email ?? "System"} &middot;{" "}
                    {log.createdAt.toLocaleDateString("id-ID")}
                  </p>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </AdminShell>
  );
}
