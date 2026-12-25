import { MessageCircle } from "lucide-react";
import {
  normalizeWhatsappNumber,
  type WhatsappConciergeSettings,
} from "@/modules/commerce/whatsapp-concierge-shared";

interface FloatingWhatsappButtonProps {
  settings: WhatsappConciergeSettings;
}

export function FloatingWhatsappButton({
  settings,
}: FloatingWhatsappButtonProps) {
  if (!settings.enabled) return null;

  const normalizedNumber = normalizeWhatsappNumber(settings.whatsappNumber);
  const message = `Halo Admin YUMNA, saya mau tanya/pesan layanan *${settings.serviceLabel}* (dibantu edit penuh tanpa buat akun). Mohon infonya ya, terima kasih!`;
  const href = `https://wa.me/${normalizedNumber}?text=${encodeURIComponent(message)}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${settings.serviceLabel} — Chat WhatsApp Admin`}
      className="group fixed bottom-5 right-5 z-40 inline-flex items-center gap-2.5 rounded-full border border-[#c59b52]/65 bg-[#14100d]/95 px-3 py-2 text-[#fff8eb] shadow-[0_14px_38px_rgba(10,8,7,0.45)] backdrop-blur-md transition duration-200 hover:-translate-y-0.5 hover:border-[#e6c88b] hover:bg-[#1e1813] hover:shadow-[0_18px_44px_rgba(197,155,82,0.28)] focus:outline-none focus:ring-4 focus:ring-[#c59b52]/35 sm:bottom-6 sm:right-6 sm:px-3.5 sm:py-2.5"
    >
      <span className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#c59b52] via-[#e6c88b] to-[#c59b52] shadow-inner">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#e6c88b]/40 opacity-60 duration-1000" />
        <MessageCircle className="relative h-4 w-4 text-[#14100d]" />
      </span>

      <span className="flex flex-col leading-tight">
        <span className="text-xs font-bold tracking-wide text-[#fff8eb] sm:text-[13px]">
          Terima Beres
        </span>
        <span className="hidden text-[10px] font-medium text-[#e6c88b]/85 sm:block">
          Langsung WhatsApp Admin
        </span>
      </span>
    </a>
  );
}
