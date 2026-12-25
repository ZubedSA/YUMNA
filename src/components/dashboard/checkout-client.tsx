"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Check,
  CheckCircle2,
  Copy,
  ImagePlus,
  Loader2,
  QrCode,
  Smartphone,
  UploadCloud,
} from "lucide-react";
import { cn, formatRupiah } from "@/lib/utils";
import type { ManualPaymentSettings } from "@/modules/commerce/payment-settings";
import { uploadImageToNeon } from "@/modules/templates/upload-client";
import type { CatalogPackage } from "@/modules/catalog/types";

interface CheckoutInvitationOption {
  id: string;
  title: string;
  slug: string;
  status: string;
}

interface CheckoutClientProps {
  invitations: CheckoutInvitationOption[];
  packages: CatalogPackage[];
  paymentSettings: ManualPaymentSettings;
  initialInvitationId?: string;
  initialPackageSlug?: string;
}

export function CheckoutClient({
  invitations,
  packages,
  paymentSettings,
  initialInvitationId,
  initialPackageSlug,
}: CheckoutClientProps) {
  const router = useRouter();
  const proofInputRef = useRef<HTMLInputElement | null>(null);

  const [invitationId, setInvitationId] = useState(
    initialInvitationId || invitations[0]?.id || ""
  );
  const [packageSlug, setPackageSlug] = useState(
    initialPackageSlug ||
      packages.find((p) => p.isPopular)?.slug ||
      packages[0]?.slug ||
      ""
  );
  const [paymentMethod, setPaymentMethod] = useState<"DANA" | "QRIS">(
    paymentSettings.danaEnabled ? "DANA" : "QRIS"
  );
  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<{
    code: string;
    discountAmount: number;
    totalAmount: number;
  } | null>(null);
  const [checkingCoupon, setCheckingCoupon] = useState(false);
  const [couponMessage, setCouponMessage] = useState<string | null>(null);
  const [creatingOrder, setCreatingOrder] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Step 2: Created order & proof upload
  const [createdOrder, setCreatedOrder] = useState<{
    id: string;
    orderNumber: string;
    totalAmount: number;
    paymentMethod: "DANA" | "QRIS";
  } | null>(null);
  const [copiedDana, setCopiedDana] = useState(false);
  const [proofUrl, setProofUrl] = useState("");
  const [senderName, setSenderName] = useState("");
  const [note, setNote] = useState("");
  const [uploadingProof, setUploadingProof] = useState(false);
  const [submittingProof, setSubmittingProof] = useState(false);
  const [proofSuccess, setProofSuccess] = useState(false);

  const selectedPackage = packages.find((p) => p.slug === packageSlug);

  async function handleApplyCoupon() {
    const trimmed = couponCode.trim().toUpperCase();
    if (!trimmed || !selectedPackage) return;
    setCheckingCoupon(true);
    setCouponMessage(null);
    setAppliedCoupon(null);
    try {
      const res = await fetch("/api/orders/preview-coupon", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          packageSlug: selectedPackage.slug,
          couponCode: trimmed,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        code?: string;
        discountAmount?: number;
        totalAmount?: number;
        error?: string;
      };
      if (!res.ok || !data.code) {
        setCouponMessage(data.error ?? "Kode kupon tidak valid.");
      } else {
        setAppliedCoupon({
          code: data.code,
          discountAmount: data.discountAmount ?? 0,
          totalAmount: data.totalAmount ?? selectedPackage.price,
        });
        setCouponMessage(`Kupon ${data.code} diterapkan!`);
      }
    } catch {
      setCouponMessage("Gagal memeriksa kode kupon.");
    } finally {
      setCheckingCoupon(false);
    }
  }

  async function handleCreateOrder(e: React.FormEvent) {
    e.preventDefault();
    if (!invitationId || !packageSlug) return;
    setError(null);
    setCreatingOrder(true);

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          invitationId,
          packageSlug,
          paymentMethod,
          couponCode: couponCode.trim() || undefined,
        }),
      });
      const payload = (await res.json()) as {
        error?: string;
        order?: {
          id: string;
          orderNumber: string;
          totalAmount: number;
          paymentMethod: "DANA" | "QRIS";
        };
      };
      if (!res.ok || !payload.order) {
        setError(payload.error ?? "Gagal membuat pesanan.");
      } else {
        setCreatedOrder(payload.order);
      }
    } catch {
      setError("Koneksi gagal saat membuat pesanan.");
    } finally {
      setCreatingOrder(false);
    }
  }

  async function handleUploadProofFile(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setError(null);
    setUploadingProof(true);
    try {
      const result = await uploadImageToNeon(file, "payment_proof");
      if (result.asset) {
        setProofUrl(result.asset.url);
      } else {
        setError(result.error ?? "Gagal mengunggah bukti transfer.");
      }
    } catch {
      setError("Gagal mengunggah bukti transfer.");
    } finally {
      setUploadingProof(false);
    }
  }

  async function handleSubmitProof(e: React.FormEvent) {
    e.preventDefault();
    if (!createdOrder || !proofUrl) return;
    setError(null);
    setSubmittingProof(true);

    try {
      const res = await fetch(`/api/orders/${createdOrder.id}/proof`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          proofImageUrl: proofUrl,
          senderName: senderName.trim(),
          note: note.trim(),
        }),
      });
      const payload = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(payload.error ?? "Gagal mengirim bukti transfer.");
      } else {
        setProofSuccess(true);
        setTimeout(() => {
          router.push("/dashboard/orders");
          router.refresh();
        }, 1600);
      }
    } catch {
      setError("Koneksi gagal.");
    } finally {
      setSubmittingProof(false);
    }
  }

  if (invitations.length === 0) {
    return (
      <div className="rounded-3xl border border-dashed border-stone-300 bg-white p-12 text-center">
        <p className="text-sm text-stone-600">
          Buat draft undangan terlebih dahulu di Invitation Studio sebelum
          melakukan checkout paket.
        </p>
        <Link
          href="/studio?template=sakinah-ivory"
          className="mt-4 inline-flex rounded-xl bg-stone-900 px-5 py-2.5 text-xs font-semibold text-amber-100"
        >
          Buka Invitation Studio
        </Link>
      </div>
    );
  }

  if (!paymentSettings.danaEnabled && !paymentSettings.qrisEnabled) {
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900">
        Metode pembayaran DANA dan QRIS belum diaktifkan oleh administrator.
      </div>
    );
  }

  if (createdOrder) {
    return (
      <div className="mx-auto max-w-2xl space-y-6">
        <div className="rounded-3xl border border-stone-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-200 pb-4">
            <div>
              <p className="font-mono text-xs text-stone-500">
                #{createdOrder.orderNumber}
              </p>
              <h2 className="mt-0.5 font-display text-2xl font-bold text-stone-900">
                Selesaikan Pembayaran ({createdOrder.paymentMethod})
              </h2>
            </div>
            <div className="text-right">
              <p className="text-xs text-stone-500">Total Transfer</p>
              <p className="font-display text-2xl font-bold text-amber-800">
                {formatRupiah(createdOrder.totalAmount)}
              </p>
            </div>
          </div>

          {createdOrder.paymentMethod === "DANA" && (
            <div className="mt-5 rounded-2xl border border-sky-200 bg-sky-50/70 p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-sky-900">
                Transfer ke Nomor DANA
              </p>
              <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-mono text-2xl font-bold text-stone-900">
                    {paymentSettings.danaNumber || "Belum diatur oleh Admin"}
                  </p>
                  <p className="text-xs text-stone-600">
                    a.n. {paymentSettings.danaAccountName || "YUMNA"}
                  </p>
                </div>
                {paymentSettings.danaNumber && (
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard
                        ?.writeText(paymentSettings.danaNumber)
                        .catch(() => {});
                      setCopiedDana(true);
                      setTimeout(() => setCopiedDana(false), 1800);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-sky-300 bg-white px-3 py-2 text-xs font-semibold text-sky-900"
                  >
                    {copiedDana ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                        Tersalin
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        Salin Nomor
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
          )}

          {createdOrder.paymentMethod === "QRIS" && (
            <div className="mt-5 rounded-2xl border border-amber-200 bg-amber-50/60 p-5 text-center">
              <p className="text-xs font-semibold uppercase tracking-wider text-amber-900">
                {paymentSettings.qrisLabel || "Scan QRIS"}
              </p>
              {paymentSettings.qrisImageUrl ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={paymentSettings.qrisImageUrl}
                  alt="Kode QRIS Pembayaran"
                  className="mx-auto mt-3 max-h-72 w-auto rounded-xl border border-stone-200 bg-white p-2 shadow-sm"
                />
              ) : (
                <p className="mt-3 text-xs text-stone-600">
                  Gambar QRIS belum diunggah oleh admin.
                </p>
              )}
            </div>
          )}

          {paymentSettings.instructions && (
            <p className="mt-4 text-xs leading-relaxed text-stone-600">
              {paymentSettings.instructions}
            </p>
          )}

          {proofSuccess ? (
            <div className="mt-6 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-emerald-800">
              <CheckCircle2 className="h-5 w-5 shrink-0" />
              Bukti transfer terkirim! Mengalihkan ke halaman Riwayat Pesanan...
            </div>
          ) : (
            <form onSubmit={handleSubmitProof} className="mt-6 space-y-4 border-t border-stone-200 pt-6">
              <h3 className="text-sm font-bold text-stone-900">
                Unggah Bukti Transfer
              </h3>

              {error && (
                <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                  {error}
                </p>
              )}

              <div>
                <input
                  ref={proofInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={handleUploadProofFile}
                />
                <button
                  type="button"
                  disabled={uploadingProof}
                  onClick={() => proofInputRef.current?.click()}
                  className="inline-flex items-center gap-2 rounded-xl border border-stone-300 bg-stone-50 px-4 py-2.5 text-xs font-semibold text-stone-800 hover:bg-stone-100"
                >
                  {uploadingProof ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <ImagePlus className="h-4 w-4 text-amber-700" />
                  )}
                  {uploadingProof ? "Mengunggah..." : "Upload Screenshot Bukti Transfer"}
                </button>

                {proofUrl && (
                  <div className="mt-3 overflow-hidden rounded-xl border border-stone-200">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={proofUrl}
                      alt="Bukti transfer"
                      className="max-h-48 w-full object-contain bg-stone-50"
                    />
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700">
                  Nama Pengirim (sesuai akun DANA / e-wallet / bank)
                </label>
                <input
                  type="text"
                  required
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  placeholder="Contoh: Ahmad Fauzi"
                  className="mt-1 w-full rounded-lg border border-stone-300 px-3.5 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700">
                  Catatan Tambahan (Opsional)
                </label>
                <input
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Misal: Transfer pukul 14.10 WIB"
                  className="mt-1 w-full rounded-lg border border-stone-300 px-3.5 py-2 text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={!proofUrl || submittingProof}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-stone-900 px-5 py-3 text-xs font-bold text-amber-100 hover:bg-stone-800 disabled:opacity-50"
              >
                {submittingProof ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <UploadCloud className="h-4 w-4" />
                )}
                {submittingProof ? "Mengirim..." : "Kirim Bukti Pembayaran"}
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleCreateOrder} className="grid gap-8 lg:grid-cols-12">
      <div className="space-y-6 lg:col-span-8">
        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
            {error}
          </div>
        )}

        {/* Select Invitation */}
        <section className="rounded-2xl border border-stone-200 bg-white p-6">
          <h2 className="text-sm font-bold text-stone-900">
            1. Pilih Undangan yang Akan Diaktifkan
          </h2>
          <select
            value={invitationId}
            onChange={(e) => setInvitationId(e.target.value)}
            className="mt-3 w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900"
          >
            {invitations.map((inv) => (
              <option key={inv.id} value={inv.id}>
                {inv.title} (/{inv.slug}) — {inv.status}
              </option>
            ))}
          </select>
        </section>

        {/* Select Package */}
        <section className="rounded-2xl border border-stone-200 bg-white p-6">
          <h2 className="text-sm font-bold text-stone-900">2. Pilih Paket</h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            {packages.map((pkg) => {
              const active = pkg.slug === packageSlug;
              return (
                <button
                  key={pkg.id}
                  type="button"
                  onClick={() => {
                    setPackageSlug(pkg.slug);
                    setAppliedCoupon(null);
                    setCouponMessage(null);
                  }}
                  className={cn(
                    "rounded-2xl border p-4 text-left transition",
                    active
                      ? "border-stone-900 bg-stone-900 text-white"
                      : "border-stone-200 bg-stone-50 text-stone-900 hover:border-stone-300"
                  )}
                >
                  <p className="text-sm font-bold">{pkg.name}</p>
                  <p className="mt-1 font-display text-2xl font-bold">
                    {formatRupiah(pkg.price)}
                  </p>
                  <p
                    className={cn(
                      "mt-1 text-[11px]",
                      active ? "text-stone-300" : "text-stone-500"
                    )}
                  >
                    Aktif {pkg.activeDays} hari &middot; {pkg.maxPhotos} foto
                  </p>
                </button>
              );
            })}
          </div>
        </section>

        {/* Select Payment Method */}
        <section className="rounded-2xl border border-stone-200 bg-white p-6">
          <h2 className="text-sm font-bold text-stone-900">
            3. Pilih Metode Pembayaran Manual
          </h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {paymentSettings.danaEnabled && (
              <button
                type="button"
                onClick={() => setPaymentMethod("DANA")}
                className={cn(
                  "flex items-center gap-3 rounded-2xl border p-4 text-left transition",
                  paymentMethod === "DANA"
                    ? "border-stone-900 bg-stone-900 text-white"
                    : "border-stone-200 bg-white hover:bg-stone-50"
                )}
              >
                <Smartphone className="h-5 w-5 shrink-0 text-sky-500" />
                <div>
                  <p className="text-sm font-bold">DANA</p>
                  <p
                    className={cn(
                      "text-xs",
                      paymentMethod === "DANA"
                        ? "text-stone-300"
                        : "text-stone-500"
                    )}
                  >
                    Transfer langsung ke akun DANA
                  </p>
                </div>
              </button>
            )}

            {paymentSettings.qrisEnabled && (
              <button
                type="button"
                onClick={() => setPaymentMethod("QRIS")}
                className={cn(
                  "flex items-center gap-3 rounded-2xl border p-4 text-left transition",
                  paymentMethod === "QRIS"
                    ? "border-stone-900 bg-stone-900 text-white"
                    : "border-stone-200 bg-white hover:bg-stone-50"
                )}
              >
                <QrCode className="h-5 w-5 shrink-0 text-amber-500" />
                <div>
                  <p className="text-sm font-bold">QRIS</p>
                  <p
                    className={cn(
                      "text-xs",
                      paymentMethod === "QRIS"
                        ? "text-stone-300"
                        : "text-stone-500"
                    )}
                  >
                    Scan QRIS dari semua e-wallet &amp; bank
                  </p>
                </div>
              </button>
            )}
          </div>
        </section>
      </div>

      {/* Order Summary */}
      <aside className="lg:col-span-4">
        <div className="sticky top-24 space-y-4 rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
          <h2 className="font-display text-xl font-bold text-stone-900">
            Ringkasan Pesanan
          </h2>

          <div className="space-y-2 border-y border-stone-200 py-4 text-xs">
            <div className="flex justify-between">
              <span className="text-stone-500">Paket Dipilih</span>
              <span className="font-semibold text-stone-900">
                {selectedPackage?.name ?? "-"}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-stone-500">Metode Pembayaran</span>
              <span className="font-mono font-semibold text-stone-900">
                {paymentMethod}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-stone-500">Harga Paket</span>
              <span className="font-medium text-stone-900">
                {selectedPackage ? formatRupiah(selectedPackage.price) : "-"}
              </span>
            </div>
            {appliedCoupon && (
              <div className="flex justify-between text-emerald-700">
                <span>Diskon ({appliedCoupon.code})</span>
                <span className="font-semibold">
                  -{formatRupiah(appliedCoupon.discountAmount)}
                </span>
              </div>
            )}
            <div className="flex justify-between pt-1 text-sm font-bold text-stone-900">
              <span>Total Bayar</span>
              <span>
                {appliedCoupon
                  ? formatRupiah(appliedCoupon.totalAmount)
                  : selectedPackage
                    ? formatRupiah(selectedPackage.price)
                    : "-"}
              </span>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-stone-600">
              Kode Kupon Promo (Opsional)
            </label>
            <div className="mt-1.5 flex gap-2">
              <input
                type="text"
                value={couponCode}
                onChange={(e) => {
                  setCouponCode(e.target.value.toUpperCase());
                  if (appliedCoupon) setAppliedCoupon(null);
                }}
                placeholder="Masukkan kode kupon"
                className="min-w-0 flex-1 rounded-lg border border-stone-300 px-3 py-2 font-mono text-xs"
              />
              <button
                type="button"
                disabled={checkingCoupon || !couponCode.trim()}
                onClick={handleApplyCoupon}
                className="shrink-0 rounded-lg border border-stone-300 bg-stone-50 px-3 py-2 text-xs font-semibold text-stone-800 hover:bg-stone-100 disabled:opacity-50"
              >
                {checkingCoupon ? "..." : "Terapkan"}
              </button>
            </div>
            {couponMessage && (
              <p
                className={cn(
                  "mt-1.5 text-[11px] font-medium",
                  appliedCoupon ? "text-emerald-700" : "text-rose-600"
                )}
              >
                {couponMessage}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={creatingOrder || !selectedPackage}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-stone-900 px-5 py-3 text-xs font-bold text-amber-100 hover:bg-stone-800 disabled:opacity-50"
          >
            {creatingOrder && <Loader2 className="h-4 w-4 animate-spin" />}
            {creatingOrder ? "Membuat Pesanan..." : "Buat Pesanan & Bayar"}
          </button>
        </div>
      </aside>
    </form>
  );
}
