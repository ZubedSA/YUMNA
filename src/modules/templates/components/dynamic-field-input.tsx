"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { ImagePlus, Loader2, Plus, Trash2, X } from "lucide-react";
import { isValidMediaSource } from "../schema";
import { uploadImageToNeon } from "../upload-client";
import type { FieldValue, TemplateFieldDefinition } from "../types";

interface DynamicFieldInputProps {
  field: TemplateFieldDefinition;
  value: FieldValue;
  error?: string;
  onChange: (nextValue: FieldValue) => void;
}

const inputBaseClass =
  "w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 placeholder:text-stone-400 focus:border-stone-900 focus:outline-none focus:ring-2 focus:ring-stone-900/10";

interface ImageUploadControlProps {
  inputId?: string;
  value: string;
  placeholder?: string;
  purpose: string;
  compact?: boolean;
  onChange: (nextUrl: string) => void;
}

function ImageUploadControl({
  inputId,
  value,
  placeholder,
  purpose,
  compact = false,
  onChange,
}: ImageUploadControlProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [needsAuth, setNeedsAuth] = useState(false);

  async function handleFileSelect(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setUploadError(null);
    setNeedsAuth(false);
    setIsUploading(true);

    try {
      const result = await uploadImageToNeon(file, purpose);
      if (result.asset) {
        onChange(result.asset.url);
      } else {
        setUploadError(result.error ?? "Gagal mengunggah foto.");
        setNeedsAuth(Boolean(result.requiresAuth));
      }
    } catch {
      setUploadError("Gagal menghubungi server upload.");
    } finally {
      setIsUploading(false);
    }
  }

  const hasValidPreview = Boolean(value && isValidMediaSource(value));

  return (
    <div className="space-y-2">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={handleFileSelect}
      />

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          disabled={isUploading}
          onClick={() => fileInputRef.current?.click()}
          className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-stone-50 px-3 py-1.5 text-xs font-semibold text-stone-800 transition hover:bg-stone-100 disabled:opacity-60"
        >
          {isUploading ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <ImagePlus className="h-3.5 w-3.5 text-amber-700" />
          )}
          {isUploading ? "Mengunggah..." : "Upload Foto (Neon)"}
        </button>

        {value && (
          <button
            type="button"
            onClick={() => {
              setUploadError(null);
              setNeedsAuth(false);
              onChange("");
            }}
            className="inline-flex items-center gap-1 rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-xs font-medium text-stone-600 hover:bg-red-50 hover:text-red-700"
          >
            <X className="h-3.5 w-3.5" />
            Hapus Foto
          </button>
        )}
      </div>

      <input
        id={inputId}
        type="text"
        value={value}
        placeholder={placeholder ?? "/images/templates/... atau /api/media/..."}
        onChange={(e) => onChange(e.target.value)}
        className={
          compact
            ? "w-full rounded-md border border-stone-300 bg-white px-2.5 py-1.5 text-xs text-stone-900 focus:border-stone-900 focus:outline-none"
            : inputBaseClass
        }
      />

      {uploadError && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] text-amber-900">
          <p>{uploadError}</p>
          {needsAuth && (
            <Link
              href="/login?callbackUrl=/studio"
              className="mt-1 inline-block font-semibold underline hover:text-stone-950"
            >
              Masuk ke Akun Sekarang &rarr;
            </Link>
          )}
        </div>
      )}

      {hasValidPreview && (
        <div className="overflow-hidden rounded-lg border border-stone-200 bg-stone-100">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={value.trim()}
            alt="Preview media"
            className={compact ? "h-24 w-full object-cover" : "h-32 w-full object-cover"}
          />
        </div>
      )}
    </div>
  );
}

export function DynamicFieldInput({
  field,
  value,
  error,
  onChange,
}: DynamicFieldInputProps) {
  const inputId = `field-${field.fieldKey}`;

  function renderControl() {
    switch (field.type) {
      case "TEXTAREA":
      case "RICH_TEXT":
        return (
          <textarea
            id={inputId}
            rows={field.type === "RICH_TEXT" ? 4 : 3}
            value={typeof value === "string" ? value : ""}
            placeholder={field.placeholder}
            onChange={(e) => onChange(e.target.value)}
            className={inputBaseClass}
          />
        );

      case "NUMBER":
        return (
          <input
            id={inputId}
            type="number"
            value={
              typeof value === "number" || typeof value === "string" ? value : ""
            }
            min={field.validationRules?.min}
            max={field.validationRules?.max}
            placeholder={field.placeholder}
            onChange={(e) =>
              onChange(e.target.value === "" ? "" : Number(e.target.value))
            }
            className={inputBaseClass}
          />
        );

      case "DATE":
        return (
          <input
            id={inputId}
            type="date"
            value={typeof value === "string" ? value : ""}
            onChange={(e) => onChange(e.target.value)}
            className={inputBaseClass}
          />
        );

      case "TIME":
        return (
          <input
            id={inputId}
            type="time"
            value={typeof value === "string" ? value : ""}
            onChange={(e) => onChange(e.target.value)}
            className={inputBaseClass}
          />
        );

      case "DATETIME":
        return (
          <input
            id={inputId}
            type="datetime-local"
            value={typeof value === "string" ? value : ""}
            onChange={(e) => onChange(e.target.value)}
            className={inputBaseClass}
          />
        );

      case "COLOR": {
        const hex = typeof value === "string" && value ? value : "#b45309";
        return (
          <div className="flex items-center gap-2.5">
            <input
              id={inputId}
              type="color"
              value={hex}
              onChange={(e) => onChange(e.target.value)}
              className="h-9 w-12 cursor-pointer rounded-md border border-stone-300 bg-white p-0.5"
            />
            <input
              type="text"
              value={hex}
              onChange={(e) => onChange(e.target.value)}
              className={`${inputBaseClass} font-mono`}
              placeholder="#RRGGBB"
            />
          </div>
        );
      }

      case "SELECT":
        return (
          <select
            id={inputId}
            value={typeof value === "string" ? value : ""}
            onChange={(e) => onChange(e.target.value)}
            className={inputBaseClass}
          >
            <option value="">Pilih opsi...</option>
            {(field.options ?? []).map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        );

      case "MULTI_SELECT": {
        const selected = Array.isArray(value)
          ? value.filter((v): v is string => typeof v === "string")
          : [];
        return (
          <div className="flex flex-wrap gap-2">
            {(field.options ?? []).map((opt) => {
              const active = selected.includes(opt.value);
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => {
                    const next = active
                      ? selected.filter((item) => item !== opt.value)
                      : [...selected, opt.value];
                    onChange(next);
                  }}
                  className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                    active
                      ? "border-stone-900 bg-stone-900 text-white"
                      : "border-stone-300 bg-white text-stone-700 hover:bg-stone-50"
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        );
      }

      case "BOOLEAN": {
        const checked = Boolean(value);
        return (
          <label
            htmlFor={inputId}
            className="flex cursor-pointer items-center gap-3 rounded-lg border border-stone-200 bg-stone-50 px-3 py-2.5"
          >
            <input
              id={inputId}
              type="checkbox"
              checked={checked}
              onChange={(e) => onChange(e.target.checked)}
              className="h-4 w-4 rounded border-stone-300 text-stone-900 accent-stone-900"
            />
            <span className="text-xs font-medium text-stone-700">
              {checked ? "Aktif" : "Nonaktif"}
            </span>
          </label>
        );
      }

      case "REPEATER": {
        const rows = Array.isArray(value)
          ? (value as Array<Record<string, string>>)
          : [];
        const subFields = field.subFields ?? [
          { key: "label", label: "Label", placeholder: "Masukkan teks" },
          { key: "value", label: "Keterangan", placeholder: "Detail tambahan" },
        ];

        return (
          <div className="space-y-3">
            {rows.map((row, rowIndex) => (
              <div
                key={rowIndex}
                className="rounded-xl border border-stone-200 bg-stone-50/70 p-3"
              >
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">
                    Item #{rowIndex + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      const next = rows.filter((_, i) => i !== rowIndex);
                      onChange(next);
                    }}
                    className="inline-flex items-center gap-1 text-xs font-medium text-red-600 hover:text-red-700"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Hapus
                  </button>
                </div>
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {subFields.map((sf) => (
                    <div
                      key={sf.key}
                      className={
                        sf.type === "textarea" || sf.type === "image"
                          ? "sm:col-span-2"
                          : ""
                      }
                    >
                      <label className="mb-1 block text-[11px] font-medium text-stone-600">
                        {sf.label}
                      </label>
                      {sf.type === "textarea" ? (
                        <textarea
                          rows={2}
                          value={row[sf.key] ?? ""}
                          placeholder={sf.placeholder}
                          onChange={(e) => {
                            const next = rows.map((r, i) =>
                              i === rowIndex ? { ...r, [sf.key]: e.target.value } : r
                            );
                            onChange(next);
                          }}
                          className="w-full rounded-md border border-stone-300 bg-white px-2.5 py-1.5 text-xs text-stone-900 focus:border-stone-900 focus:outline-none"
                        />
                      ) : sf.type === "image" ? (
                        <ImageUploadControl
                          value={row[sf.key] ?? ""}
                          placeholder={sf.placeholder}
                          purpose={`${field.fieldKey}_${sf.key}`}
                          compact
                          onChange={(nextUrl) => {
                            const next = rows.map((r, i) =>
                              i === rowIndex ? { ...r, [sf.key]: nextUrl } : r
                            );
                            onChange(next);
                          }}
                        />
                      ) : (
                        <input
                          type="text"
                          value={row[sf.key] ?? ""}
                          placeholder={sf.placeholder}
                          onChange={(e) => {
                            const next = rows.map((r, i) =>
                              i === rowIndex ? { ...r, [sf.key]: e.target.value } : r
                            );
                            onChange(next);
                          }}
                          className="w-full rounded-md border border-stone-300 bg-white px-2.5 py-1.5 text-xs text-stone-900 focus:border-stone-900 focus:outline-none"
                        />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}

            <button
              type="button"
              onClick={() => {
                const blank: Record<string, string> = {};
                for (const sf of subFields) blank[sf.key] = "";
                onChange([...rows, blank]);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-dashed border-stone-300 bg-white px-3 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-50"
            >
              <Plus className="h-3.5 w-3.5" />
              Tambah Item
            </button>
          </div>
        );
      }

      case "IMAGE":
        return (
          <ImageUploadControl
            inputId={inputId}
            value={typeof value === "string" ? value : ""}
            placeholder={field.placeholder}
            purpose={field.fieldKey}
            onChange={(nextUrl) => onChange(nextUrl)}
          />
        );

      case "VIDEO":
      case "FILE":
        return (
          <input
            id={inputId}
            type="text"
            value={typeof value === "string" ? value : ""}
            placeholder={field.placeholder ?? "https://..."}
            onChange={(e) => onChange(e.target.value)}
            className={inputBaseClass}
          />
        );

      case "EMAIL":
        return (
          <input
            id={inputId}
            type="email"
            value={typeof value === "string" ? value : ""}
            placeholder={field.placeholder ?? "email@contoh.com"}
            onChange={(e) => onChange(e.target.value)}
            className={inputBaseClass}
          />
        );

      case "PHONE":
        return (
          <input
            id={inputId}
            type="tel"
            value={typeof value === "string" ? value : ""}
            placeholder={field.placeholder ?? "08xxxxxxxxxx"}
            onChange={(e) => onChange(e.target.value)}
            className={inputBaseClass}
          />
        );

      case "URL":
        return (
          <input
            id={inputId}
            type="url"
            value={typeof value === "string" ? value : ""}
            placeholder={field.placeholder ?? "https://..."}
            onChange={(e) => onChange(e.target.value)}
            className={inputBaseClass}
          />
        );

      case "TEXT":
      default:
        return (
          <input
            id={inputId}
            type="text"
            value={typeof value === "string" ? value : ""}
            placeholder={field.placeholder}
            onChange={(e) => onChange(e.target.value)}
            className={inputBaseClass}
          />
        );
    }
  }

  return (
    <div>
      <label
        htmlFor={inputId}
        className="mb-1.5 flex items-center justify-between text-xs font-semibold text-stone-700"
      >
        <span>
          {field.label}
          {field.isRequired && <span className="ml-1 text-red-600">*</span>}
        </span>
        <span className="text-[10px] font-normal uppercase tracking-wide text-stone-400">
          {field.type}
        </span>
      </label>
      {renderControl()}
      {field.helpText && !error && (
        <p className="mt-1 text-[11px] text-stone-500">{field.helpText}</p>
      )}
      {error && (
        <p className="mt-1 text-[11px] font-medium text-red-600">{error}</p>
      )}
    </div>
  );
}
