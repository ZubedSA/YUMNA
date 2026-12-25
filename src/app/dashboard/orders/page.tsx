import type { Metadata } from "next";
import Link from "next/link";
import { requireSession } from "@/lib/auth-helpers";
import { getManualPaymentSettings } from "@/modules/commerce/payment-settings";
import { getCustomerOrders } from "@/modules/invitations/repository";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { CustomerOrdersClient } from "@/components/dashboard/orders-client";

export const metadata: Metadata = {
  title: "Riwayat Pesanan",
  description: "Pantau status pesanan dan unggah bukti pembayaran DANA / QRIS.",
};

export default async function DashboardOrdersPage() {
  const session = await requireSession("/login");
  const [orders, paymentSettings] = await Promise.all([
    getCustomerOrders(session.user.id),
    getManualPaymentSettings(),
  ]);

  return (
    <DashboardShell userEmail={session.user.email}>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-stone-900">
            Riwayat Pesanan
          </h1>
          <p className="mt-1 text-sm text-stone-600">
            Daftar transaksi pembelian paket dan konfirmasi pembayaran DANA /
            QRIS.
          </p>
        </div>

        <Link
          href="/dashboard/checkout"
          className="rounded-xl bg-stone-900 px-4 py-2.5 text-xs font-semibold text-amber-100 hover:bg-stone-800"
        >
          Checkout Paket Baru
        </Link>
      </div>

      {orders.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-stone-300 bg-white p-12 text-center">
          <p className="text-sm text-stone-600">
            Anda belum memiliki riwayat pesanan.
          </p>
          <Link
            href="/dashboard/checkout"
            className="mt-4 inline-flex rounded-xl bg-stone-900 px-5 py-2.5 text-xs font-semibold text-amber-100 hover:bg-stone-800"
          >
            Pilih Paket &amp; Checkout
          </Link>
        </div>
      ) : (
        <CustomerOrdersClient
          paymentSettings={paymentSettings}
          initialOrders={orders.map((o) => {
            const raw = o.payments[0]?.rawResponse as { proofImageUrl?: string } | null;
            return {
              id: o.id,
              orderNumber: o.orderNumber,
              itemName: o.items[0]?.itemName ?? "Paket Undangan YUMNA",
              totalAmount: o.totalAmount,
              status: o.status,
              paymentMethod: o.payments[0]?.paymentType ?? null,
              proofImageUrl: raw?.proofImageUrl ?? null,
              note: o.notes ?? null,
              createdAt: o.createdAt.toISOString(),
            };
          })}
        />
      )}
    </DashboardShell>
  );
}
