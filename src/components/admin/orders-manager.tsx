"use client";

import { useState } from "react";
import { Check, ExternalLink, Loader2, X } from "lucide-react";
import { formatRupiah } from "@/lib/utils";

export interface AdminOrderRow {
  id: string;
  orderNumber: string;
  customerEmail: string;
  itemName: string;
  totalAmount: number;
  status: string;
  paymentMethod: string | null;
  proofImageUrl: string | null;
  senderName: string | null;
  note: string | null;
  createdAt: string;
}

export function AdminOrdersManager({
  initialOrders,
}: {
  initialOrders: AdminOrderRow[];
}) {
  const [orders, setOrders] = useState<AdminOrderRow[]>(initialOrders);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  async function handleVerify(orderId: string, action: "approve" | "reject") {
    setProcessingId(orderId);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/orders/${orderId}/verify`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      const payload = (await res.json()) as {
        error?: string;
        message?: string;
        status?: string;
      };
      if (!res.ok) {
        setFeedback(payload.error ?? "Gagal memproses verifikasi.");
      } else {
        setOrders((prev) =>
          prev.map((o) =>
            o.id === orderId ? { ...o, status: payload.status ?? o.status } : o
          )
        );
        setFeedback(payload.message ?? "Status pesanan diperbarui.");
      }
    } catch {
      setFeedback("Koneksi gagal.");
    } finally {
      setProcessingId(null);
    }
  }

  return (
    <div className="space-y-4">
      {feedback && (
        <div className="rounded-xl border border-stone-200 bg-white px-4 py-3 text-xs font-medium text-stone-800">
          {feedback}
        </div>
      )}

      {/* Mobile Card List */}
      <div className="space-y-3 md:hidden">
        {orders.length === 0 ? (
          <div className="rounded-2xl border border-stone-200 bg-white px-4 py-8 text-center text-xs text-stone-500">
            Belum ada transaksi pesanan.
          </div>
        ) : (
          orders.map((order) => {
            const canVerify =
              order.status === "PENDING_PAYMENT" ||
              order.status === "PROCESSING";
            return (
              <div
                key={order.id}
                className="space-y-2.5 rounded-2xl border border-stone-200 bg-white p-4 text-xs shadow-xs"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-mono font-bold text-stone-900">
                      #{order.orderNumber}
                    </p>
                    <p className="text-[11px] text-stone-500">
                      {new Date(order.createdAt).toLocaleDateString("id-ID")}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                      order.status === "PAID" || order.status === "COMPLETED"
                        ? "bg-emerald-100 text-emerald-800"
                        : order.status === "PROCESSING"
                          ? "bg-amber-100 text-amber-900"
                          : order.status === "CANCELLED"
                            ? "bg-red-100 text-red-700"
                            : "bg-stone-100 text-stone-700"
                    }`}
                  >
                    {order.status}
                  </span>
                </div>

                <div className="space-y-0.5">
                  <p className="break-all font-semibold text-stone-900">
                    {order.customerEmail}
                  </p>
                  <p className="text-stone-600">{order.itemName}</p>
                </div>

                <div className="flex items-center justify-between gap-2 rounded-xl bg-stone-50 px-3 py-2">
                  <span className="rounded bg-white px-2 py-0.5 font-mono text-[11px] font-semibold text-stone-800 shadow-xs">
                    {order.paymentMethod ?? "MANUAL"}
                  </span>
                  <span className="font-bold text-stone-900">
                    {formatRupiah(order.totalAmount)}
                  </span>
                </div>

                <div className="text-[11px]">
                  {order.proofImageUrl ? (
                    <div className="space-y-0.5">
                      <a
                        href={order.proofImageUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 font-semibold text-amber-800 hover:underline"
                      >
                        Lihat Bukti Transfer
                        <ExternalLink className="h-3 w-3" />
                      </a>
                      {order.senderName && (
                        <p className="text-stone-600">
                          Pengirim: {order.senderName}
                        </p>
                      )}
                      {order.note && (
                        <p className="text-stone-500">&ldquo;{order.note}&rdquo;</p>
                      )}
                    </div>
                  ) : (
                    <span className="text-stone-400">Bukti belum diunggah</span>
                  )}
                </div>

                {canVerify && (
                  <div className="flex items-center gap-2 border-t border-stone-100 pt-3">
                    <button
                      type="button"
                      disabled={processingId === order.id}
                      onClick={() => handleVerify(order.id, "approve")}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-emerald-700 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-800 disabled:opacity-50"
                    >
                      {processingId === order.id ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Check className="h-3.5 w-3.5" />
                      )}
                      Setujui
                    </button>
                    <button
                      type="button"
                      disabled={processingId === order.id}
                      onClick={() => handleVerify(order.id, "reject")}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-100 disabled:opacity-50"
                    >
                      <X className="h-3.5 w-3.5" />
                      Tolak
                    </button>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Desktop Table */}
      <div className="hidden overflow-hidden rounded-2xl border border-stone-200 bg-white md:block">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-stone-200 bg-stone-50 text-stone-500">
              <tr>
                <th className="px-4 py-3 font-semibold">No. Pesanan</th>
                <th className="px-4 py-3 font-semibold">Pelanggan &amp; Item</th>
                <th className="px-4 py-3 font-semibold">Metode &amp; Total</th>
                <th className="px-4 py-3 font-semibold">Bukti Transfer</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 text-right font-semibold">Verifikasi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-200">
              {orders.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-stone-500">
                    Belum ada transaksi pesanan.
                  </td>
                </tr>
              ) : (
                orders.map((order) => {
                  const canVerify =
                    order.status === "PENDING_PAYMENT" ||
                    order.status === "PROCESSING";
                  return (
                    <tr key={order.id} className="align-top">
                      <td className="px-4 py-3 font-mono font-semibold text-stone-900">
                        #{order.orderNumber}
                        <p className="mt-1 font-sans text-[11px] font-normal text-stone-500">
                          {new Date(order.createdAt).toLocaleDateString("id-ID")}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-stone-900">
                          {order.customerEmail}
                        </p>
                        <p className="mt-0.5 text-stone-600">{order.itemName}</p>
                      </td>
                      <td className="px-4 py-3">
                        <span className="rounded bg-stone-100 px-2 py-0.5 font-mono font-semibold text-stone-800">
                          {order.paymentMethod ?? "MANUAL"}
                        </span>
                        <p className="mt-1 font-bold text-stone-900">
                          {formatRupiah(order.totalAmount)}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        {order.proofImageUrl ? (
                          <div className="space-y-1">
                            <a
                              href={order.proofImageUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 font-semibold text-amber-800 hover:underline"
                            >
                              Lihat Bukti
                              <ExternalLink className="h-3 w-3" />
                            </a>
                            {order.senderName && (
                              <p className="text-[11px] text-stone-600">
                                Pengirim: {order.senderName}
                              </p>
                            )}
                            {order.note && (
                              <p className="text-[11px] text-stone-500">
                                &ldquo;{order.note}&rdquo;
                              </p>
                            )}
                          </div>
                        ) : (
                          <span className="text-stone-400">Belum diunggah</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                            order.status === "PAID" || order.status === "COMPLETED"
                              ? "bg-emerald-100 text-emerald-800"
                              : order.status === "PROCESSING"
                                ? "bg-amber-100 text-amber-900"
                                : order.status === "CANCELLED"
                                  ? "bg-red-100 text-red-700"
                                  : "bg-stone-100 text-stone-700"
                          }`}
                        >
                          {order.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        {canVerify ? (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              disabled={processingId === order.id}
                              onClick={() => handleVerify(order.id, "approve")}
                              className="inline-flex items-center gap-1 rounded-lg bg-emerald-700 px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-emerald-800 disabled:opacity-50"
                            >
                              {processingId === order.id ? (
                                <Loader2 className="h-3 w-3 animate-spin" />
                              ) : (
                                <Check className="h-3 w-3" />
                              )}
                              Setujui
                            </button>
                            <button
                              type="button"
                              disabled={processingId === order.id}
                              onClick={() => handleVerify(order.id, "reject")}
                              className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1.5 text-[11px] font-semibold text-red-700 hover:bg-red-100 disabled:opacity-50"
                            >
                              <X className="h-3 w-3" />
                              Tolak
                            </button>
                          </div>
                        ) : (
                          <span className="text-[11px] text-stone-400">Selesai</span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
