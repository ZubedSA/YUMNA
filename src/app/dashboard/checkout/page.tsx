import type { Metadata } from "next";
import { requireSession } from "@/lib/auth-helpers";
import { getActivePackages } from "@/modules/catalog/repository";
import { getManualPaymentSettings } from "@/modules/commerce/payment-settings";
import { getCustomerInvitations } from "@/modules/invitations/repository";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { CheckoutClient } from "@/components/dashboard/checkout-client";

export const metadata: Metadata = {
  title: "Checkout Paket & Pembayaran",
  description: "Pilih paket undangan YUMNA dan bayar melalui DANA atau QRIS.",
};

export default async function DashboardCheckoutPage({
  searchParams,
}: {
  searchParams: Promise<{ invitationId?: string; package?: string }>;
}) {
  const [{ invitationId, package: pkgSlug }, session] = await Promise.all([
    searchParams,
    requireSession("/login"),
  ]);

  const [{ invitations }, packages, paymentSettings] = await Promise.all([
    getCustomerInvitations(session.user.id),
    getActivePackages(),
    getManualPaymentSettings(),
  ]);

  return (
    <DashboardShell userEmail={session.user.email}>
      <div className="mb-8">
        <span className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-800">
          Checkout Manual
        </span>
        <h1 className="mt-1 font-display text-3xl font-bold text-stone-900">
          Aktivasi Paket Undangan (DANA / QRIS)
        </h1>
        <p className="mt-1 text-sm text-stone-600">
          Pilih paket layanan, transfer sesuai nominal, lalu unggah bukti
          pembayaran Anda.
        </p>
      </div>

      <CheckoutClient
        invitations={invitations.map((i) => ({
          id: i.id,
          title: i.title,
          slug: i.slug,
          status: i.status,
        }))}
        packages={packages}
        paymentSettings={paymentSettings}
        initialInvitationId={invitationId}
        initialPackageSlug={pkgSlug}
      />
    </DashboardShell>
  );
}
