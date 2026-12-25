import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth-helpers";
import { getManualPaymentSettings } from "@/modules/commerce/payment-settings";
import { getWhatsappConciergeSettings } from "@/modules/commerce/whatsapp-concierge";
import { AdminShell } from "@/components/admin/admin-shell";
import { PaymentSettingsManager } from "@/components/admin/payment-settings-manager";
import { WhatsappConciergeSettingsManager } from "@/components/admin/whatsapp-concierge-settings-manager";

export const metadata: Metadata = {
  title: "Admin — Pengaturan Pembayaran & WhatsApp",
};

export default async function AdminPaymentsPage() {
  const session = await requireAdmin();
  const [settings, whatsappSettings] = await Promise.all([
    getManualPaymentSettings(),
    getWhatsappConciergeSettings(),
  ]);

  return (
    <AdminShell adminEmail={session.user.email}>
      <div className="mb-6">
        <h1 className="font-display text-3xl font-bold text-stone-900">
          Pengaturan Pembayaran &amp; WhatsApp Terima Beres
        </h1>
        <p className="mt-1 text-sm text-stone-600">
          Atur nomor DANA, gambar QRIS, serta nomor WhatsApp admin untuk layanan
          Terima Beres tanpa akun.
        </p>
      </div>

      <div className="space-y-8">
        <PaymentSettingsManager initialSettings={settings} />
        <WhatsappConciergeSettingsManager initialSettings={whatsappSettings} />
      </div>
    </AdminShell>
  );
}
