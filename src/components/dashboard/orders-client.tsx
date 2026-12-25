"use client";

import { useRef, useState } from "react";
import { CheckCircle2, ImagePlus, Loader2, UploadCloud } from "lucide-react";
import { formatRupiah } from "@/lib/utils";
import type { ManualPaymentSettings } from "@/modules/commerce/payment-settings";
import { uploadImageToNeon } from "@/modules/templates/upload-client";

export interface CustomerOrderItem {
  id: string;
  orderNumber: string;
  itemName: string;
  totalAmount: number;
  status: string;
  paymentMethod: string | null;
  proofImageUrl: string | null;
  note?: string | null;
  createdAt: string;
}

export function CustomerOrdersClient({
  initialOrders,
  paymentSettings,
}: {
  initialOrders: CustomerOrderItem[];
  paymentSettings: ManualPaymentSettings;
}) {
  const [orders, setOrders] = useState<CustomerOrderItem[]>(initialOrders);
  const [activeOrderId, setActiveOrderId] = useState<string | null>(null);
  const [proofUrl, setProofUrl] = useState("");
  const [senderName, setSenderName] = useState("");
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const res = await uploadImageToNeon(file, "payment_proof");
      if (res.asset) setProofUrl(res.asset.url);
      else setError(res.error ?? "Gagal mengunggah bukti.");
    } finally {
      setUploading(false);
    }
  }

  function resetProofDraft() {
    setProofUrl("");
    setSenderName("");
    setError(null);
  }

  function openProofForm(orderId: string) {
    resetProofDraft();
    setActiveOrderId(orderId);
  }

  function closeProofForm() {
    resetProofDraft();
    setActiveOrderId(null);
  }

  async function handleSubmitProof(orderId: string) {
    if (!proofUrl || !senderName.trim()) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch(`/api/orders/${orderId}/proof`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          proofImageUrl: proofUrl,
          senderName: senderName.trim(),
        }),
      });
      const data = (await res.json()) as { error?: string; status?: string };
      if (!res.ok) {
        setError(data.error ?? "Gagal mengirim bukti.");
      } else {
        setOrders((prev) =>
          prev.map((o) =>
            o.id === orderId
              ? { ...o, status: "PROCESSING", proofImageUrl: proofUrl }
              : o
          )
        );
        closeProofForm();
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-4">
      <input
        ref={fileRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={handleFileChange}
      />

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
          {error}
        </div>
      )}

      {orders.map((order) => (
        <div
          key={order.id}
          className="rounded-2xl border border-stone-200 bg-white p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-mono text-xs font-semibold text-stone-500">
                #{order.orderNumber} &middot; {order.paymentMethod ?? "MANUAL"}
              </p>
              <p className="mt-0.5 text-sm font-bold text-stone-900">
                {order.itemName}
              </p>
              <p className="mt-1 text-xs text-stone-500">
                {new Date(order.createdAt).toLocaleDateString("id-ID", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </p>
            </div>

            <div className="text-right">
              <span className="rounded-full border border-stone-200 bg-stone-100 px-2.5 py-0.5 text-[11px] font-semibold text-stone-700">
                {order.status}
              </span>
              <p className="mt-1 font-display text-xl font-bold text-stone-900">
                {formatRupiah(order.totalAmount)}
              </p>
            </div>
          </div>

          {order.status === "PENDING_PAYMENT" && (
            <div className="mt-4 border-t border-stone-200 pt-4">
              {activeOrderId === order.id ? (
                <div className="space-y-3 rounded-xl bg-stone-50 p-4 text-xs">
                  {order.paymentMethod === "DANA" && paymentSettings.danaNumber && (
                    <p>
                      Transfer DANA ke:{" "}
                      <strong className="font-mono">
                        {paymentSettings.danaNumber}
                      </strong>{" "}
                      ({paymentSettings.danaAccountName})
                    </p>
                  )}
                  {order.paymentMethod === "QRIS" && paymentSettings.qrisImageUrl && (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={paymentSettings.qrisImageUrl}
                      alt="QRIS"
                      className="max-h-48 rounded-lg border border-stone-200 bg-white p-1"
                    />
                  )}

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={uploading}
                      onClick={() => fileRef.current?.click()}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3 py-1.5 font-semibold"
                    >
                      {uploading ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <ImagePlus className="h-3.5 w-3.5 text-amber-700" />
                      )}
                      {proofUrl ? "Ganti Bukti" : "Upload Bukti Transfer"}
                    </button>
                    {proofUrl && (
                      <span className="inline-flex items-center gap-1 text-emerald-700">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Foto siap dikirim
                      </span>
                    )}
                  </div>

                  <input
                    type="text"
                    value={senderName}
                    onChange={(e) => setSenderName(e.target.value)}
                    placeholder="Nama pengirim transfer"
                    className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2"
                  />

                  <div className="flex gap-2">
                    <button
                      type="button"
                      disabled={!proofUrl || !senderName.trim() || submitting}
                      onClick={() => handleSubmitProof(order.id)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-stone-900 px-4 py-2 font-semibold text-amber-100 disabled:opacity-50"
                    >
                      <UploadCloud className="h-3.5 w-3.5" />
                      {submitting ? "Mengirim..." : "Kirim Bukti"}
                    </button>
                  <button
                    type="button"
                    onClick={closeProofForm}
                    className="rounded-lg border border-stone-300 bg-white px-3 py-2 font-medium"
                  >
                    Batal
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => openProofForm(order.id)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-stone-900 px-4 py-2 text-xs font-semibold text-amber-100 hover:bg-stone-800"
              >
                <UploadCloud className="h-3.5 w-3.5" />
                Unggah Bukti Pembayaran
              </button>
            )}
          </div>
        )}

        {order.status === "CANCELLED" && order.note && (
          <div className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-800">
            <strong>Alasan Pembatalan:</strong> {order.note}
          </div>
        )}

        {order.proofImageUrl && order.status !== "PENDING_PAYMENT" && (
          <div className="mt-3 flex items-center gap-3 border-t border-stone-100 pt-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={order.proofImageUrl}
              alt="Bukti pembayaran"
              className="h-12 w-12 rounded-lg border border-stone-200 object-cover"
            />
            <a
              href={order.proofImageUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-semibold text-amber-800 hover:underline"
            >
              Lihat Bukti Pembayaran &rarr;
            </a>
          </div>
        )}
        </div>
      ))}
    </div>
  );
}
