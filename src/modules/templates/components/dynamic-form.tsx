"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  ChevronDown,
  Eye,
  EyeOff,
  Lock,
  SlidersHorizontal,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { REDUNDANT_LEGACY_BG_KEYS } from "../section-backgrounds";
import { DynamicFieldInput } from "./dynamic-field-input";
import { SectionBackgroundControl } from "./section-background-control";
import type {
  FieldValue,
  InvitationDataMap,
  InvitationSectionState,
  SectionStyleConfig,
  TemplateVersionSchema,
} from "../types";

interface DynamicFormProps {
  schema: TemplateVersionSchema;
  data: InvitationDataMap;
  sectionStates: InvitationSectionState[];
  errors: Record<string, string>;
  isAdminPreview?: boolean;
  showAllFields?: boolean;
  isGuestTrial?: boolean;
  onFieldChange: (fieldKey: string, value: FieldValue) => void;
  onToggleSection: (sectionKey: string) => void;
  onMoveSection: (sectionKey: string, direction: "up" | "down") => void;
  onUpdateSectionStyle?: (
    sectionKey: string,
    nextStyle: SectionStyleConfig | undefined
  ) => void;
  onActiveSectionChange?: (sectionKey: string | null) => void;
}

export function DynamicForm({
  schema,
  data,
  sectionStates,
  errors,
  isAdminPreview = false,
  showAllFields = false,
  isGuestTrial = false,
  onFieldChange,
  onToggleSection,
  onMoveSection,
  onUpdateSectionStyle,
  onActiveSectionChange,
}: DynamicFormProps) {
  const fullControl = isAdminPreview || showAllFields;
  const allowReorder =
    fullControl || schema.designConfig.allowCustomerSectionReorder !== false;
  const allowBackgroundChange =
    fullControl || schema.designConfig.allowCustomerBackgroundChange !== false;
  const [expandedKey, setExpandedKey] = useState<string | null>(
    schema.sections[0]?.sectionKey ?? null
  );
  const [openStyleKeys, setOpenStyleKeys] = useState<Set<string>>(new Set());
  const hasInteractedRef = useRef(false);

  // Smoothly align the newly opened section card right below the sticky tab bar
  // AFTER the previous accordion has collapsed so it always lands in view.
  useEffect(() => {
    if (!hasInteractedRef.current || !expandedKey) return;

    let raf2 = 0;
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => {
        const el = document.getElementById(`studio-sec-${expandedKey}`);
        if (!el) return;

        // Find nearest vertically scrollable ancestor (left editor panel on desktop)
        let scrollParent: HTMLElement | null = el.parentElement;
        while (scrollParent) {
          const style = window.getComputedStyle(scrollParent);
          if (
            (style.overflowY === "auto" || style.overflowY === "scroll") &&
            scrollParent.scrollHeight > scrollParent.clientHeight
          ) {
            break;
          }
          scrollParent = scrollParent.parentElement;
        }

        const stickyTabs = document.querySelector<HTMLElement>("[data-studio-tabs]");
        const tabsHeight = stickyTabs ? stickyTabs.getBoundingClientRect().height : 56;
        const gap = 12;

        if (scrollParent) {
          const parentRect = scrollParent.getBoundingClientRect();
          const elRect = el.getBoundingClientRect();
          const nextTop =
            scrollParent.scrollTop + (elRect.top - parentRect.top) - tabsHeight - gap;
          scrollParent.scrollTo({
            top: Math.max(0, nextTop),
            behavior: "smooth",
          });
        } else {
          const headerOffset = 76;
          const elTop = el.getBoundingClientRect().top + window.scrollY;
          window.scrollTo({
            top: Math.max(0, elTop - headerOffset),
            behavior: "smooth",
          });
        }
      });
    });

    return () => {
      cancelAnimationFrame(raf1);
      if (raf2) cancelAnimationFrame(raf2);
    };
  }, [expandedKey]);

  function handleSelectSection(sectionKey: string | null) {
    hasInteractedRef.current = true;
    setExpandedKey(sectionKey);
    if (sectionKey) onActiveSectionChange?.(sectionKey);
  }

  function toggleStylePanel(sectionKey: string) {
    setOpenStyleKeys((prev) => {
      const next = new Set(prev);
      if (next.has(sectionKey)) next.delete(sectionKey);
      else next.add(sectionKey);
      return next;
    });
  }

  const orderedSections = [...sectionStates]
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((state) => ({
      state,
      definition: schema.sections.find((s) => s.sectionKey === state.sectionKey),
    }))
    .filter(
      (
        entry
      ): entry is {
        state: InvitationSectionState;
        definition: NonNullable<typeof entry.definition>;
      } => Boolean(entry.definition)
    );

  return (
    <div className="min-w-0 max-w-full space-y-3">
      {/* Quick Jump Horizontal Navigation Bar */}
      <div className="flex min-w-0 items-center gap-2 rounded-2xl border border-stone-200 bg-white p-2 shadow-xs">
        <div className="flex min-w-0 flex-1 gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {orderedSections.map(({ state, definition }) => {
            const isActive = expandedKey === definition.sectionKey;
            const hasErr = definition.fields.some((f) => Boolean(errors[f.fieldKey]));
            const shortLabel = definition.label.split("&")[0].split("(")[0].trim();
            return (
              <button
                key={definition.sectionKey}
                type="button"
                onClick={() => handleSelectSection(definition.sectionKey)}
                className={cn(
                  "shrink-0 rounded-xl px-2.5 py-1.5 text-[11px] font-semibold transition",
                  hasErr
                    ? "border border-red-300 bg-red-50 text-red-700"
                    : isActive
                      ? "bg-stone-900 text-amber-100"
                      : !state.isVisible
                        ? "bg-stone-100 text-stone-400 line-through"
                        : "bg-stone-100 text-stone-700 hover:bg-stone-200"
                )}
              >
                {shortLabel}
              </button>
            );
          })}
        </div>
        {expandedKey && (
          <button
            type="button"
            onClick={() => handleSelectSection(null)}
            className="shrink-0 rounded-lg border border-stone-200 px-2 py-1.5 text-[10px] font-semibold text-stone-500 hover:bg-stone-100 hover:text-stone-800"
          >
            Tutup
          </button>
        )}
      </div>

      {orderedSections.map(({ state, definition }, index) => {
        const isOpen = expandedKey === definition.sectionKey;
        const isStyleOpen = openStyleKeys.has(definition.sectionKey);
        const currentStyle: SectionStyleConfig = {
          ...(definition.styleConfig ?? {}),
          ...(state.styleConfig ?? {}),
        };
        const visibleEditableFields = definition.fields.filter((f) => {
          if (!fullControl && f.isCustomerEditable === false) return false;
          if (allowBackgroundChange && REDUNDANT_LEGACY_BG_KEYS.has(f.fieldKey)) {
            return false;
          }
          return true;
        });
        const requiredFields = visibleEditableFields.filter((f) => f.isRequired);
        const filledRequiredCount = requiredFields.filter((f) => {
          const val = data[f.fieldKey];
          if (typeof val === "string") return val.trim().length > 0;
          if (Array.isArray(val)) return val.length > 0;
          return val !== undefined && val !== null;
        }).length;
        const sectionComplete =
          requiredFields.length === 0 ||
          filledRequiredCount === requiredFields.length;
        const sectionErrorCount = definition.fields.filter(
          (f) => Boolean(errors[f.fieldKey])
        ).length;

        return (
          <div
            id={`studio-sec-${definition.sectionKey}`}
            key={definition.sectionKey}
            className={cn(
              "scroll-mt-20 overflow-hidden rounded-2xl border bg-white shadow-xs transition",
              !state.isVisible
                ? "border-stone-200/70 opacity-75"
                : isOpen
                  ? "border-stone-400 ring-1 ring-stone-900/5"
                  : "border-stone-200 hover:border-stone-300",
              sectionErrorCount > 0 && "border-red-300"
            )}
          >
            {/* Section Header */}
            <div
              className={cn(
                "flex items-center justify-between gap-2 px-3.5 py-3 transition",
                isOpen ? "bg-stone-50" : "bg-white hover:bg-stone-50/70"
              )}
            >
              <button
                type="button"
                onClick={() =>
                  handleSelectSection(isOpen ? null : definition.sectionKey)
                }
                className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
              >
                <span
                  className={cn(
                    "flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold",
                    sectionErrorCount > 0
                      ? "bg-red-100 text-red-700"
                      : sectionComplete && state.isVisible
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-stone-100 text-stone-600"
                  )}
                >
                  {sectionComplete && state.isVisible && sectionErrorCount === 0 ? (
                    <CheckCircle2 className="h-3.5 w-3.5" />
                  ) : (
                    index + 1
                  )}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-sm font-semibold text-stone-900">
                      {definition.label}
                    </span>
                    {definition.isRequired && (
                      <span className="inline-flex items-center gap-0.5 rounded-full bg-stone-100 px-2 py-0.5 text-[10px] font-semibold text-stone-600">
                        <Lock className="h-2.5 w-2.5" />
                        Utama
                      </span>
                    )}
                    {!state.isVisible && (
                      <span className="rounded-full bg-stone-200 px-2 py-0.5 text-[10px] font-semibold text-stone-600">
                        Disembunyikan
                      </span>
                    )}
                    {sectionErrorCount > 0 && (
                      <span className="rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-semibold text-red-700">
                        {sectionErrorCount} perlu diisi
                      </span>
                    )}
                  </div>
                  {definition.description && (
                    <p className="mt-0.5 line-clamp-1 text-[11px] text-stone-500">
                      {definition.description}
                    </p>
                  )}
                </div>
                <ChevronDown
                  className={cn(
                    "h-4 w-4 shrink-0 text-stone-400 transition-transform",
                    isOpen && "rotate-180 text-stone-700"
                  )}
                />
              </button>

              {/* Section Manager Controls */}
              <div className="flex items-center gap-1">
                {definition.isReorderable && allowReorder && (
                  <>
                    <button
                      type="button"
                      disabled={index === 0}
                      aria-label={`Pindahkan ${definition.label} ke atas`}
                      onClick={() => onMoveSection(definition.sectionKey, "up")}
                      className="rounded-md p-1.5 text-stone-500 hover:bg-stone-200 hover:text-stone-900 disabled:opacity-30"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={index === orderedSections.length - 1}
                      aria-label={`Pindahkan ${definition.label} ke bawah`}
                      onClick={() => onMoveSection(definition.sectionKey, "down")}
                      className="rounded-md p-1.5 text-stone-500 hover:bg-stone-200 hover:text-stone-900 disabled:opacity-30"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                  </>
                )}

                {!definition.isRequired &&
                  (fullControl || definition.allowCustomerHide !== false) && (
                    <button
                      type="button"
                      aria-label={
                        state.isVisible
                          ? `Sembunyikan ${definition.label}`
                          : `Tampilkan ${definition.label}`
                      }
                      onClick={() => onToggleSection(definition.sectionKey)}
                      className={cn(
                        "rounded-md p-1.5 transition",
                        state.isVisible
                          ? "text-emerald-700 hover:bg-emerald-50"
                          : "text-stone-400 hover:bg-stone-200"
                      )}
                    >
                      {state.isVisible ? (
                        <Eye className="h-3.5 w-3.5" />
                      ) : (
                        <EyeOff className="h-3.5 w-3.5" />
                      )}
                    </button>
                  )}
              </div>
            </div>

            {/* Section Fields */}
            {isOpen && (
              <div className="space-y-4 border-t border-stone-200 p-4">
                {!state.isVisible && (
                  <p className="rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-800">
                    Bagian ini sedang disembunyikan dari undangan. Klik ikon
                    mata di kanan atas untuk menampilkannya kembali.
                  </p>
                )}

                {allowBackgroundChange &&
                  definition.componentKey !== "music" && (
                    <SectionBackgroundControl
                      section={definition}
                      categorySlug={schema.categorySlug}
                      data={data}
                      isGuestTrial={isGuestTrial}
                      onFieldChange={onFieldChange}
                    />
                  )}

                {definition.fields
                  .slice()
                  .sort((a, b) => a.sortOrder - b.sortOrder)
                  .map((field) => {
                    if (!fullControl && field.isCustomerEditable === false) {
                      return null;
                    }
                    if (
                      allowBackgroundChange &&
                      REDUNDANT_LEGACY_BG_KEYS.has(field.fieldKey)
                    ) {
                      return null;
                    }
                    if (
                      !allowBackgroundChange &&
                      field.type === "IMAGE" &&
                      /(^|_)(bg|background)(_|$)/i.test(field.fieldKey)
                    ) {
                      return null;
                    }
                    if (!fullControl && field.displayCondition) {
                      const depValue = data[field.displayCondition.fieldKey];
                      if (depValue !== field.displayCondition.equals) {
                        return null;
                      }
                    }

                    return (
                      <DynamicFieldInput
                        key={field.fieldKey}
                        field={field}
                        value={data[field.fieldKey]}
                        error={errors[field.fieldKey]}
                        isGuestTrial={isGuestTrial}
                        onChange={(nextVal) =>
                          onFieldChange(field.fieldKey, nextVal)
                        }
                      />
                    );
                  })}

                {/* Full-Control Per-Section Visual Fine Tuning */}
                {onUpdateSectionStyle && (
                  <div className="rounded-xl border border-stone-200 bg-stone-50/70">
                    <button
                      type="button"
                      onClick={() => toggleStylePanel(definition.sectionKey)}
                      className="flex w-full items-center justify-between px-3 py-2 text-[11px] font-semibold text-stone-700 hover:text-stone-900"
                    >
                      <span className="inline-flex items-center gap-1.5">
                        <SlidersHorizontal className="h-3.5 w-3.5 text-amber-700" />
                        Kustomisasi Tampilan Section (Opsional)
                      </span>
                      <ChevronDown
                        className={cn(
                          "h-3.5 w-3.5 transition-transform",
                          isStyleOpen && "rotate-180"
                        )}
                      />
                    </button>

                    {isStyleOpen && (
                      <div className="grid gap-3 border-t border-stone-200 p-3 text-xs sm:grid-cols-2">
                        <div>
                          <label className="mb-1 block text-[11px] font-medium text-stone-600">
                            Jarak / Padding Section
                          </label>
                          <select
                            value={currentStyle.paddingSize ?? "normal"}
                            onChange={(e) =>
                              onUpdateSectionStyle(definition.sectionKey, {
                                ...(state.styleConfig ?? {}),
                                paddingSize: e.target.value as SectionStyleConfig["paddingSize"],
                              })
                            }
                            className="w-full rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-xs"
                          >
                            <option value="compact">Rapat</option>
                            <option value="normal">Standar</option>
                            <option value="spacious">Lega</option>
                          </select>
                        </div>

                        <div>
                          <label className="mb-1 block text-[11px] font-medium text-stone-600">
                            Tone Warna Section
                          </label>
                          <select
                            value={currentStyle.themeTone ?? "inherit"}
                            onChange={(e) =>
                              onUpdateSectionStyle(definition.sectionKey, {
                                ...(state.styleConfig ?? {}),
                                themeTone: e.target.value as SectionStyleConfig["themeTone"],
                              })
                            }
                            className="w-full rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-xs"
                          >
                            <option value="inherit">Ikuti Tema Global</option>
                            <option value="light">Terang</option>
                            <option value="dark">Gelap</option>
                            <option value="accent">Aksen</option>
                          </select>
                        </div>

                        <div>
                          <label className="mb-1 block text-[11px] font-medium text-stone-600">
                            Warna Latar Khusus
                          </label>
                          <div className="flex items-center gap-2">
                            <input
                              type="color"
                              value={currentStyle.backgroundColor || "#faf7f2"}
                              onChange={(e) =>
                                onUpdateSectionStyle(definition.sectionKey, {
                                  ...(state.styleConfig ?? {}),
                                  backgroundColor: e.target.value,
                                })
                              }
                              className="h-8 w-10 cursor-pointer rounded border border-stone-300 bg-white p-0.5"
                            />
                            <input
                              type="text"
                              value={currentStyle.backgroundColor ?? ""}
                              onChange={(e) =>
                                onUpdateSectionStyle(definition.sectionKey, {
                                  ...(state.styleConfig ?? {}),
                                  backgroundColor: e.target.value || undefined,
                                })
                              }
                              placeholder="Otomatis"
                              className="min-w-0 flex-1 rounded-lg border border-stone-300 bg-white px-2 py-1.5 font-mono text-[11px]"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="mb-1 block text-[11px] font-medium text-stone-600">
                            Perataan Teks
                          </label>
                          <select
                            value={currentStyle.textAlign ?? "center"}
                            onChange={(e) =>
                              onUpdateSectionStyle(definition.sectionKey, {
                                ...(state.styleConfig ?? {}),
                                textAlign: e.target.value as "center" | "left",
                              })
                            }
                            className="w-full rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-xs"
                          >
                            <option value="center">Tengah</option>
                            <option value="left">Rata Kiri</option>
                          </select>
                        </div>

                        <div className="sm:col-span-2">
                          <label className="mb-1 flex items-center justify-between text-[11px] font-medium text-stone-600">
                            <span>Kepekatan Overlay Background</span>
                            <span className="font-mono text-stone-800">
                              {Math.round(
                                (currentStyle.overlayOpacity ?? 0.78) * 100
                              )}
                              %
                            </span>
                          </label>
                          <input
                            type="range"
                            min={10}
                            max={95}
                            step={5}
                            value={Math.round(
                              (currentStyle.overlayOpacity ?? 0.78) * 100
                            )}
                            onChange={(e) =>
                              onUpdateSectionStyle(definition.sectionKey, {
                                ...(state.styleConfig ?? {}),
                                overlayOpacity: Number(e.target.value) / 100,
                              })
                            }
                            className="w-full accent-[#c59b52]"
                          />
                        </div>

                        <div className="flex items-center justify-between sm:col-span-2">
                          <label className="inline-flex cursor-pointer items-center gap-2 text-[11px] font-medium text-stone-700">
                            <input
                              type="checkbox"
                              checked={currentStyle.showOrnament !== false}
                              onChange={(e) =>
                                onUpdateSectionStyle(definition.sectionKey, {
                                  ...(state.styleConfig ?? {}),
                                  showOrnament: e.target.checked,
                                })
                              }
                              className="h-3.5 w-3.5 accent-stone-900"
                            />
                            Tampilkan ornamen pada section ini
                          </label>

                          {state.styleConfig && (
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateSectionStyle(
                                  definition.sectionKey,
                                  undefined
                                )
                              }
                              className="text-[11px] font-semibold text-amber-800 hover:underline"
                            >
                              Reset Style
                            </button>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
