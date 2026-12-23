import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth-helpers";
import { db } from "@/lib/db";
import { AdminShell } from "@/components/admin/admin-shell";
import { PackagesCouponsManager } from "@/components/admin/packages-coupons-manager";

export const metadata: Metadata = {
  title: "Admin — Paket & Kupon",
};

export default async function AdminPackagesPage() {
  const session = await requireAdmin();

  const [packages, coupons] = await Promise.all([
    db.package.findMany({
      where: { deletedAt: null },
      orderBy: [{ sortOrder: "asc" }],
    }),
    db.coupon.findMany({
      orderBy: [{ createdAt: "desc" }],
    }),
  ]);

  return (
    <AdminShell adminEmail={session.user.email}>
      <div className="mb-6">
        <h1 className="font-display text-3xl font-bold text-stone-900">
          Manajemen Paket &amp; Kupon
        </h1>
        <p className="mt-1 text-sm text-stone-600">
          Perubahan harga hanya berlaku untuk pembelian baru dan tidak mengubah
          transaksi historis.
        </p>
      </div>

      <PackagesCouponsManager
        initialPackages={packages.map((p) => ({
          id: p.id,
          name: p.name,
          slug: p.slug,
          price: p.price,
          activeDays: p.activeDays,
          maxPhotos: p.maxPhotos,
          maxVideos: p.maxVideos,
          isPopular: p.isPopular,
          status: p.status,
        }))}
        initialCoupons={coupons.map((c) => ({
          id: c.id,
          code: c.code,
          description: c.description,
          discountType: c.discountType,
          discountValue: c.discountValue,
          usedCount: c.usedCount,
          usageLimit: c.usageLimit,
          isActive: c.isActive,
        }))}
      />
    </AdminShell>
  );
}
