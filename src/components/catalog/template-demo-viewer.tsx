"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Monitor, Smartphone, Sparkles, UserCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import { getStartingPackagePrice } from "@/modules/catalog/pricing-helper";
import {
  buildInitialInvitationData,
  buildInitialSectionStates,
} from "@/modules/templates/mapper";
import { TemplateRenderer } from "@/modules/templates/components/template-renderer";
import {
  WhatsappConciergeButton,
  type ConciergePackageOption,
} from "@/components/catalog/whatsapp-concierge-button";
import type { WhatsappConciergeSettings } from "@/modules/commerce/whatsapp-concierge";
import type { CatalogTemplate } from "@/modules/catalog/types";
import type { TemplateVersionSchema } from "@/modules/templates/types";

interface TemplateDemoViewerProps {
  template: CatalogTemplate;
  schema: TemplateVersionSchema;
  guestName: string;
  packages?: ConciergePackageOption[];
  whatsappSettings?: WhatsappConciergeSettings;
}

export function TemplateDemoViewer({
  template,
  schema,
  guestName: initialGuestName,
  packages = [],
  whatsappSettings,
}: TemplateDemoViewerProps) {
  const [viewport, setViewport] = useState<"mobile" | "desktop">("mobile");
  const [guestName, setGuestName] = useState(initialGuestName);

  const initialData = useMemo(() => buildInitialInvitationData(schema), [schema]);
  const initialSections = useMemo(
    () => buildInitialSectionStates(schema),
    [schema]
  );

  return (
    <div className="min-h-screen bg-[#0f0c0a] text-stone-100">
      {/* Luxury Obsidian Demo Header */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#14100d]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
          <div className="flex items-center gap-3">
            <Link
              href={`/templates/${template.slug}`}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-stone-200 transition hover:bg-white/10"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Detail
            </Link>
            <div className="hidden sm:block">
              <div className="flex items-center gap-2">
                <p className="font-display text-base font-semibold tracking-wide text-white">
                  {template.name}
                </p>
                {template.demoData.styleLabel && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/30 bg-amber-400/10 px-2 py-0.5 text-[10px] font-semibold text-amber-300">
                    <Sparkles className="h-2.5 w-2.5" />
                    {template.demoData.styleLabel}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Live Guest Name Personalization Tester */}
            <div className="hidden items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1 md:flex">
              <UserCheck className="h-3.5 w-3.5 text-amber-300" />
              <span className="text-[11px] text-stone-400">Tamu:</span>
              <input
                type="text"
                aria-label="Nama tamu simulasi"
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                className="w-32 bg-transparent text-xs font-medium text-white focus:outline-none"
                placeholder="Nama tamu..."
              />
            </div>

            {/* Viewport Toggle */}
            <div className="hidden items-center rounded-full border border-white/15 bg-white/5 p-0.5 sm:flex">
              <button
                type="button"
                onClick={() => setViewport("mobile")}
                className={cn(
                  "inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium transition",
                  viewport === "mobile"
                    ? "bg-amber-400/90 text-stone-950 shadow-sm"
                    : "text-stone-300 hover:text-white"
                )}
              >
                <Smartphone className="h-3.5 w-3.5" />
                Mobile
              </button>
              <button
                type="button"
                onClick={() => setViewport("desktop")}
                className={cn(
                  "inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium transition",
                  viewport === "desktop"
                    ? "bg-amber-400/90 text-stone-950 shadow-sm"
                    : "text-stone-300 hover:text-white"
                )}
              >
                <Monitor className="h-3.5 w-3.5" />
                Layar Lebar
              </button>
            </div>

            {whatsappSettings?.enabled && (
              <WhatsappConciergeButton
                settings={whatsappSettings}
                template={{
                  name: template.name,
                  slug: template.slug,
                  categoryName: template.categoryName,
                  startingPrice: getStartingPackagePrice(packages),
                }}
                packages={packages}
                variant="compact"
              />
            )}

            <Link
              href={`/studio?template=${template.slug}`}
              className="rounded-full bg-gradient-to-r from-[#c59b52] via-[#e4c485] to-[#c59b52] px-4 py-1.5 text-xs font-bold text-stone-950 shadow-md transition hover:opacity-95"
            >
              Edit Sendiri
            </Link>
          </div>
        </div>
      </header>

      {/* Cinematic Invitation Stage */}
      <div
        className={cn(
          "mx-auto transition-all duration-300",
          viewport === "mobile"
            ? "max-w-[430px] sm:py-6"
            : "max-w-2xl sm:py-8"
        )}
      >
        <div
          className={cn(
            "overflow-hidden shadow-[0_30px_90px_rgba(0,0,0,0.75)]",
            viewport === "mobile"
              ? "sm:rounded-[34px] sm:border sm:border-white/15"
              : "sm:rounded-3xl sm:border sm:border-white/15"
          )}
        >
          <TemplateRenderer
            schema={schema}
            data={initialData}
            sectionStates={initialSections}
            themeConfig={schema.designConfig}
            guestName={guestName || "Fulan"}
            mode="full"
            adminWhatsappNumber={whatsappSettings?.whatsappNumber}
          />
        </div>
      </div>
    </div>
  );
}
