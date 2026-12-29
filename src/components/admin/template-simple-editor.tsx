"use client";

import { useRef, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Check,
  ChevronDown,
  Copy,
  Eye,
  EyeOff,
  ImagePlus,
  Layers,
  Loader2,
  Paintbrush,
  Palette,
  Plus,
  Settings,
  Sparkles,
  Trash2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  ADMIN_THEME_PRESETS,
  type AdminThemePreset,
} from "@/modules/templates/theme-presets";
import { getAllRegisteredSections } from "@/modules/templates/section-registry";
import { DynamicFieldInput } from "@/modules/templates/components/dynamic-field-input";
import { SectionStyleEditor } from "@/components/admin/section-style-editor";
import { uploadImageToNeon } from "@/modules/templates/upload-client";
import { withTemplateAssetVersion } from "@/modules/templates/asset-version";
import type {
  FieldValue,
  SectionComponentKey,
  TemplateSectionDefinition,
  TemplateThemeConfig,
} from "@/modules/templates/types";

interface TemplateSimpleEditorProps {
  name: string;
  setName: (v: string) => void;
  categoryId: string;
  setCategoryId: (v: string) => void;
  categories: Array<{ id: string; name: string; slug: string }>;
  basePrice: number;
  setBasePrice: (v: number) => void;
  description: string;
  setDescription: (v: string) => void;
  thumbnailUrl: string;
  setThumbnailUrl: (v: string) => void;
  coverPhotoUrl?: string;
  onSyncThumbnailFromCover?: () => void;
  isFeatured: boolean;
  setIsFeatured: (v: boolean) => void;
  status: "DRAFT" | "ACTIVE" | "INACTIVE" | "ARCHIVED";
  setStatus: (v: "DRAFT" | "ACTIVE" | "INACTIVE" | "ARCHIVED") => void;
  designConfig: TemplateThemeConfig;
  setDesignConfig: React.Dispatch<React.SetStateAction<TemplateThemeConfig>>;
  sections: TemplateSectionDefinition[];
  onAddSectionByComponent: (componentKey: SectionComponentKey) => void;
  onMoveSection: (index: number, direction: "up" | "down") => void;
  onRemoveSection: (sectionKey: string) => void;
  onUpdateSection: (
    sectionKey: string,
    patch: Partial<TemplateSectionDefinition>
  ) => void;
  onUpdateFieldDefault: (
    sectionKey: string,
    fieldKey: string,
    value: FieldValue
  ) => void;
  onActiveSectionChange?: (sectionKey: string | null) => void;
}

export function TemplateSimpleEditor({
  name,
  setName,
  categoryId,
  setCategoryId,
  categories,
  basePrice,
  setBasePrice,
  description,
  setDescription,
  thumbnailUrl,
  setThumbnailUrl,
  coverPhotoUrl = "",
  onSyncThumbnailFromCover,
  isFeatured,
  setIsFeatured,
  status,
  setStatus,
  designConfig,
  setDesignConfig,
  sections,
  onAddSectionByComponent,
  onMoveSection,
  onRemoveSection,
  onUpdateSection,
  onUpdateFieldDefault,
  onActiveSectionChange,
}: TemplateSimpleEditorProps) {
  const [simpleTab, setSimpleTab] = useState<"theme" | "content" | "info">(
    "theme"
  );
  const [openSectionKey, setOpenSectionKey] = useState<string | null>(
    sections[0]?.sectionKey ?? null
  );
  const [openStyleKey, setOpenStyleKey] = useState<string | null>(null);
  const [showAddCatalog, setShowAddCatalog] = useState(false);
  const [uploadingThumb, setUploadingThumb] = useState(false);
  const thumbRef = useRef<HTMLInputElement | null>(null);

  const sectionCatalog = getAllRegisteredSections().filter(
    (s) => s.componentKey !== "music" && s.componentKey !== "guestbook"
  );

  function applyThemePreset(preset: AdminThemePreset) {
    setDesignConfig((prev) => ({
      ...prev,
      ...preset.designConfig,
    }));
  }

  async function handleThumbUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setUploadingThumb(true);
    try {
      const res = await uploadImageToNeon(file, "template_thumb");
      if (res.asset) setThumbnailUrl(res.asset.url);
    } finally {
      setUploadingThumb(false);
    }
  }

  return (
    <div className="space-y-4">
      {/* 3 Simple, Jargon-Free Tabs */}
      <div className="grid grid-cols-3 gap-1.5 rounded-2xl border border-stone-200 bg-white p-1.5 shadow-xs">
        {[
          { key: "theme" as const, label: "1. Tema & Gaya", icon: Palette },
          { key: "content" as const, label: "2. Isi & Bagian", icon: Layers },
          { key: "info" as const, label: "3. Info & Harga", icon: Settings },
        ].map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            type="button"
            onClick={() => setSimpleTab(key)}
            className={cn(
              "inline-flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-semibold transition",
              simpleTab === key
                ? "bg-stone-900 text-amber-100 shadow-xs"
                : "text-stone-600 hover:bg-stone-50"
            )}
          >
            <Icon className="h-3.5 w-3.5" />
            <span>{label}</span>
          </button>
        ))}
      </div>

      {/* TAB 1: TEMA & GAYA (1-CLICK PRESETS + SIMPLE CONTROLS) */}
      {simpleTab === "theme" && (
        <div className="space-y-5 rounded-2xl border border-stone-200 bg-white p-5">
          <div>
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-amber-700" />
              <h2 className="text-sm font-bold text-stone-900">
                Pilih Paket Tema Siap Pakai (1-Klik)
              </h2>
            </div>
            <p className="mt-0.5 text-xs text-stone-500">
              Klik salah satu tema di bawah — warna, font, ornamen, dan gaya bingkai langsung berubah serasi di preview kanan.
            </p>

            <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
              {ADMIN_THEME_PRESETS.map((preset) => {
                const isActive =
                  designConfig.stageDarkColor ===
                    preset.designConfig.stageDarkColor &&
                  designConfig.backgroundColor ===
                    preset.designConfig.backgroundColor &&
                  designConfig.accentColor === preset.designConfig.accentColor;

                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => applyThemePreset(preset)}
                    className={cn(
                      "rounded-xl border p-3 text-left transition",
                      isActive
                        ? "border-stone-900 bg-amber-50/60 ring-2 ring-stone-900/15"
                        : "border-stone-200 bg-white hover:border-stone-400"
                    )}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        {preset.swatches.map((hex, idx) => (
                          <span
                            key={idx}
                            className="h-4 w-4 rounded-full border border-stone-300"
                            style={{ backgroundColor: hex }}
                          />
                        ))}
                      </div>
                      {isActive && (
                        <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-stone-900 text-amber-200">
                          <Check className="h-2.5 w-2.5" />
                        </span>
                      )}
                    </div>
                    <p className="mt-2 text-xs font-bold text-stone-900">
                      {preset.name}
                    </p>
                    <p className="mt-0.5 text-[11px] leading-snug text-stone-500">
                      {preset.tagline}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quick Color Tweaks */}
          <div className="border-t border-stone-200 pt-4">
            <h3 className="text-xs font-bold text-stone-800">
              Sesuaikan Warna Utama (Opsional)
            </h3>
            <div className="mt-2.5 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {(
                [
                  { key: "stageDarkColor", label: "Latar Cover" },
                  { key: "backgroundColor", label: "Latar Halaman" },
                  { key: "primaryColor", label: "Warna Utama" },
                  { key: "accentColor", label: "Warna Aksen" },
                ] as const
              ).map(({ key, label }) => (
                <label
                  key={key}
                  className="flex cursor-pointer items-center gap-2 rounded-xl border border-stone-200 bg-stone-50/70 p-2"
                >
                  <input
                    type="color"
                    value={designConfig[key] ?? "#1b130f"}
                    onChange={(e) =>
                      setDesignConfig((prev) => ({
                        ...prev,
                        [key]: e.target.value,
                      }))
                    }
                    className="h-7 w-7 cursor-pointer rounded border border-stone-300 bg-white p-0.5"
                  />
                  <span className="text-[11px] font-semibold text-stone-700">
                    {label}
                  </span>
                </label>
              ))}
            </div>
          </div>

          {/* Quick Frame & Typography */}
          <div className="grid gap-4 border-t border-stone-200 pt-4 sm:grid-cols-2">
            <div>
              <p className="text-xs font-bold text-stone-800">
                Bentuk Bingkai Foto
              </p>
              <div className="mt-2 grid grid-cols-2 gap-1.5">
                {(
                  [
                    { key: "arch", label: "Lengkungan" },
                    { key: "oval", label: "Oval Bulat" },
                    { key: "rounded", label: "Sudut Halus" },
                    { key: "editorial", label: "Kotak Tegas" },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() =>
                      setDesignConfig((prev) => ({
                        ...prev,
                        photoFrameStyle: item.key,
                      }))
                    }
                    className={cn(
                      "rounded-lg border px-2.5 py-2 text-xs font-semibold transition",
                      (designConfig.photoFrameStyle ?? "arch") === item.key
                        ? "border-stone-900 bg-stone-900 text-amber-100"
                        : "border-stone-200 bg-white text-stone-700 hover:bg-stone-50"
                    )}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs font-bold text-stone-800">Gaya Huruf</p>
              <div className="mt-2 grid grid-cols-1 gap-1.5">
                {[
                  {
                    label: "Elegan Klasik (Serif + Kaligrafi)",
                    headingFont: "cormorant" as const,
                    bodyFont: "jakarta" as const,
                    fontStyle: "serif" as const,
                  },
                  {
                    label: "Modern Bersih (Sans-Serif)",
                    headingFont: "jakarta" as const,
                    bodyFont: "jakarta" as const,
                    fontStyle: "sans" as const,
                  },
                  {
                    label: "Nuansa Islami (Amiri Klasik)",
                    headingFont: "amiri" as const,
                    bodyFont: "jakarta" as const,
                    fontStyle: "serif" as const,
                  },
                ].map((opt) => {
                  const active = designConfig.headingFont === opt.headingFont;
                  return (
                    <button
                      key={opt.headingFont}
                      type="button"
                      onClick={() =>
                        setDesignConfig((prev) => ({
                          ...prev,
                          headingFont: opt.headingFont,
                          bodyFont: opt.bodyFont,
                          fontStyle: opt.fontStyle,
                        }))
                      }
                      className={cn(
                        "rounded-lg border px-3 py-1.5 text-left text-xs font-semibold transition",
                        active
                          ? "border-stone-900 bg-stone-900 text-amber-100"
                          : "border-stone-200 bg-white text-stone-700 hover:bg-stone-50"
                      )}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-4 border-t border-stone-200 pt-3 text-xs">
            <label className="flex cursor-pointer items-center gap-2 font-medium text-stone-700">
              <input
                type="checkbox"
                checked={designConfig.coverKenBurns ?? true}
                onChange={(e) =>
                  setDesignConfig((prev) => ({
                    ...prev,
                    coverKenBurns: e.target.checked,
                  }))
                }
              />
              Efek gerak halus di foto sampul
            </label>
            <label className="flex cursor-pointer items-center gap-2 font-medium text-stone-700">
              <input
                type="checkbox"
                checked={designConfig.showOrnaments ?? true}
                onChange={(e) =>
                  setDesignConfig((prev) => ({
                    ...prev,
                    showOrnaments: e.target.checked,
                  }))
                }
              />
              Tampilkan ornamen dekoratif
            </label>
          </div>
        </div>
      )}

      {/* TAB 2: ISI & BAGIAN UNDANGAN (VISUAL FORM, ZERO JARGON) */}
      {simpleTab === "content" && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-stone-200 bg-white p-4">
            <div>
              <h2 className="text-sm font-bold text-stone-900">
                Bagian Undangan ({sections.length})
              </h2>
              <p className="text-xs text-stone-500">
                Klik bagian mana saja untuk mengganti foto contoh, teks default, atau background-nya.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowAddCatalog((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-stone-900 px-3.5 py-2 text-xs font-semibold text-amber-100 hover:bg-stone-800"
            >
              <Plus className="h-3.5 w-3.5" />
              {showAddCatalog ? "Tutup Katalog" : "Tambah Bagian"}
            </button>
          </div>

          {showAddCatalog && (
            <div className="rounded-2xl border border-amber-200 bg-amber-50/50 p-4">
              <p className="text-xs font-bold text-stone-900">
                Pilih Bagian yang Ingin Ditambahkan (Field Otomatis Lengkap)
              </p>
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {sectionCatalog.map((item) => (
                  <button
                    key={item.componentKey}
                    type="button"
                    onClick={() => {
                      onAddSectionByComponent(item.componentKey);
                      setShowAddCatalog(false);
                    }}
                    className="rounded-xl border border-stone-200 bg-white p-3 text-left transition hover:border-stone-900"
                  >
                    <p className="text-xs font-bold text-stone-900">
                      + {item.label}
                    </p>
                    <p className="mt-0.5 line-clamp-2 text-[11px] text-stone-500">
                      {item.description}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {sections.map((sec, sIdx) => {
            const isOpen = openSectionKey === sec.sectionKey;
            const isStyleOpen = openStyleKey === sec.sectionKey;
            return (
              <div
                key={sec.sectionKey}
                className={cn(
                  "overflow-hidden rounded-2xl border bg-white transition",
                  sec.isDefaultVisible
                    ? "border-stone-200"
                    : "border-stone-200/70 opacity-75"
                )}
              >
                <div className="flex items-center justify-between gap-2 bg-stone-50/80 px-4 py-3">
                  <button
                    type="button"
                    onClick={() => {
                      const nextKey = isOpen ? null : sec.sectionKey;
                      setOpenSectionKey(nextKey);
                      if (nextKey) onActiveSectionChange?.(nextKey);
                    }}
                    className="flex flex-1 items-center gap-2 text-left"
                  >
                    <ChevronDown
                      className={cn(
                        "h-4 w-4 shrink-0 text-stone-500 transition-transform",
                        isOpen && "rotate-180"
                      )}
                    />
                    <div>
                      <p className="text-sm font-bold text-stone-900">
                        {sec.label}
                      </p>
                      <p className="text-[11px] text-stone-500">
                        {sec.fields.length} isian &middot;{" "}
                        {sec.isDefaultVisible ? "Aktif" : "Disembunyikan"}
                      </p>
                    </div>
                  </button>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={sIdx === 0}
                      onClick={() => onMoveSection(sIdx, "up")}
                      title="Geser ke atas"
                      className="rounded-lg p-1.5 text-stone-500 hover:bg-stone-200 disabled:opacity-30"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={sIdx === sections.length - 1}
                      onClick={() => onMoveSection(sIdx, "down")}
                      title="Geser ke bawah"
                      className="rounded-lg p-1.5 text-stone-500 hover:bg-stone-200 disabled:opacity-30"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    {!sec.isRequired && (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateSection(sec.sectionKey, {
                              isDefaultVisible: !sec.isDefaultVisible,
                            })
                          }
                          title={
                            sec.isDefaultVisible
                              ? "Sembunyikan bagian"
                              : "Tampilkan bagian"
                          }
                          className={cn(
                            "rounded-lg p-1.5",
                            sec.isDefaultVisible
                              ? "text-emerald-700 hover:bg-emerald-50"
                              : "text-stone-400 hover:bg-stone-200"
                          )}
                        >
                          {sec.isDefaultVisible ? (
                            <Eye className="h-3.5 w-3.5" />
                          ) : (
                            <EyeOff className="h-3.5 w-3.5" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => onRemoveSection(sec.sectionKey)}
                          title="Hapus bagian"
                          className="rounded-lg p-1.5 text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </>
                    )}
                  </div>
                </div>

                {isOpen && (
                  <div className="space-y-4 border-t border-stone-200 p-4">
                    {/* Friendly Visual Fields (same UX as Customer Studio!) */}
                    {sec.fields.length === 0 ? (
                      <p className="rounded-xl bg-stone-50 p-3 text-xs text-stone-500">
                        Bagian ini belum memiliki isian teks/foto. Beralih ke Mode Pro jika ingin menambah field khusus.
                      </p>
                    ) : (
                      <div className="space-y-3.5">
                        {sec.fields.map((field) => (
                          <DynamicFieldInput
                            key={field.fieldKey}
                            field={field}
                            value={field.defaultValue}
                            onChange={(val) =>
                              onUpdateFieldDefault(
                                sec.sectionKey,
                                field.fieldKey,
                                val
                              )
                            }
                          />
                        ))}
                      </div>
                    )}

                    {/* Collapsible Per-Section Background & Color */}
                    <div className="border-t border-stone-200 pt-3">
                      <button
                        type="button"
                        onClick={() =>
                          setOpenStyleKey(isStyleOpen ? null : sec.sectionKey)
                        }
                        className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-900 hover:bg-amber-100"
                      >
                        <Paintbrush className="h-3.5 w-3.5" />
                        {isStyleOpen
                          ? "Tutup Pengaturan Background Bagian"
                          : "Ganti Background & Warna Bagian Ini"}
                      </button>

                      {isStyleOpen && (
                        <div className="mt-3">
                          <SectionStyleEditor
                            styleConfig={sec.styleConfig}
                            onChange={(nextStyle) =>
                              onUpdateSection(sec.sectionKey, {
                                styleConfig: nextStyle,
                              })
                            }
                          />
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 3: INFO & HARGA */}
      {simpleTab === "info" && (
        <div className="space-y-4 rounded-2xl border border-stone-200 bg-white p-5 text-xs">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block font-semibold text-stone-700">
                Nama Template
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block font-semibold text-stone-700">
                Kategori Acara
              </label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="mt-1 w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="block font-semibold text-stone-700">
                Harga
              </label>
              <div className="mt-1 rounded-xl border border-amber-200 bg-amber-50/70 px-3 py-2 text-[11px] leading-snug text-amber-900">
                Mengikuti harga <strong>Paket</strong> aktif.{" "}
                <a href="/admin/packages" className="font-bold underline">
                  Atur Paket
                </a>
              </div>
            </div>

            <div>
              <label className="block font-semibold text-stone-700">
                Status Tampil di Katalog
              </label>
              <select
                value={status}
                onChange={(e) =>
                  setStatus(
                    e.target.value as "DRAFT" | "ACTIVE" | "INACTIVE" | "ARCHIVED"
                  )
                }
                className="mt-1 w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm"
              >
                <option value="ACTIVE">ACTIVE (Tampil ke Pelanggan)</option>
                <option value="DRAFT">DRAFT (Disimpan Pribadi)</option>
                <option value="INACTIVE">INACTIVE (Nonaktif)</option>
              </select>
            </div>

            <div className="flex items-end">
              <label className="flex w-full cursor-pointer items-center gap-2 rounded-xl border border-stone-200 bg-stone-50 px-3 py-2.5 font-semibold text-stone-800">
                <input
                  type="checkbox"
                  checked={isFeatured}
                  onChange={(e) => setIsFeatured(e.target.checked)}
                />
                Template Unggulan
              </label>
            </div>
          </div>

          <div>
            <label className="block font-semibold text-stone-700">
              Deskripsi Singkat
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Ceritakan nuansa dan keunggulan template ini..."
              className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="block font-semibold text-stone-700">
                Foto Thumbnail Katalog
              </label>
              {coverPhotoUrl && thumbnailUrl.trim() === coverPhotoUrl && (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                  <Check className="h-3 w-3" />
                  Sama dengan Foto Sampul
                </span>
              )}
            </div>
            <div className="mt-1.5 flex flex-wrap items-center gap-2">
              {thumbnailUrl.trim() && (
                <img
                  src={withTemplateAssetVersion(thumbnailUrl.trim())}
                  alt="Pratinjau thumbnail katalog"
                  className="h-12 w-10 shrink-0 rounded-lg border border-stone-200 object-cover"
                />
              )}
              <input
                type="text"
                value={thumbnailUrl}
                onChange={(e) => setThumbnailUrl(e.target.value)}
                placeholder="/api/media/... atau /images/templates/..."
                className="min-w-0 flex-1 rounded-xl border border-stone-300 px-3 py-2 font-mono text-xs"
              />
              <input
                ref={thumbRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleThumbUpload}
                className="hidden"
              />
              <button
                type="button"
                disabled={uploadingThumb}
                onClick={() => thumbRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-xl border border-stone-300 bg-stone-50 px-3.5 py-2 text-xs font-semibold text-stone-800 hover:bg-stone-100"
              >
                {uploadingThumb ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <ImagePlus className="h-3.5 w-3.5" />
                )}
                Upload Foto
              </button>
              {onSyncThumbnailFromCover && (
                <button
                  type="button"
                  disabled={
                    !coverPhotoUrl || thumbnailUrl.trim() === coverPhotoUrl
                  }
                  onClick={onSyncThumbnailFromCover}
                  title={
                    coverPhotoUrl
                      ? "Gunakan Foto Sampul template sebagai thumbnail katalog"
                      : "Belum ada Foto Sampul yang terisi"
                  }
                  className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs font-semibold text-amber-900 transition hover:bg-amber-100 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Copy className="h-3.5 w-3.5" />
                  Samakan dengan Foto Sampul
                </button>
              )}
            </div>
            <p className="mt-1.5 text-[11px] text-stone-500">
              Setelah disamakan atau diunggah, klik <strong>Simpan</strong> di kanan atas agar perubahan langsung tampil di katalog web.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
