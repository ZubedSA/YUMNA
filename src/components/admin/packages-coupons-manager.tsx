"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { formatRupiah } from "@/lib/utils";

interface PackageRow {
  id: string;
  name: string;
  slug: string;
  price: number;
  activeDays: number;
  maxPhotos: number;
  maxVideos: number;
  isPopular: boolean;
  status: "DRAFT" | "ACTIVE" | "INACTIVE" | "ARCHIVED";
}

interface CouponRow {
  id: string;
  code: string;
  description: string | null;
  discountType: "PERCENTAGE" | "FIXED";
  discountValue: number;
  usedCount: number;
  usageLimit: number | null;
  isActive: boolean;
}

export function PackagesCouponsManager({
  initialPackages,
  initialCoupons,
}: {
  initialPackages: PackageRow[];
  initialCoupons: CouponRow[];
}) {
  const [packages, setPackages] = useState<PackageRow[]>(initialPackages);
  const [coupons, setCoupons] = useState<CouponRow[]>(initialCoupons);
  const [code, setCode] = useState("");
  const [discountType, setDiscountType] = useState<"PERCENTAGE" | "FIXED">(
    "PERCENTAGE"
  );
  const [discountValue, setDiscountValue] = useState(15);
  const [feedback, setFeedback] = useState<string | null>(null);

  async function handleSavePackage(pkg: PackageRow) {
    const res = await fetch("/api/admin/packages", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(pkg),
    });
    if (res.ok) {
      setFeedback(`Paket ${pkg.name} diperbarui.`);
    }
  }

  async function handleCreateCoupon(e: React.FormEvent) {
    e.preventDefault();
    if (!code.trim()) return;
    setFeedback(null);

    const res = await fetch("/api/admin/coupons", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        code: code.trim().toUpperCase(),
        discountType,
        discountValue,
        isActive: true,
      }),
    });
    const payload = (await res.json()) as { coupon?: CouponRow; error?: string };
    if (!res.ok || !payload.coupon) {
      setFeedback(payload.error ?? "Gagal membuat kupon.");
      return;
    }
    setCoupons((prev) => [payload.coupon!, ...prev]);
    setCode("");
    setFeedback(`Kupon ${payload.coupon.code} berhasil dibuat.`);
  }

  async function handleToggleCoupon(c: CouponRow) {
    const res = await fetch("/api/admin/coupons", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: c.id, isActive: !c.isActive }),
    });
    if (res.ok) {
      setCoupons((prev) =>
        prev.map((item) =>
          item.id === c.id ? { ...item, isActive: !item.isActive } : item
        )
      );
    }
  }

  return (
    <div className="space-y-8">
      {feedback && (
        <div className="rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-xs font-medium text-stone-700">
          {feedback}
        </div>
      )}

      {/* Packages */}
      <section className="space-y-3">
        <h2 className="font-display text-xl font-bold text-stone-900">
          Paket Layanan
        </h2>
        <div className="grid gap-4 md:grid-cols-3">
          {packages.map((pkg) => (
            <div
              key={pkg.id}
              className="space-y-3 rounded-2xl border border-stone-200 bg-white p-5 text-xs"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-stone-900">
                  {pkg.name}
                </h3>
                <span className="font-mono text-stone-500">/{pkg.slug}</span>
              </div>

              <div>
                <label className="block font-medium text-stone-600">
                  Harga (IDR)
                </label>
                <input
                  type="number"
                  value={pkg.price}
                  onChange={(e) =>
                    setPackages((prev) =>
                      prev.map((p) =>
                        p.id === pkg.id
                          ? { ...p, price: Number(e.target.value) }
                          : p
                      )
                    )
                  }
                  className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-1.5"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-medium text-stone-600">
                    Masa Aktif (hari)
                  </label>
                  <input
                    type="number"
                    value={pkg.activeDays}
                    onChange={(e) =>
                      setPackages((prev) =>
                        prev.map((p) =>
                          p.id === pkg.id
                            ? { ...p, activeDays: Number(e.target.value) }
                            : p
                        )
                      )
                    }
                    className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-1.5"
                  />
                </div>
                <div>
                  <label className="block font-medium text-stone-600">
                    Maks Foto
                  </label>
                  <input
                    type="number"
                    value={pkg.maxPhotos}
                    onChange={(e) =>
                      setPackages((prev) =>
                        prev.map((p) =>
                          p.id === pkg.id
                            ? { ...p, maxPhotos: Number(e.target.value) }
                            : p
                        )
                      )
                    }
                    className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-1.5"
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleSavePackage(pkg)}
                className="w-full rounded-lg bg-stone-900 py-2 font-semibold text-amber-100 hover:bg-stone-800"
              >
                Simpan Paket
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Coupons */}
      <section className="space-y-4">
        <h2 className="font-display text-xl font-bold text-stone-900">
          Kupon Promo
        </h2>

        <form
          onSubmit={handleCreateCoupon}
          className="grid gap-3 rounded-2xl border border-stone-200 bg-white p-5 sm:grid-cols-12"
        >
          <input
            type="text"
            required
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder="KODEKUPON (mis. YUMNA15)"
            className="rounded-lg border border-stone-300 px-3 py-2 font-mono text-xs sm:col-span-4"
          />
          <select
            value={discountType}
            onChange={(e) =>
              setDiscountType(e.target.value as "PERCENTAGE" | "FIXED")
            }
            className="rounded-lg border border-stone-300 px-3 py-2 text-xs sm:col-span-3"
          >
            <option value="PERCENTAGE">Persentase (%)</option>
            <option value="FIXED">Nominal (Rp)</option>
          </select>
          <input
            type="number"
            min={1}
            value={discountValue}
            onChange={(e) => setDiscountValue(Number(e.target.value))}
            className="rounded-lg border border-stone-300 px-3 py-2 text-xs sm:col-span-3"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-stone-900 px-4 py-2 text-xs font-semibold text-amber-100 hover:bg-stone-800 sm:col-span-2"
          >
            <Plus className="h-3.5 w-3.5" />
            Buat Kupon
          </button>
        </form>

        {/* Mobile Coupon Cards */}
        <div className="space-y-2.5 md:hidden">
          {coupons.length === 0 ? (
            <div className="rounded-2xl border border-stone-200 bg-white px-4 py-6 text-center text-xs text-stone-500">
              Belum ada kupon promo.
            </div>
          ) : (
            coupons.map((c) => (
              <div
                key={c.id}
                className="space-y-2 rounded-2xl border border-stone-200 bg-white p-4 text-xs shadow-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-sm font-bold text-stone-900">
                    {c.code}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                      c.isActive
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-stone-200 text-stone-700"
                    }`}
                  >
                    {c.isActive ? "Aktif" : "Nonaktif"}
                  </span>
                </div>
                <div className="flex items-center justify-between text-stone-600">
                  <span className="font-semibold text-amber-800">
                    {c.discountType === "PERCENTAGE"
                      ? `Diskon ${c.discountValue}%`
                      : `Potongan ${formatRupiah(c.discountValue)}`}
                  </span>
                  <span>
                    Terpakai: {c.usedCount}
                    {c.usageLimit ? ` / ${c.usageLimit}` : ""}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => handleToggleCoupon(c)}
                  className="w-full rounded-lg border border-stone-300 px-3 py-2 text-xs font-semibold text-stone-800 hover:bg-stone-50"
                >
                  {c.isActive ? "Nonaktifkan Kupon" : "Aktifkan Kupon"}
                </button>
              </div>
            ))
          )}
        </div>

        {/* Desktop Coupon Table */}
        <div className="hidden overflow-hidden rounded-2xl border border-stone-200 bg-white md:block">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-stone-200 bg-stone-50 text-stone-500">
                <tr>
                  <th className="px-4 py-3 font-semibold">Kode</th>
                  <th className="px-4 py-3 font-semibold">Diskon</th>
                  <th className="px-4 py-3 font-semibold">Terpakai</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 text-right font-semibold">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-200">
                {coupons.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-6 text-center text-stone-500">
                      Belum ada kupon promo.
                    </td>
                  </tr>
                ) : (
                  coupons.map((c) => (
                    <tr key={c.id}>
                      <td className="px-4 py-3 font-mono font-bold text-stone-900">
                        {c.code}
                      </td>
                      <td className="px-4 py-3">
                        {c.discountType === "PERCENTAGE"
                          ? `${c.discountValue}%`
                          : formatRupiah(c.discountValue)}
                      </td>
                      <td className="px-4 py-3">
                        {c.usedCount}
                        {c.usageLimit ? ` / ${c.usageLimit}` : ""}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                            c.isActive
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-stone-200 text-stone-700"
                          }`}
                        >
                          {c.isActive ? "Aktif" : "Nonaktif"}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => handleToggleCoupon(c)}
                          className="rounded-lg border border-stone-300 px-3 py-1 text-[11px] font-medium hover:bg-stone-50"
                        >
                          {c.isActive ? "Nonaktifkan" : "Aktifkan"}
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
}
