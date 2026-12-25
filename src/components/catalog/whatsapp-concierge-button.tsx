"use client";

import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { MessageCircle, Sparkles, X } from "lucide-react";
import { cn, formatRupiah } from "@/lib/utils";
import {
  buildWhatsappOrderUrl,
  type WhatsappConciergeSettings,
} from "@/modules/commerce/whatsapp-concierge-shared";

export interface ConciergePackageOption {
  id: string;
  name: string;
  slug: string;
  price: number;
  activeDays: number;
  isPopular?: boolean;
}

interface WhatsappConciergeButtonProps {
  settings: WhatsappConciergeSettings;
  template: {
    name: string;
    slug: string;
    categoryName: string;
    startingPrice?: number;
  };
  packages: ConciergePackageOption[];
  variant?: "default" | "compact";
  className?: string;
}

export function WhatsappConciergeButton({
  settings,
  template,
  packages,
  variant = "default",
  className,
}: WhatsappConciergeButtonProps) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [selectedPkgId, setSelectedPkgId] = useState<string>(
    () => packages.find((p) => p.isPopular)?.id ?? packages[0]?.id ?? ""
  );
  const [clientName, setClientName] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  const selectedPkg = useMemo(
    () => packages.find((p) => p.id === selectedPkgId) ?? null,
    [packages, selectedPkgId]
  );

  if (!settings.enabled) return null;

  function handleContinueWhatsapp(e: React.FormEvent) {
    e.preventDefault();
    const origin =
      typeof window !== "undefined" ? window.location.origin : "";
    const demoUrl = origin
      ? `${origin}/templates/${template.slug}/demo`
      : undefined;

    const formattedDate = eventDate
      ? new Date(`${eventDate}T00:00:00`).toLocaleDateString("id-ID", {
          day: "numeric",
          month: "long",
          year: "numeric",
        })
      : undefined;

    const url = buildWhatsappOrderUrl(settings, {
      templateName: template.name,
      templateSlug: template.slug,
      categoryName: template.categoryName,
      basePrice: template.startingPrice,
      demoUrl,
      packageName: selectedPkg?.name,
      packagePrice: selectedPkg?.price,
      packageActiveDays: selectedPkg?.activeDays,
      clientName,
      eventDate: formattedDate,
      notes,
    });

    window.open(url, "_blank", "noopener,noreferrer");
    setOpen(false);
  }

  return (
    <>
      {variant === "compact" ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full border border-[#c59b52]/55 bg-[#c59b52]/15 px-3 py-1.5 text-xs font-semibold text-[#f3dfb0] transition hover:bg-[#c59b52]/25",
            className
          )}
        >
          <MessageCircle className="h-3.5 w-3.5 text-[#e6c88b]" />
          Terima Beres WA
        </button>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className={cn(
            "inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#c59b52]/80 bg-[#fbf7ef] px-5 py-3.5 text-sm font-bold text-[#14100d] transition hover:bg-[#f4ebda]",
            className
          )}
        >
          <MessageCircle className="h-4 w-4 shrink-0 text-[#9a7330]" />
          {settings.serviceLabel} (Tanpa Buat Akun)
        </button>
      )}

      {open &&
        mounted &&
        createPortal(
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
            role="dialog"
            aria-modal="true"
            aria-labelledby="wa-concierge-title"
            onClick={(e) => {
              if (e.target === e.currentTarget) setOpen(false);
            }}
          >
            <div className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white p-6 text-stone-900 shadow-2xl sm:p-7">
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Tutup pop-up"
                className="absolute right-4 top-4 rounded-full p-2 text-stone-400 transition hover:bg-stone-100 hover:text-stone-700"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="flex items-start gap-3 pr-8">
                <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#14100d] text-[#e6c88b]">
                  <MessageCircle className="h-5 w-5" />
                </span>
                <div>
                  <h2
                    id="wa-concierge-title"
                    className="font-display text-2xl font-bold text-stone-900"
                  >
                    {settings.serviceLabel}
                  </h2>
                  <p className="mt-0.5 text-xs leading-relaxed text-stone-600">
                    {settings.serviceNote}
                  </p>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-stone-200 bg-stone-50 px-4 py-3 text-xs">
                <div>
                  <span className="text-stone-500">Template dipilih:</span>
                  <p className="font-bold text-stone-900">
                    {template.name}{" "}
                    <span className="font-normal text-stone-500">
                      ({template.categoryName})
                    </span>
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 text-[11px] font-semibold text-amber-900">
                  <Sparkles className="h-3 w-3" />
                  {selectedPkg
                    ? `${selectedPkg.name} • ${formatRupiah(selectedPkg.price)}`
                    : template.startingPrice
                      ? `Mulai ${formatRupiah(template.startingPrice)}`
                      : "Sesuai Paket"}
                </span>
              </div>

              <form onSubmit={handleContinueWhatsapp} className="mt-5 space-y-4">
                {packages.length > 0 && (
                  <div>
                    <label className="mb-2 block text-xs font-semibold text-stone-700">
                      Pilih Paket Undangan
                    </label>
                    <div className="grid gap-2 sm:grid-cols-3">
                      {packages.map((pkg) => {
                        const active = pkg.id === selectedPkgId;
                        return (
                          <button
                            key={pkg.id}
                            type="button"
                            onClick={() => setSelectedPkgId(pkg.id)}
                            className={cn(
                              "rounded-xl border px-3 py-2.5 text-left transition",
                              active
                                ? "border-[#c59b52] bg-[#fbf7ef] ring-2 ring-[#c59b52]/25"
                                : "border-stone-200 bg-white hover:border-stone-300"
                            )}
                          >
                            <p className="text-xs font-bold text-stone-900">
                              {pkg.name}
                            </p>
                            <p className="mt-0.5 text-[11px] font-semibold text-[#9a7330]">
                              {formatRupiah(pkg.price)}
                            </p>
                            <p className="text-[10px] text-stone-500">
                              {pkg.activeDays} hari aktif
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="wa-client-name"
                      className="mb-1 block text-xs font-semibold text-stone-700"
                    >
                      Nama Pemesan / Acara
                    </label>
                    <input
                      id="wa-client-name"
                      type="text"
                      value={clientName}
                      onChange={(e) => setClientName(e.target.value)}
                      placeholder="Contoh: Rina & Budi"
                      className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm text-stone-900 focus:border-[#c59b52] focus:outline-none focus:ring-2 focus:ring-[#c59b52]/25"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="wa-event-date"
                      className="mb-1 block text-xs font-semibold text-stone-700"
                    >
                      Tanggal Acara (opsional)
                    </label>
                    <input
                      id="wa-event-date"
                      type="date"
                      value={eventDate}
                      onChange={(e) => setEventDate(e.target.value)}
                      className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm text-stone-900 focus:border-[#c59b52] focus:outline-none focus:ring-2 focus:ring-[#c59b52]/25"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="wa-client-notes"
                    className="mb-1 block text-xs font-semibold text-stone-700"
                  >
                    Catatan Singkat (opsional)
                  </label>
                  <textarea
                    id="wa-client-notes"
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Contoh: Minta bantu edit semuanya, warna tetap elegan."
                    className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm text-stone-900 focus:border-[#c59b52] focus:outline-none focus:ring-2 focus:ring-[#c59b52]/25"
                  />
                </div>

                <p className="rounded-xl bg-stone-50 px-3.5 py-2.5 text-[11px] leading-relaxed text-stone-600">
                  Tidak perlu membuat akun. Pesan otomatis akan diarahkan ke
                  WhatsApp Admin (<strong>{settings.whatsappNumber}</strong>),
                  lalu Anda tinggal kirim data &amp; foto lewat chat.
                </p>

                <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    className="rounded-xl border border-stone-300 px-4 py-2.5 text-xs font-semibold text-stone-700 hover:bg-stone-50"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#c59b52] via-[#e6c88b] to-[#c59b52] px-5 py-2.5 text-sm font-bold text-[#14100d] shadow-sm transition hover:opacity-95"
                  >
                    <MessageCircle className="h-4 w-4" />
                    Lanjut ke WhatsApp Admin
                  </button>
                </div>
              </form>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
