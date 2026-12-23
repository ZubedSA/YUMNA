import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth-helpers";
import { getManualPaymentSettings } from "@/modules/commerce/payment-settings";
import { AdminShell } from "@/components/admin/admin-shell";
import { PaymentSettingsManager } from "@/components/admin/payment-settings-manager";

export const metadata: Metadata = {
  title: "Admin — Pengaturan DANA & QRIS",
};

export default async function AdminPaymentsPage() {
  const session = await requireAdmin();
  const settings = await getManualPaymentSettings();

  return (
    <AdminShell adminEmail={session.user.email}>
      <div className="mb-6">
        <h1 className="font-display text-3xl font-bold text-stone-900">
          Pengaturan Pembayaran Manual (DANA &amp; QRIS)
        </h1>
        <p className="mt-1 text-sm text-stone-600">
          Atur nomor DANA dan unggah gambar QRIS yang akan ditampilkan kepada
          pelanggan saat checkout.
        </p>
      </div>

      <PaymentSettingsManager initialSettings={settings} />
    </AdminShell>
  );
}
