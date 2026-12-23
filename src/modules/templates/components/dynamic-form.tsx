"use client";

import { useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  Eye,
  EyeOff,
  Lock,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { REDUNDANT_LEGACY_BG_KEYS } from "../section-backgrounds";
import { DynamicFieldInput } from "./dynamic-field-input";
import { SectionBackgroundControl } from "./section-background-control";
import type {
  FieldValue,
  InvitationDataMap,
  InvitationSectionState,
  TemplateVersionSchema,
} from "../types";

interface DynamicFormProps {
  schema: TemplateVersionSchema;
  data: InvitationDataMap;
  sectionStates: InvitationSectionState[];
  errors: Record<string, string>;
  isAdminPreview?: boolean;
  onFieldChange: (fieldKey: string, value: FieldValue) => void;
  onToggleSection: (sectionKey: string) => void;
  onMoveSection: (sectionKey: string, direction: "up" | "down") => void;
}

export function DynamicForm({
  schema,
  data,
  sectionStates,
  errors,
  isAdminPreview = false,
  onFieldChange,
  onToggleSection,
  onMoveSection,
}: DynamicFormProps) {
  const allowReorder =
    isAdminPreview || schema.designConfig.allowCustomerSectionReorder !== false;
  const allowBackgroundChange =
    isAdminPreview || schema.designConfig.allowCustomerBackgroundChange !== false;
  const [expandedKey, setExpandedKey] = useState<string | null>(
    schema.sections[0]?.sectionKey ?? null
  );

  const orderedSections = [...sectionStates]
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((state) => ({
      state,
      definition: schema.sections.find((s) => s.sectionKey === state.sectionKey),
    }))
    .filter((entry): entry is { state: InvitationSectionState; definition: NonNullable<typeof entry.definition> } => Boolean(entry.definition));

  return (
    <div className="space-y-3">
      {orderedSections.map(({ state, definition }, index) => {
        const isOpen = expandedKey === definition.sectionKey;
        const sectionErrorCount = definition.fields.filter(
          (f) => Boolean(errors[f.fieldKey])
        ).length;

        return (
          <div
            key={definition.sectionKey}
            className={cn(
              "overflow-hidden rounded-xl border bg-white transition",
              !state.isVisible ? "border-stone-200/70 opacity-75" : "border-stone-200",
              sectionErrorCount > 0 && "border-red-300"
            )}
          >
            {/* Section Header */}
            <div className="flex items-center justify-between gap-2 bg-stone-50/70 px-3.5 py-2.5">
              <button
                type="button"
                onClick={() =>
                  setExpandedKey(isOpen ? null : definition.sectionKey)
                }
                className="flex flex-1 items-center gap-2 text-left"
              >
                <ChevronDown
                  className={cn(
                    "h-4 w-4 shrink-0 text-stone-500 transition-transform",
                    isOpen && "rotate-180"
                  )}
                />
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-stone-900">
                      {definition.label}
                    </span>
                    {definition.isRequired && (
                      <span className="inline-flex items-center gap-0.5 rounded bg-stone-200 px-1.5 py-0.5 text-[10px] font-semibold text-stone-700">
                        <Lock className="h-2.5 w-2.5" />
                        Wajib
                      </span>
                    )}
                    {sectionErrorCount > 0 && (
                      <span className="rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-semibold text-red-700">
                        {sectionErrorCount} error
                      </span>
                    )}
                  </div>
                  {definition.description && (
                    <p className="text-[11px] text-stone-500">
                      {definition.description}
                    </p>
                  )}
                </div>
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
                  (isAdminPreview || definition.allowCustomerHide !== false) && (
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
                  <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">
                    Section ini sedang disembunyikan dari preview undangan. Klik
                    ikon mata di kanan atas untuk menampilkannya kembali.
                  </p>
                )}

                {allowBackgroundChange &&
                  definition.componentKey !== "music" && (
                    <SectionBackgroundControl
                      section={definition}
                      categorySlug={schema.categorySlug}
                      data={data}
                      onFieldChange={onFieldChange}
                    />
                  )}

                {definition.fields
                  .slice()
                  .sort((a, b) => a.sortOrder - b.sortOrder)
                  .map((field) => {
                    if (!isAdminPreview && field.isCustomerEditable === false) {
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
                    if (field.displayCondition) {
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
                        onChange={(nextVal) =>
                          onFieldChange(field.fieldKey, nextVal)
                        }
                      />
                    );
                  })}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
