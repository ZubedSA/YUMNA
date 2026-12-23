"use client";

import { useRef, useState } from "react";
import {
  ChevronDown,
  ChevronUp,
  ImagePlus,
  Loader2,
  Lock,
  Plus,
  Trash2,
  Unlock,
} from "lucide-react";
import type { FieldType } from "@prisma/client";
import { uploadImageToNeon } from "@/modules/templates/upload-client";
import type {
  FieldOption,
  TemplateFieldDefinition,
  TemplateSubFieldDefinition,
} from "@/modules/templates/types";

interface TemplateFieldEditorProps {
  field: TemplateFieldDefinition;
  registeredFieldTypes: Array<{ type: FieldType; label: string }>;
  allFieldKeys: string[];
  onChange: (patch: Partial<TemplateFieldDefinition>) => void;
  onRemove: () => void;
}

function toSnakeKey(input: string): string {
  return (
    input
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "_")
      .replace(/^_+|_+$/g, "") || "item"
  );
}

export function TemplateFieldEditor({
  field,
  registeredFieldTypes,
  allFieldKeys,
  onChange,
  onRemove,
}: TemplateFieldEditorProps) {
  const [expanded, setExpanded] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const isSelectType = field.type === "SELECT" || field.type === "MULTI_SELECT";
  const isRepeater = field.type === "REPEATER";
  const isImage = field.type === "IMAGE";
  const isCustomerEditable = field.isCustomerEditable !== false;

  async function handleDefaultImageUpload(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setUploading(true);
    try {
      const res = await uploadImageToNeon(file, "template_default");
      if (res.asset) {
        onChange({ defaultValue: res.asset.url });
      }
    } finally {
      setUploading(false);
    }
  }

  function updateOption(idx: number, patch: Partial<FieldOption>) {
    const current = field.options ?? [];
    const next = current.map((o, i) => (i === idx ? { ...o, ...patch } : o));
    onChange({ options: next });
  }

  function addOption() {
    const current = field.options ?? [];
    const idx = current.length + 1;
    onChange({
      options: [...current, { label: `Opsi ${idx}`, value: `opsi_${idx}` }],
    });
  }

  function removeOption(idx: number) {
    const current = field.options ?? [];
    onChange({ options: current.filter((_, i) => i !== idx) });
  }

  function updateSubField(
    idx: number,
    patch: Partial<TemplateSubFieldDefinition>
  ) {
    const current = field.subFields ?? [];
    const next = current.map((sf, i) => (i === idx ? { ...sf, ...patch } : sf));
    onChange({ subFields: next });
  }

  function addSubField() {
    const current = field.subFields ?? [];
    const idx = current.length + 1;
    onChange({
      subFields: [
        ...current,
        {
          key: `item_${idx}`,
          label: `Kolom ${idx}`,
          type: "text",
          placeholder: "",
        },
      ],
    });
  }

  function removeSubField(idx: number) {
    const current = field.subFields ?? [];
    onChange({ subFields: current.filter((_, i) => i !== idx) });
  }

  return (
    <div className="space-y-2 rounded-xl border border-stone-200 bg-stone-50/70 p-3">
      <div className="grid gap-2 sm:grid-cols-12">
        <input
          type="text"
          value={field.label}
          onChange={(e) => onChange({ label: e.target.value })}
          placeholder="Label Field"
          className="rounded border border-stone-300 bg-white px-2 py-1 sm:col-span-4"
        />
        <input
          type="text"
          value={field.fieldKey}
          onChange={(e) => onChange({ fieldKey: toSnakeKey(e.target.value) })}
          placeholder="field_key"
          className="rounded border border-stone-300 bg-white px-2 py-1 font-mono sm:col-span-3"
        />
        <select
          value={field.type}
          onChange={(e) => onChange({ type: e.target.value as FieldType })}
          className="rounded border border-stone-300 bg-white px-2 py-1 sm:col-span-3"
        >
          {registeredFieldTypes.map((ft) => (
            <option key={ft.type} value={ft.type}>
              {ft.type}
            </option>
          ))}
        </select>

        <div className="flex items-center justify-end gap-1.5 sm:col-span-2">
          <button
            type="button"
            onClick={() =>
              onChange({ isCustomerEditable: !isCustomerEditable })
            }
            title={
              isCustomerEditable
                ? "Pelanggan boleh mengubah field ini (klik untuk kunci)"
                : "Terkunci dari pelanggan (klik untuk buka)"
            }
            className={`rounded p-1 ${
              isCustomerEditable
                ? "text-stone-500 hover:bg-stone-200"
                : "bg-amber-100 text-amber-800"
            }`}
          >
            {isCustomerEditable ? (
              <Unlock className="h-3.5 w-3.5" />
            ) : (
              <Lock className="h-3.5 w-3.5" />
            )}
          </button>
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            title="Pengaturan lanjutan field"
            className="rounded border border-stone-300 bg-white p-1 text-stone-600 hover:bg-stone-100"
          >
            {expanded ? (
              <ChevronUp className="h-3.5 w-3.5" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" />
            )}
          </button>
          <button
            type="button"
            onClick={onRemove}
            className="rounded p-1 text-red-600 hover:bg-red-50"
            title="Hapus field"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Default Value + Quick Image Upload */}
      {!isRepeater && (
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="text"
            value={
              typeof field.defaultValue === "string" ||
              typeof field.defaultValue === "number"
                ? String(field.defaultValue)
                : ""
            }
            onChange={(e) => onChange({ defaultValue: e.target.value })}
            placeholder={
              isImage
                ? "URL Foto Default (/api/media/... atau /images/...)"
                : "Default value"
            }
            className="min-w-0 flex-1 rounded border border-stone-300 bg-white px-2 py-1 text-[11px]"
          />
          {isImage && (
            <>
              <input
                ref={fileRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleDefaultImageUpload}
                className="hidden"
              />
              <button
                type="button"
                disabled={uploading}
                onClick={() => fileRef.current?.click()}
                className="inline-flex items-center gap-1 rounded border border-stone-300 bg-white px-2 py-1 text-[11px] font-semibold text-stone-700 hover:bg-stone-100"
              >
                {uploading ? (
                  <Loader2 className="h-3 w-3 animate-spin" />
                ) : (
                  <ImagePlus className="h-3 w-3" />
                )}
                Upload Foto Default
              </button>
            </>
          )}
        </div>
      )}

      {/* Expanded Advanced Settings */}
      {expanded && (
        <div className="space-y-3 border-t border-stone-200 pt-2.5 text-[11px]">
          <div className="grid gap-2 sm:grid-cols-3">
            <input
              type="text"
              value={field.placeholder ?? ""}
              onChange={(e) => onChange({ placeholder: e.target.value })}
              placeholder="Placeholder input"
              className="rounded border border-stone-300 bg-white px-2 py-1"
            />
            <input
              type="text"
              value={field.helpText ?? ""}
              onChange={(e) => onChange({ helpText: e.target.value })}
              placeholder="Teks bantuan (helpText)"
              className="rounded border border-stone-300 bg-white px-2 py-1"
            />
            <input
              type="text"
              value={field.fieldGroup ?? ""}
              onChange={(e) => onChange({ fieldGroup: e.target.value })}
              placeholder="Grup field (opsional)"
              className="rounded border border-stone-300 bg-white px-2 py-1"
            />
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <label className="flex items-center gap-1.5">
              <input
                type="checkbox"
                checked={field.isRequired}
                onChange={(e) => onChange({ isRequired: e.target.checked })}
              />
              Wajib diisi
            </label>
            <label className="flex items-center gap-1.5">
              <input
                type="checkbox"
                checked={isCustomerEditable}
                onChange={(e) =>
                  onChange({ isCustomerEditable: e.target.checked })
                }
              />
              Boleh diedit pelanggan
            </label>
          </div>

          {/* Validation Rules */}
          <div className="grid gap-2 sm:grid-cols-2">
            <div className="flex items-center gap-2">
              <span className="text-stone-500">Min karakter:</span>
              <input
                type="number"
                min={0}
                value={field.validationRules?.minLength ?? ""}
                onChange={(e) =>
                  onChange({
                    validationRules: {
                      ...field.validationRules,
                      minLength: e.target.value
                        ? Number(e.target.value)
                        : undefined,
                    },
                  })
                }
                className="w-20 rounded border border-stone-300 bg-white px-2 py-1"
              />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-stone-500">Maks karakter:</span>
              <input
                type="number"
                min={1}
                value={field.validationRules?.maxLength ?? ""}
                onChange={(e) =>
                  onChange({
                    validationRules: {
                      ...field.validationRules,
                      maxLength: e.target.value
                        ? Number(e.target.value)
                        : undefined,
                    },
                  })
                }
                className="w-20 rounded border border-stone-300 bg-white px-2 py-1"
              />
            </div>
          </div>

          {/* Conditional Display */}
          <div className="rounded-lg border border-stone-200 bg-white p-2.5">
            <p className="font-semibold text-stone-700">
              Logika Tampil Bersyarat (Conditional Display)
            </p>
            <div className="mt-1.5 grid gap-2 sm:grid-cols-2">
              <select
                value={field.displayCondition?.fieldKey ?? ""}
                onChange={(e) => {
                  const key = e.target.value;
                  if (!key) {
                    onChange({ displayCondition: undefined });
                  } else {
                    onChange({
                      displayCondition: {
                        fieldKey: key,
                        equals: field.displayCondition?.equals ?? true,
                      },
                    });
                  }
                }}
                className="rounded border border-stone-300 bg-white px-2 py-1 font-mono"
              >
                <option value="">Selalu tampil (tanpa syarat)</option>
                {allFieldKeys
                  .filter((k) => k !== field.fieldKey)
                  .map((k) => (
                    <option key={k} value={k}>
                      Jika {k} =
                    </option>
                  ))}
              </select>
              {field.displayCondition?.fieldKey && (
                <input
                  type="text"
                  value={String(field.displayCondition.equals)}
                  onChange={(e) => {
                    const raw = e.target.value;
                    const parsedVal =
                      raw === "true" ? true : raw === "false" ? false : raw;
                    onChange({
                      displayCondition: {
                        fieldKey: field.displayCondition!.fieldKey,
                        equals: parsedVal,
                      },
                    });
                  }}
                  placeholder="Nilai syarat (mis. true atau Ya)"
                  className="rounded border border-stone-300 bg-white px-2 py-1"
                />
              )}
            </div>
          </div>

          {/* Options Editor for SELECT / MULTI_SELECT */}
          {isSelectType && (
            <div className="space-y-1.5 rounded-lg border border-stone-200 bg-white p-2.5">
              <div className="flex items-center justify-between">
                <p className="font-semibold text-stone-700">
                  Pilihan Dropdown (Options)
                </p>
                <button
                  type="button"
                  onClick={addOption}
                  className="inline-flex items-center gap-1 rounded border border-stone-300 px-2 py-0.5 text-[10px] font-semibold hover:bg-stone-50"
                >
                  <Plus className="h-3 w-3" />
                  Tambah Opsi
                </button>
              </div>
              {(field.options ?? []).map((opt, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={opt.label}
                    onChange={(e) =>
                      updateOption(idx, { label: e.target.value })
                    }
                    placeholder="Label tampilan"
                    className="flex-1 rounded border border-stone-300 px-2 py-1"
                  />
                  <input
                    type="text"
                    value={opt.value}
                    onChange={(e) =>
                      updateOption(idx, { value: e.target.value })
                    }
                    placeholder="Nilai"
                    className="flex-1 rounded border border-stone-300 px-2 py-1 font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => removeOption(idx)}
                    className="text-red-600 hover:text-red-700"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Sub-Fields Editor for REPEATER */}
          {isRepeater && (
            <div className="space-y-1.5 rounded-lg border border-stone-200 bg-white p-2.5">
              <div className="flex items-center justify-between">
                <p className="font-semibold text-stone-700">
                  Kolom Repeater (Sub-Fields)
                </p>
                <button
                  type="button"
                  onClick={addSubField}
                  className="inline-flex items-center gap-1 rounded border border-stone-300 px-2 py-0.5 text-[10px] font-semibold hover:bg-stone-50"
                >
                  <Plus className="h-3 w-3" />
                  Tambah Kolom
                </button>
              </div>
              {(field.subFields ?? []).map((sf, idx) => (
                <div key={idx} className="grid grid-cols-12 gap-1.5">
                  <input
                    type="text"
                    value={sf.label}
                    onChange={(e) =>
                      updateSubField(idx, { label: e.target.value })
                    }
                    placeholder="Label kolom"
                    className="col-span-4 rounded border border-stone-300 px-2 py-1"
                  />
                  <input
                    type="text"
                    value={sf.key}
                    onChange={(e) =>
                      updateSubField(idx, { key: toSnakeKey(e.target.value) })
                    }
                    placeholder="key"
                    className="col-span-3 rounded border border-stone-300 px-2 py-1 font-mono"
                  />
                  <select
                    value={sf.type ?? "text"}
                    onChange={(e) =>
                      updateSubField(idx, {
                        type: e.target.value as TemplateSubFieldDefinition["type"],
                      })
                    }
                    className="col-span-4 rounded border border-stone-300 bg-white px-2 py-1"
                  >
                    <option value="text">Teks</option>
                    <option value="textarea">Paragraf</option>
                    <option value="image">Foto (Upload Neon)</option>
                    <option value="url">URL</option>
                    <option value="time">Waktu</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => removeSubField(idx)}
                    className="col-span-1 flex items-center justify-center text-red-600 hover:text-red-700"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
