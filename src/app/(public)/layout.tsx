import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { FloatingWhatsappButton } from "@/components/layout/floating-whatsapp-button";
import { getWhatsappConciergeSettings } from "@/modules/commerce/whatsapp-concierge";

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const whatsappSettings = await getWhatsappConciergeSettings();

  return (
    <div className="flex min-h-screen flex-col bg-stone-50 text-stone-900">
      <SiteHeader />
      <div className="flex-1">{children}</div>
      <SiteFooter />
      <FloatingWhatsappButton settings={whatsappSettings} />
    </div>
  );
}
