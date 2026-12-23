import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth-helpers";
import { db } from "@/lib/db";
import { AdminShell } from "@/components/admin/admin-shell";
import { AdminOrdersManager } from "@/components/admin/orders-manager";

export const metadata: Metadata = {
  title: "Admin — Pesanan & Verifikasi Pembayaran",
};

export default async function AdminOrdersPage() {
  const session = await requireAdmin();

  const orders = await db.order.findMany({
    orderBy: [{ createdAt: "desc" }],
    include: {
      user: { select: { email: true } },
      items: { select: { itemName: true } },
      payments: {
        orderBy: [{ createdAt: "desc" }],
        take: 1,
        select: { paymentType: true, rawResponse: true },
      },
    },
  });

  const rows = orders.map((order) => {
    const payment = order.payments[0];
    const proof = (payment?.rawResponse ?? null) as {
      proofImageUrl?: string;
      senderName?: string;
      note?: string;
    } | null;

    return {
      id: order.id,
      orderNumber: order.orderNumber,
      customerEmail: order.user.email,
      itemName: order.items[0]?.itemName ?? "Paket YUMNA",
      totalAmount: order.totalAmount,
      status: order.status,
      paymentMethod: payment?.paymentType ?? null,
      proofImageUrl: proof?.proofImageUrl ?? null,
      senderName: proof?.senderName ?? null,
      note: proof?.note ?? null,
      createdAt: order.createdAt.toISOString(),
    };
  });

  return (
    <AdminShell adminEmail={session.user.email}>
      <div className="mb-6">
        <h1 className="font-display text-3xl font-bold text-stone-900">
          Pesanan &amp; Verifikasi Pembayaran
        </h1>
        <p className="mt-1 text-sm text-stone-600">
          Periksa bukti transfer DANA/QRIS dari pelanggan lalu klik{" "}
          <strong>Setujui</strong> untuk mengaktifkan undangan secara otomatis.
        </p>
      </div>

      <AdminOrdersManager initialOrders={rows} />
    </AdminShell>
  );
}
