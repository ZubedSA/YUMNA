"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  CheckCircle2,
  Code2,
  Copy,
  Download,
  ExternalLink,
  Eye,
  FlaskConical,
  GitBranch,
  History,
  ImagePlus,
  Layers,
  Loader2,
  MailOpen,
  Monitor,
  Palette,
  PencilLine,
  Plus,
  RotateCcw,
  Save,
  Settings,
  Smartphone,
  Sparkles,
  Tablet,
  Trash2,
  Upload,
  Wrench,
} from "lucide-react";
import type { FieldType } from "@prisma/client";
import { cn } from "@/lib/utils";
import { getAllFieldTypes } from "@/modules/templates/field-registry";
import { withTemplateAssetVersion } from "@/modules/templates/asset-version";
import { getAllRegisteredSections } from "@/modules/templates/section-registry";
import { buildCompleteStarterSection } from "@/modules/templates/theme-presets";
import {
  buildInitialInvitationData,
  buildInitialSectionStates,
} from "@/modules/templates/mapper";
import { uploadImageToNeon } from "@/modules/templates/upload-client";
import { resolveTemplateCoverPhotoUrl } from "@/modules/templates/section-backgrounds";
import { TemplateRenderer } from "@/modules/templates/components/template-renderer";
import { DynamicForm } from "@/modules/templates/components/dynamic-form";
import { SectionStyleEditor } from "@/components/admin/section-style-editor";
import { TemplateFieldEditor } from "@/components/admin/template-field-editor";
import { TemplateSimpleEditor } from "@/components/admin/template-simple-editor";
import type {
  FieldValue,
  InvitationDataMap,
  SectionComponentKey,
  TemplateFieldDefinition,
  TemplateFontChoice,
  TemplateSectionDefinition,
  TemplateThemeConfig,
  TemplateVersionSchema,
} from "@/modules/templates/types";

interface BuilderVersionItem {
  id: string;
  version: string;
  versionNumber: number;
  status?: "DRAFT" | "PUBLISHED" | "DEPRECATED";
  changelog: string | null;
  designConfig: TemplateThemeConfig;
  sections: TemplateSectionDefinition[];
}

interface TemplateBuilderClientProps {
  template: {
    id: string;
    name: string;
    slug: string;
    categoryId: string;
    categoryName: string;
    categorySlug: string;
    basePrice: number;
    description: string;
    thumbnailUrl: string;
    isFeatured: boolean;
    status: "DRAFT" | "ACTIVE" | "INACTIVE" | "ARCHIVED";
  };
  categories: Array<{ id: string; name: string; slug: string }>;
  versions: BuilderVersionItem[];
}

const DEFAULT_DESIGN: TemplateThemeConfig = {
  layoutPreset: "velvet_majesty",
  ornamentStyle: "royal",
  stageDarkColor: "#1b130f",
  backgroundColor: "#f6f0e6",
  surfaceColor: "#fffdf9",
  primaryColor: "#2d1e16",
  accentColor: "#c59b52",
  textColor: "#2b211b",
  fontStyle: "serif",
  headingFont: "cormorant",
  bodyFont: "jakarta",
  scriptFont: "great_vibes",
  fontScale: "normal",
  photoFrameStyle: "arch",
  cardStyle: "elevated",
  buttonStyle: "pill",
  coverKenBurns: true,
  showOrnaments: true,
  overlayOpacity: 55,
  animationPreset: "cinematic",
  customCss: "",
  allowCustomerColorChange: true,
  allowCustomerFontChange: true,
  allowCustomerBackgroundChange: true,
  allowCustomerSectionReorder: true,
};

function toSnakeKey(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "") || "item";
}

export function TemplateBuilderClient({
  template: initialTemplate,
  categories,
  versions: initialVersions,
}: TemplateBuilderClientProps) {
  const router = useRouter();
  const thumbRef = useRef<HTMLInputElement | null>(null);

  const [name, setName] = useState(initialTemplate.name);
  const [categoryId, setCategoryId] = useState(initialTemplate.categoryId);
  const [basePrice, setBasePrice] = useState(initialTemplate.basePrice);
  const [description, setDescription] = useState(initialTemplate.description);
  const [thumbnailUrl, setThumbnailUrl] = useState(initialTemplate.thumbnailUrl);
  const [isFeatured, setIsFeatured] = useState(initialTemplate.isFeatured);
  const [status, setStatus] = useState(initialTemplate.status);

  const [selectedVersionId, setSelectedVersionId] = useState(
    initialVersions[0]?.id ?? ""
  );
  const activeVersion =
    initialVersions.find((v) => v.id === selectedVersionId) ?? initialVersions[0];

  const [designConfig, setDesignConfig] = useState<TemplateThemeConfig>({
    ...DEFAULT_DESIGN,
    ...(activeVersion?.designConfig ?? {}),
  });
  const [sections, setSections] = useState<TemplateSectionDefinition[]>(
    activeVersion?.sections ?? []
  );
  const [changelog, setChangelog] = useState(activeVersion?.changelog ?? "");

  const [editorMode, setEditorMode] = useState<"simple" | "pro">("simple");
  const [activeTab, setActiveTab] = useState<
    "info" | "design" | "sections" | "json"
  >("sections");
  const [newSectionComponent, setNewSectionComponent] =
    useState<SectionComponentKey>("love_story");
  const [expandedSectionKey, setExpandedSectionKey] = useState<string | null>(
    activeVersion?.sections[0]?.sectionKey ?? null
  );

  const [uploadingThumb, setUploadingThumb] = useState(false);
  const [saving, setSaving] = useState(false);
  const [cloning, setCloning] = useState(false);
  const [rollingBack, setRollingBack] = useState(false);
  const [previewDevice, setPreviewDevice] = useState<
    "mobile" | "tablet" | "desktop"
  >("mobile");
  const [mobileView, setMobileView] = useState<"editor" | "preview">("editor");
  const [previewOpened, setPreviewOpened] = useState(true);
  const [previewReplayKey, setPreviewReplayKey] = useState(0);
  const [activePreviewSectionKey, setActivePreviewSectionKey] = useState<
    string | null
  >(null);
  const [testDataMode, setTestDataMode] = useState(false);
  const [testDataOverrides, setTestDataOverrides] = useState<InvitationDataMap>(
    {}
  );
  const importJsonRef = useRef<HTMLInputElement | null>(null);
  const previewScrollRef = useRef<HTMLDivElement | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  function handleFocusPreviewSection(sectionKey: string | null) {
    if (!sectionKey) return;
    setActivePreviewSectionKey(sectionKey);
    const targetSec = sections.find((s) => s.sectionKey === sectionKey);
    if (targetSec?.componentKey === "cover") {
      setPreviewOpened(false);
    } else {
      setPreviewOpened(true);
    }
  }

  useEffect(() => {
    if (!activePreviewSectionKey) return;
    if (
      mobileView !== "preview" &&
      typeof window !== "undefined" &&
      window.innerWidth < 1024
    ) {
      return;
    }
    const timer = window.setTimeout(() => {
      const container = previewScrollRef.current;
      if (!container) return;
      const target = container.querySelector<HTMLElement>(
        `[data-yumna-sec="${activePreviewSectionKey}"]`
      );
      if (target) {
        const containerRect = container.getBoundingClientRect();
        const targetRect = target.getBoundingClientRect();
        const nextTop =
          container.scrollTop + (targetRect.top - containerRect.top) - 12;
        container.scrollTo({ top: Math.max(0, nextTop), behavior: "smooth" });
      }
    }, 180);
    return () => window.clearTimeout(timer);
  }, [activePreviewSectionKey, mobileView, previewOpened, previewReplayKey]);

  const registeredSections = getAllRegisteredSections();
  const registeredFieldTypes = getAllFieldTypes();

  const allFieldKeys = useMemo(
    () =>
      sections.flatMap((s) => s.fields.map((f) => f.fieldKey)).filter(Boolean),
    [sections]
  );

  const selectedCategory =
    categories.find((c) => c.id === categoryId) ?? categories[0];

  const livePreviewSchema: TemplateVersionSchema = useMemo(
    () => ({
      templateId: initialTemplate.id,
      templateSlug: initialTemplate.slug,
      templateName: name || initialTemplate.name,
      categorySlug: selectedCategory?.slug ?? initialTemplate.categorySlug,
      categoryName: selectedCategory?.name ?? initialTemplate.categoryName,
      version: activeVersion?.version ?? "1.0.0",
      versionNumber: activeVersion?.versionNumber ?? 1,
      designConfig,
      sections,
    }),
    [
      initialTemplate.id,
      initialTemplate.slug,
      initialTemplate.name,
      initialTemplate.categorySlug,
      initialTemplate.categoryName,
      name,
      selectedCategory,
      activeVersion,
      designConfig,
      sections,
    ]
  );

  const previewData = useMemo(
    () => ({
      ...buildInitialInvitationData(livePreviewSchema),
      ...testDataOverrides,
    }),
    [livePreviewSchema, testDataOverrides]
  );
  const previewSections = useMemo(
    () => buildInitialSectionStates(livePreviewSchema),
    [livePreviewSchema]
  );

  function handleSelectVersion(versionId: string) {
    const found = initialVersions.find((v) => v.id === versionId);
    if (!found) return;
    setSelectedVersionId(found.id);
    setDesignConfig({ ...DEFAULT_DESIGN, ...found.designConfig });
    setSections(found.sections);
    setChangelog(found.changelog ?? "");
    setExpandedSectionKey(found.sections[0]?.sectionKey ?? null);
  }

  const detectedCoverPhotoUrl = useMemo(
    () => resolveTemplateCoverPhotoUrl(sections),
    [sections]
  );

  function handleSyncThumbnailFromCover() {
    if (!detectedCoverPhotoUrl) {
      setError(
        "Belum ada Foto Sampul pada section template. Unggah foto sampul terlebih dahulu."
      );
      return;
    }
    setThumbnailUrl(detectedCoverPhotoUrl);
    setError(null);
    setFeedback(
      "Thumbnail katalog disamakan dengan Foto Sampul. Klik Simpan untuk menerapkan ke web."
    );
  }

  async function handleThumbUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setUploadingThumb(true);
    setError(null);
    try {
      const res = await uploadImageToNeon(file, "template_thumb");
      if (res.asset) setThumbnailUrl(res.asset.url);
      else setError(res.error ?? "Gagal mengunggah thumbnail.");
    } finally {
      setUploadingThumb(false);
    }
  }

  function handleAddSectionByComponent(componentKey: SectionComponentKey) {
    const nextSec = buildCompleteStarterSection(
      componentKey,
      sections.map((s) => s.sectionKey),
      sections.length * 10
    );
    setSections((prev) => [...prev, nextSec]);
    setExpandedSectionKey(nextSec.sectionKey);
  }

  function handleAddSection() {
    handleAddSectionByComponent(newSectionComponent);
  }

  function handleUpdateFieldDefault(
    sectionKey: string,
    fieldKey: string,
    value: FieldValue
  ) {
    setSections((prev) =>
      prev.map((sec) => {
        if (sec.sectionKey !== sectionKey) return sec;
        return {
          ...sec,
          fields: sec.fields.map((f) =>
            f.fieldKey === fieldKey ? { ...f, defaultValue: value } : f
          ),
        };
      })
    );
  }

  function handleMoveSection(index: number, direction: "up" | "down") {
    const target = direction === "up" ? index - 1 : index + 1;
    if (target < 0 || target >= sections.length) return;
    setSections((prev) => {
      const copy = [...prev];
      const temp = copy[index];
      copy[index] = copy[target];
      copy[target] = temp;
      return copy.map((s, idx) => ({ ...s, sortOrder: idx * 10 }));
    });
  }

  function handleRemoveSection(sectionKey: string) {
    setSections((prev) => prev.filter((s) => s.sectionKey !== sectionKey));
  }

  function handleUpdateSection(
    sectionKey: string,
    patch: Partial<TemplateSectionDefinition>
  ) {
    setSections((prev) =>
      prev.map((s) => (s.sectionKey === sectionKey ? { ...s, ...patch } : s))
    );
  }

  function handleAddField(sectionKey: string) {
    setSections((prev) =>
      prev.map((sec) => {
        if (sec.sectionKey !== sectionKey) return sec;
        const idx = sec.fields.length + 1;
        const nextField: TemplateFieldDefinition = {
          fieldKey: `${toSnakeKey(sec.sectionKey)}_field_${idx}`,
          label: `Field Baru ${idx}`,
          type: "TEXT",
          placeholder: "",
          isRequired: false,
          defaultValue: "",
          sortOrder: idx,
        };
        return { ...sec, fields: [...sec.fields, nextField] };
      })
    );
  }

  function handleUpdateField(
    sectionKey: string,
    fieldIndex: number,
    patch: Partial<TemplateFieldDefinition>
  ) {
    setSections((prev) =>
      prev.map((sec) => {
        if (sec.sectionKey !== sectionKey) return sec;
        const nextFields = sec.fields.map((f, idx) =>
          idx === fieldIndex ? { ...f, ...patch } : f
        );
        return { ...sec, fields: nextFields };
      })
    );
  }

  function handleRemoveField(sectionKey: string, fieldIndex: number) {
    setSections((prev) =>
      prev.map((sec) => {
        if (sec.sectionKey !== sectionKey) return sec;
        return {
          ...sec,
          fields: sec.fields.filter((_, idx) => idx !== fieldIndex),
        };
      })
    );
  }

  async function handleCloneTemplate() {
    setCloning(true);
    setError(null);
    setFeedback(null);
    try {
      const res = await fetch(
        `/api/admin/templates/${initialTemplate.id}/clone`,
        { method: "POST" }
      );
      const data = (await res.json()) as {
        error?: string;
        template?: { id: string };
      };
      if (!res.ok || !data.template) {
        setError(data.error ?? "Gagal menduplikasi template.");
      } else {
        router.push(`/admin/templates/${data.template.id}`);
      }
    } catch {
      setError("Koneksi gagal saat menduplikasi template.");
    } finally {
      setCloning(false);
    }
  }

  async function handleActivateSelectedVersion() {
    if (!selectedVersionId) return;
    setRollingBack(true);
    setError(null);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/templates/${initialTemplate.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "activate_version",
          versionId: selectedVersionId,
        }),
      });
      const payload = (await res.json()) as { error?: string; message?: string };
      if (!res.ok) {
        setError(payload.error ?? "Gagal mengaktifkan versi.");
      } else {
        setFeedback(payload.message ?? "Versi berhasil diaktifkan.");
        router.refresh();
      }
    } catch {
      setError("Koneksi gagal saat mengaktifkan versi.");
    } finally {
      setRollingBack(false);
    }
  }

  function handleExportJson() {
    const blob = new Blob([JSON.stringify(livePreviewSchema, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${initialTemplate.slug}-v${livePreviewSchema.version}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleImportJson(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as Partial<TemplateVersionSchema>;
        if (!parsed.designConfig || !Array.isArray(parsed.sections) || parsed.sections.length === 0) {
          setError("File JSON tidak valid: harus memiliki designConfig dan minimal 1 section.");
          return;
        }
        setDesignConfig({ ...DEFAULT_DESIGN, ...parsed.designConfig });
        setSections(parsed.sections);
        setExpandedSectionKey(parsed.sections[0]?.sectionKey ?? null);
        setFeedback(
          `Berhasil mengimpor ${parsed.sections.length} section dari JSON. Klik "Simpan Versi Ini" untuk menyimpan ke database.`
        );
        setError(null);
      } catch {
        setError("Gagal membaca file JSON. Pastikan format JSON valid.");
      }
    };
    reader.readAsText(file);
  }

  async function handleSave(createNewVersion: boolean) {
    setSaving(true);
    setFeedback(null);
    setError(null);

    try {
      const res = await fetch(`/api/admin/templates/${initialTemplate.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          categoryId,
          basePrice,
          description,
          thumbnailUrl: thumbnailUrl || null,
          isFeatured,
          status,
          versionId: selectedVersionId || undefined,
          createNewVersion,
          changelog,
          designConfig,
          sections: sections.map((sec, sIdx) => ({
            sectionKey: toSnakeKey(sec.sectionKey),
            componentKey: sec.componentKey,
            label: sec.label,
            description: sec.description ?? "",
            isRequired: sec.isRequired,
            isDefaultVisible: sec.isDefaultVisible,
            isReorderable: sec.isReorderable,
            allowCustomerHide: sec.allowCustomerHide ?? !sec.isRequired,
            styleConfig: sec.styleConfig ?? null,
            sortOrder: sIdx * 10,
            fields: sec.fields.map((f, fIdx) => ({
              fieldKey: toSnakeKey(f.fieldKey),
              label: f.label,
              type: f.type,
              placeholder: f.placeholder ?? "",
              helpText: f.helpText ?? "",
              isRequired: f.isRequired,
              isCustomerEditable: f.isCustomerEditable ?? true,
              defaultValue: f.defaultValue,
              options: f.options ?? null,
              subFields: f.subFields ?? null,
              validationRules: f.validationRules ?? null,
              displayCondition: f.displayCondition ?? null,
              fieldGroup: f.fieldGroup ?? null,
              sortOrder: fIdx + 1,
            })),
          })),
        }),
      });

      const rawText = await res.text();
      let payload: { error?: string; message?: string } = {};
      if (rawText) {
        try {
          payload = JSON.parse(rawText) as { error?: string; message?: string };
        } catch {
          payload = {};
        }
      }
      if (!res.ok) {
        setError(
          payload.error ??
            `Gagal menyimpan konfigurasi template (HTTP ${res.status}).`
        );
      } else {
        setFeedback(payload.message ?? "Template berhasil disimpan.");
        router.refresh();
      }
    } catch {
      setError("Koneksi internet terputus saat menyimpan template. Coba lagi.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-5 pb-24 lg:pb-0">
      {/* Top Action Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/templates"
            className="inline-flex items-center gap-1 rounded-lg border border-stone-200 px-3 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-50"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Daftar Template
          </Link>
          <div>
            <h1 className="font-display text-xl font-bold text-stone-900">
              Builder: {name}
            </h1>
            <p className="font-mono text-[11px] text-stone-500">
              /{initialTemplate.slug} &middot; {sections.length} section
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Simple vs Pro Mode Toggle */}
          <div className="inline-flex rounded-xl border border-stone-200 bg-stone-100 p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setEditorMode("simple")}
              className={cn(
                "inline-flex items-center gap-1 rounded-lg px-3 py-1.5 font-semibold transition",
                editorMode === "simple"
                  ? "bg-white text-stone-900 shadow-xs"
                  : "text-stone-500 hover:text-stone-800"
              )}
            >
              <Sparkles className="h-3.5 w-3.5 text-amber-600" />
              Mode Simpel
            </button>
            <button
              type="button"
              onClick={() => setEditorMode("pro")}
              className={cn(
                "inline-flex items-center gap-1 rounded-lg px-3 py-1.5 font-semibold transition",
                editorMode === "pro"
                  ? "bg-stone-900 text-amber-100 shadow-xs"
                  : "text-stone-500 hover:text-stone-800"
              )}
            >
              <Wrench className="h-3.5 w-3.5" />
              Mode Pro
            </button>
          </div>

          {editorMode === "pro" && initialVersions.length > 0 && (
            <select
              value={selectedVersionId}
              onChange={(e) => handleSelectVersion(e.target.value)}
              className="rounded-lg border border-stone-300 bg-stone-50 px-2.5 py-1.5 font-mono text-xs"
            >
              {initialVersions.map((v) => (
                <option key={v.id} value={v.id}>
                  v{v.version} (#{v.versionNumber})
                  {v.status ? ` · ${v.status}` : ""}
                </option>
              ))}
            </select>
          )}

          {editorMode === "pro" &&
            initialVersions.length > 1 &&
            selectedVersionId !== initialVersions[0]?.id && (
              <button
                type="button"
                disabled={rollingBack}
                onClick={handleActivateSelectedVersion}
                className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-300 bg-indigo-50 px-3 py-2 text-xs font-semibold text-indigo-900 hover:bg-indigo-100 disabled:opacity-60"
                title="Aktifkan kembali versi lama ini sebagai versi publikasi utama"
              >
                {rollingBack ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <History className="h-3.5 w-3.5" />
                )}
                Aktifkan Versi Ini
              </button>
            )}

          <button
            type="button"
            disabled={cloning}
            onClick={handleCloneTemplate}
            className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-50 disabled:opacity-60"
            title="Buat salinan template ini sebagai template baru"
          >
            {cloning ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
            Duplikat
          </button>

          <button
            type="button"
            disabled={saving}
            onClick={() => handleSave(false)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-stone-900 px-4 py-2 text-xs font-semibold text-amber-100 hover:bg-stone-800 disabled:opacity-60"
          >
            {saving ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Save className="h-3.5 w-3.5" />
            )}
            {editorMode === "simple" ? "Simpan Template" : "Simpan Versi Ini"}
          </button>

          {editorMode === "pro" && (
            <button
              type="button"
              disabled={saving}
              onClick={() => handleSave(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400 bg-amber-50 px-3.5 py-2 text-xs font-semibold text-amber-900 hover:bg-amber-100 disabled:opacity-60"
              title="Buat versi baru agar undangan lama tetap kompatibel"
            >
              <GitBranch className="h-3.5 w-3.5" />
              Terbitkan Versi Baru
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
          {error}
        </div>
      )}
      {feedback && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      {/* Main Split Builder + Live Preview */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Configuration Tabs (Simple Visual Mode vs Pro Mode) */}
        <section
          className={cn(
            "min-w-0 space-y-4 lg:col-span-7",
            mobileView !== "editor" && "hidden lg:block"
          )}
        >
          {editorMode === "simple" ? (
            <TemplateSimpleEditor
              name={name}
              setName={setName}
              categoryId={categoryId}
              setCategoryId={setCategoryId}
              categories={categories}
              basePrice={basePrice}
              setBasePrice={setBasePrice}
              description={description}
              setDescription={setDescription}
              thumbnailUrl={thumbnailUrl}
              setThumbnailUrl={setThumbnailUrl}
              coverPhotoUrl={detectedCoverPhotoUrl}
              onSyncThumbnailFromCover={handleSyncThumbnailFromCover}
              isFeatured={isFeatured}
              setIsFeatured={setIsFeatured}
              status={status}
              setStatus={setStatus}
              designConfig={designConfig}
              setDesignConfig={setDesignConfig}
              sections={sections}
              onAddSectionByComponent={handleAddSectionByComponent}
              onMoveSection={handleMoveSection}
              onRemoveSection={handleRemoveSection}
              onUpdateSection={handleUpdateSection}
              onUpdateFieldDefault={handleUpdateFieldDefault}
              onActiveSectionChange={handleFocusPreviewSection}
            />
          ) : (
            <>
              <div className="grid grid-cols-4 gap-1 rounded-xl border border-stone-200 bg-white p-1">
            {[
              { key: "sections", label: "Section & Field", icon: Layers },
              { key: "design", label: "Desain & Tema", icon: Palette },
              { key: "info", label: "Info & Harga", icon: Settings },
              { key: "json", label: "JSON Schema", icon: Code2 },
            ].map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                type="button"
                onClick={() =>
                  setActiveTab(key as "info" | "design" | "sections" | "json")
                }
                className={cn(
                  "inline-flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition",
                  activeTab === key
                    ? "bg-stone-900 text-white"
                    : "text-stone-600 hover:bg-stone-50"
                )}
              >
                <Icon className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{label}</span>
              </button>
            ))}
          </div>

          {/* TAB 1: INFO & HARGA */}
          {activeTab === "info" && (
            <div className="space-y-4 rounded-2xl border border-stone-200 bg-white p-6 text-xs">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block font-semibold text-stone-700">
                    Nama Template
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-stone-700">
                    Kategori Acara
                  </label>
                  <select
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm"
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
                  <div className="mt-1 rounded-lg border border-amber-200 bg-amber-50/70 px-3 py-2 text-[11px] leading-snug text-amber-900">
                    Mengikuti harga <strong>Paket</strong> aktif.{" "}
                    <a href="/admin/packages" className="font-bold underline">
                      Atur Paket
                    </a>
                  </div>
                </div>
                <div>
                  <label className="block font-semibold text-stone-700">
                    Status Katalog
                  </label>
                  <select
                    value={status}
                    onChange={(e) =>
                      setStatus(
                        e.target.value as
                          | "DRAFT"
                          | "ACTIVE"
                          | "INACTIVE"
                          | "ARCHIVED"
                      )
                    }
                    className="mt-1 w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm"
                  >
                    <option value="ACTIVE">ACTIVE</option>
                    <option value="DRAFT">DRAFT</option>
                    <option value="INACTIVE">INACTIVE</option>
                  </select>
                </div>
                <div className="flex items-end">
                  <label className="flex w-full cursor-pointer items-center gap-2 rounded-lg border border-stone-200 bg-stone-50 px-3 py-2.5 font-semibold">
                    <input
                      type="checkbox"
                      checked={isFeatured}
                      onChange={(e) => setIsFeatured(e.target.checked)}
                      className="h-4 w-4 accent-stone-900"
                    />
                    Template Unggulan
                  </label>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-stone-700">
                  Deskripsi Template
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="block font-semibold text-stone-700">
                    Thumbnail Katalog (Neon)
                  </label>
                  {detectedCoverPhotoUrl &&
                    thumbnailUrl.trim() === detectedCoverPhotoUrl && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                        <CheckCircle2 className="h-3 w-3" />
                        Sama dengan Foto Sampul
                      </span>
                    )}
                </div>
                <input
                  ref={thumbRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={handleThumbUpload}
                />
                <div className="mt-1.5 flex flex-wrap items-center gap-2">
                  {thumbnailUrl.trim() && (
                    <img
                      src={withTemplateAssetVersion(thumbnailUrl.trim())}
                      alt="Pratinjau thumbnail katalog"
                      className="h-12 w-10 shrink-0 rounded-md border border-stone-200 object-cover"
                    />
                  )}
                  <button
                    type="button"
                    disabled={uploadingThumb}
                    onClick={() => thumbRef.current?.click()}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-stone-50 px-3 py-2 font-semibold"
                  >
                    {uploadingThumb ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <ImagePlus className="h-3.5 w-3.5 text-amber-700" />
                    )}
                    Upload Thumbnail
                  </button>
                  <button
                    type="button"
                    disabled={
                      !detectedCoverPhotoUrl ||
                      thumbnailUrl.trim() === detectedCoverPhotoUrl
                    }
                    onClick={handleSyncThumbnailFromCover}
                    title={
                      detectedCoverPhotoUrl
                        ? "Gunakan Foto Sampul template sebagai thumbnail katalog"
                        : "Belum ada Foto Sampul yang terisi"
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 font-semibold text-amber-900 transition hover:bg-amber-100 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    Samakan dengan Foto Sampul
                  </button>
                  <input
                    type="text"
                    value={thumbnailUrl}
                    onChange={(e) => setThumbnailUrl(e.target.value)}
                    placeholder="/images/templates/... atau /api/media/..."
                    className="min-w-[200px] flex-1 rounded-lg border border-stone-300 px-3 py-2"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-stone-700">
                  Catatan Versi (Changelog)
                </label>
                <input
                  type="text"
                  value={changelog}
                  onChange={(e) => setChangelog(e.target.value)}
                  placeholder="Mis. Menambahkan section Love Story & background opsional"
                  className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
                />
              </div>
            </div>
          )}

          {/* TAB 2: DESAIN & TEMA */}
          {activeTab === "design" && (
            <div className="space-y-5 rounded-2xl border border-stone-200 bg-white p-6 text-xs">
              <div>
                <p className="font-semibold text-stone-700">
                  Preset Arsitektur Sinematik
                </p>
                <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {(
                    [
                      { key: "velvet_majesty", label: "Royal Velvet & Arch" },
                      { key: "botanical_couture", label: "Glasshouse Botanical" },
                      { key: "editorial_noir", label: "Vogue Editorial Noir" },
                      { key: "celestial_soiree", label: "Celestial Soirée" },
                      { key: "serene_sanctuary", label: "Andalusian Sanctuary" },
                      { key: "atelier_silk", label: "Haute Atelier Silk (Baru)" },
                    ] as const
                  ).map((p) => (
                    <button
                      key={p.key}
                      type="button"
                      onClick={() =>
                        setDesignConfig((prev) => ({
                          ...prev,
                          layoutPreset: p.key,
                        }))
                      }
                      className={cn(
                        "rounded-lg border px-3 py-2 text-left font-semibold",
                        designConfig.layoutPreset === p.key
                          ? "border-stone-900 bg-stone-900 text-white"
                          : "border-stone-300 bg-white text-stone-700"
                      )}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block font-semibold text-stone-700">
                    Ornamen Sudut
                  </label>
                  <select
                    value={designConfig.ornamentStyle ?? "royal"}
                    onChange={(e) =>
                      setDesignConfig((prev) => ({
                        ...prev,
                        ornamentStyle: e.target.value as
                          | "royal"
                          | "botanical"
                          | "arch"
                          | "minimal",
                      }))
                    }
                    className="mt-1 w-full rounded-lg border border-stone-300 bg-white px-3 py-2"
                  >
                    <option value="royal">Royal Filigree</option>
                    <option value="botanical">Botanical Olive</option>
                    <option value="arch">Geometric Arch</option>
                    <option value="minimal">Minimalist</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-stone-700">
                    Tipografi Utama
                  </label>
                  <select
                    value={designConfig.fontStyle}
                    onChange={(e) =>
                      setDesignConfig((prev) => ({
                        ...prev,
                        fontStyle: e.target.value as "sans" | "serif",
                      }))
                    }
                    className="mt-1 w-full rounded-lg border border-stone-300 bg-white px-3 py-2"
                  >
                    <option value="serif">Serif &amp; Kaligrafi</option>
                    <option value="sans">Modern Sans</option>
                  </select>
                </div>
              </div>

              <div className="grid gap-3 border-t border-stone-200 pt-4 sm:grid-cols-3">
                {(
                  [
                    { key: "stageDarkColor", label: "Panggung Gelap" },
                    { key: "backgroundColor", label: "Kanvas Terang" },
                    { key: "surfaceColor", label: "Surface Kartu" },
                    { key: "primaryColor", label: "Warna Utama" },
                    { key: "accentColor", label: "Aksen Emas/Foil" },
                    { key: "textColor", label: "Warna Teks" },
                  ] as const
                ).map(({ key, label }) => (
                  <div key={key}>
                    <label className="block font-medium text-stone-600">
                      {label}
                    </label>
                    <div className="mt-1 flex items-center gap-2">
                      <input
                        type="color"
                        value={designConfig[key] ?? "#1b130f"}
                        onChange={(e) =>
                          setDesignConfig((prev) => ({
                            ...prev,
                            [key]: e.target.value,
                          }))
                        }
                        className="h-8 w-10 rounded border border-stone-300 bg-white p-0.5"
                      />
                      <span className="font-mono text-[11px] text-stone-600">
                        {designConfig[key] ?? "#1b130f"}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Tipografi Terpisah */}
              <div className="space-y-3 border-t border-stone-200 pt-4">
                <p className="font-semibold text-stone-800">
                  Tipografi Independen &amp; Skala Teks
                </p>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {(
                    [
                      { key: "headingFont", label: "Font Judul" },
                      { key: "bodyFont", label: "Font Isi" },
                      { key: "scriptFont", label: "Font Kaligrafi" },
                    ] as const
                  ).map(({ key, label }) => (
                    <div key={key}>
                      <label className="block font-medium text-stone-600">
                        {label}
                      </label>
                      <select
                        value={designConfig[key] ?? "cormorant"}
                        onChange={(e) =>
                          setDesignConfig((prev) => ({
                            ...prev,
                            [key]: e.target.value as TemplateFontChoice,
                          }))
                        }
                        className="mt-1 w-full rounded-lg border border-stone-300 bg-white px-2.5 py-1.5"
                      >
                        <option value="cormorant">Cormorant Garamond</option>
                        <option value="jakarta">Plus Jakarta Sans</option>
                        <option value="great_vibes">Great Vibes Script</option>
                        <option value="amiri">Amiri Classic</option>
                        <option value="serif">System Serif</option>
                        <option value="sans">System Sans</option>
                      </select>
                    </div>
                  ))}

                  <div>
                    <label className="block font-medium text-stone-600">
                      Skala Ukuran Teks
                    </label>
                    <select
                      value={designConfig.fontScale ?? "normal"}
                      onChange={(e) =>
                        setDesignConfig((prev) => ({
                          ...prev,
                          fontScale: e.target.value as
                            | "compact"
                            | "normal"
                            | "editorial",
                        }))
                      }
                      className="mt-1 w-full rounded-lg border border-stone-300 bg-white px-2.5 py-1.5"
                    >
                      <option value="compact">Ringkas (Compact)</option>
                      <option value="normal">Standar</option>
                      <option value="editorial">Besar (Editorial)</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Bentuk, Frame, Kartu, Tombol & Animasi */}
              <div className="space-y-3 border-t border-stone-200 pt-4">
                <p className="font-semibold text-stone-800">
                  Bentuk Bingkai, Kartu, Tombol &amp; Atmosfer
                </p>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <div>
                    <label className="block font-medium text-stone-600">
                      Bingkai Foto
                    </label>
                    <select
                      value={designConfig.photoFrameStyle ?? "arch"}
                      onChange={(e) =>
                        setDesignConfig((prev) => ({
                          ...prev,
                          photoFrameStyle: e.target.value as
                            | "arch"
                            | "oval"
                            | "rounded"
                            | "editorial",
                        }))
                      }
                      className="mt-1 w-full rounded-lg border border-stone-300 bg-white px-2.5 py-1.5"
                    >
                      <option value="arch">Arch / Lengkungan</option>
                      <option value="oval">Oval / Lingkaran</option>
                      <option value="rounded">Rounded Lembut</option>
                      <option value="editorial">Kotak Editorial</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-medium text-stone-600">
                      Gaya Kartu
                    </label>
                    <select
                      value={designConfig.cardStyle ?? "elevated"}
                      onChange={(e) =>
                        setDesignConfig((prev) => ({
                          ...prev,
                          cardStyle: e.target.value as
                            | "elevated"
                            | "bordered"
                            | "glass"
                            | "minimal",
                        }))
                      }
                      className="mt-1 w-full rounded-lg border border-stone-300 bg-white px-2.5 py-1.5"
                    >
                      <option value="elevated">Elevated Mewah</option>
                      <option value="bordered">Bordered Klasik</option>
                      <option value="glass">Glassmorphism</option>
                      <option value="minimal">Minimalist</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-medium text-stone-600">
                      Gaya Tombol CTA
                    </label>
                    <select
                      value={designConfig.buttonStyle ?? "pill"}
                      onChange={(e) =>
                        setDesignConfig((prev) => ({
                          ...prev,
                          buttonStyle: e.target.value as
                            | "pill"
                            | "sharp"
                            | "outline"
                            | "gold_gradient",
                        }))
                      }
                      className="mt-1 w-full rounded-lg border border-stone-300 bg-white px-2.5 py-1.5"
                    >
                      <option value="pill">Pill Klasik</option>
                      <option value="gold_gradient">Gold Foil Gradient</option>
                      <option value="outline">Outline Transparan</option>
                      <option value="sharp">Kotak Tajam (Editorial)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-medium text-stone-600">
                      Preset Animasi
                    </label>
                    <select
                      value={designConfig.animationPreset ?? "cinematic"}
                      onChange={(e) =>
                        setDesignConfig((prev) => ({
                          ...prev,
                          animationPreset: e.target.value as
                            | "cinematic"
                            | "gentle"
                            | "none",
                        }))
                      }
                      className="mt-1 w-full rounded-lg border border-stone-300 bg-white px-2.5 py-1.5"
                    >
                      <option value="cinematic">Sinematik Penuh</option>
                      <option value="gentle">Halus</option>
                      <option value="none">Tanpa Animasi</option>
                    </select>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-5 pt-1">
                  <label className="flex items-center gap-2 font-medium text-stone-700">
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
                    Efek Ken Burns di Cover
                  </label>
                  <label className="flex items-center gap-2 font-medium text-stone-700">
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
                    Tampilkan Ornamen Dekoratif
                  </label>
                  <label className="flex items-center gap-2 font-medium text-stone-700">
                    <span>Gelap Overlay Cover: {designConfig.overlayOpacity ?? 55}%</span>
                    <input
                      type="range"
                      min={15}
                      max={85}
                      step={5}
                      value={designConfig.overlayOpacity ?? 55}
                      onChange={(e) =>
                        setDesignConfig((prev) => ({
                          ...prev,
                          overlayOpacity: Number(e.target.value),
                        }))
                      }
                      className="w-24 accent-stone-900"
                    />
                  </label>
                </div>
              </div>

              <div className="grid gap-3 border-t border-stone-200 pt-4 sm:grid-cols-2">
                <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-stone-200 bg-stone-50 p-3 font-medium">
                  <input
                    type="checkbox"
                    checked={designConfig.allowCustomerColorChange ?? true}
                    onChange={(e) =>
                      setDesignConfig((prev) => ({
                        ...prev,
                        allowCustomerColorChange: e.target.checked,
                      }))
                    }
                    className="h-4 w-4 accent-stone-900"
                  />
                  Izinkan pelanggan ubah warna
                </label>
                <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-stone-200 bg-stone-50 p-3 font-medium">
                  <input
                    type="checkbox"
                    checked={designConfig.allowCustomerFontChange ?? true}
                    onChange={(e) =>
                      setDesignConfig((prev) => ({
                        ...prev,
                        allowCustomerFontChange: e.target.checked,
                      }))
                    }
                    className="h-4 w-4 accent-stone-900"
                  />
                  Izinkan pelanggan ubah font
                </label>
                <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-stone-200 bg-stone-50 p-3 font-medium">
                  <input
                    type="checkbox"
                    checked={designConfig.allowCustomerBackgroundChange ?? true}
                    onChange={(e) =>
                      setDesignConfig((prev) => ({
                        ...prev,
                        allowCustomerBackgroundChange: e.target.checked,
                      }))
                    }
                    className="h-4 w-4 accent-stone-900"
                  />
                  Izinkan pelanggan ganti background foto
                </label>
                <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-stone-200 bg-stone-50 p-3 font-medium">
                  <input
                    type="checkbox"
                    checked={designConfig.allowCustomerSectionReorder ?? true}
                    onChange={(e) =>
                      setDesignConfig((prev) => ({
                        ...prev,
                        allowCustomerSectionReorder: e.target.checked,
                      }))
                    }
                    className="h-4 w-4 accent-stone-900"
                  />
                  Izinkan pelanggan atur urutan section
                </label>
              </div>

              {/* Scoped Custom CSS */}
              <div className="border-t border-stone-200 pt-4">
                <label className="block font-semibold text-stone-800">
                  Custom CSS Lanjutan (Opsional · Scoped ke{" "}
                  <code className="font-mono text-amber-800">.yumna-template-root</code>)
                </label>
                <p className="mt-0.5 text-[11px] text-stone-500">
                  Gunakan selector di dalam <code className="font-mono">.yumna-template-root</code> untuk styling khusus tanpa memengaruhi UI admin/studio.
                </p>
                <textarea
                  rows={4}
                  value={designConfig.customCss ?? ""}
                  onChange={(e) =>
                    setDesignConfig((prev) => ({
                      ...prev,
                      customCss: e.target.value,
                    }))
                  }
                  placeholder={`.yumna-template-root h2 {\n  letter-spacing: 0.04em;\n}`}
                  className="mt-2 w-full rounded-xl border border-stone-300 bg-stone-950 p-3 font-mono text-[11px] text-amber-200 placeholder:text-stone-500"
                />
              </div>
            </div>
          )}

          {/* TAB 3: SECTION & FIELD BUILDER */}
          {activeTab === "sections" && (
            <div className="space-y-4">
              {/* Add Section Bar */}
              <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-stone-200 bg-white p-4">
                <select
                  value={newSectionComponent}
                  onChange={(e) =>
                    setNewSectionComponent(e.target.value as SectionComponentKey)
                  }
                  className="flex-1 rounded-lg border border-stone-300 bg-stone-50 px-3 py-2 text-xs font-medium"
                >
                  {registeredSections.map((sec) => (
                    <option key={sec.componentKey} value={sec.componentKey}>
                      {sec.label} ({sec.componentKey})
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={handleAddSection}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-stone-900 px-3.5 py-2 text-xs font-semibold text-amber-100 hover:bg-stone-800"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Tambah Section
                </button>
              </div>

              {/* Section Cards */}
              {sections.map((sec, sIdx) => {
                const isOpen = expandedSectionKey === sec.sectionKey;
                return (
                  <div
                    key={sec.sectionKey}
                    className="overflow-hidden rounded-2xl border border-stone-200 bg-white"
                  >
                    <div className="flex items-center justify-between gap-2 bg-stone-50 px-4 py-3">
                      <button
                        type="button"
                        onClick={() => {
                          const nextKey = isOpen ? null : sec.sectionKey;
                          setExpandedSectionKey(nextKey);
                          if (nextKey) handleFocusPreviewSection(nextKey);
                        }}
                        className="flex-1 text-left"
                      >
                        <p className="text-xs font-bold text-stone-900">
                          {sIdx + 1}. {sec.label}{" "}
                          <span className="ml-1 font-mono font-normal text-stone-500">
                            ({sec.componentKey})
                          </span>
                        </p>
                        <p className="text-[11px] text-stone-500">
                          {sec.fields.length} field &middot;{" "}
                          {sec.isRequired ? "Wajib" : "Opsional"}
                        </p>
                      </button>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          disabled={sIdx === 0}
                          onClick={() => handleMoveSection(sIdx, "up")}
                          className="rounded p-1 text-stone-500 hover:bg-stone-200 disabled:opacity-30"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={sIdx === sections.length - 1}
                          onClick={() => handleMoveSection(sIdx, "down")}
                          className="rounded p-1 text-stone-500 hover:bg-stone-200 disabled:opacity-30"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRemoveSection(sec.sectionKey)}
                          className="rounded p-1 text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    {isOpen && (
                      <div className="space-y-4 border-t border-stone-200 p-4 text-xs">
                        <div className="grid gap-3 sm:grid-cols-2">
                          <div>
                            <label className="block font-medium text-stone-600">
                              Label Section
                            </label>
                            <input
                              type="text"
                              value={sec.label}
                              onChange={(e) =>
                                handleUpdateSection(sec.sectionKey, {
                                  label: e.target.value,
                                })
                              }
                              className="mt-1 w-full rounded-lg border border-stone-300 px-2.5 py-1.5"
                            />
                          </div>
                          <div>
                            <label className="block font-medium text-stone-600">
                              Section Key
                            </label>
                            <input
                              type="text"
                              disabled
                              value={sec.sectionKey}
                              className="mt-1 w-full rounded-lg border border-stone-200 bg-stone-100 px-2.5 py-1.5 font-mono text-stone-500"
                            />
                          </div>
                        </div>

                        <div className="flex flex-wrap gap-4">
                          <label className="flex items-center gap-1.5">
                            <input
                              type="checkbox"
                              checked={sec.isRequired}
                              onChange={(e) =>
                                handleUpdateSection(sec.sectionKey, {
                                  isRequired: e.target.checked,
                                })
                              }
                            />
                            Wajib
                          </label>
                          <label className="flex items-center gap-1.5">
                            <input
                              type="checkbox"
                              checked={sec.isDefaultVisible}
                              onChange={(e) =>
                                handleUpdateSection(sec.sectionKey, {
                                  isDefaultVisible: e.target.checked,
                                })
                              }
                            />
                            Tampil Default
                          </label>
                          <label className="flex items-center gap-1.5">
                            <input
                              type="checkbox"
                              checked={sec.isReorderable}
                              onChange={(e) =>
                                handleUpdateSection(sec.sectionKey, {
                                  isReorderable: e.target.checked,
                                })
                              }
                            />
                            Bisa Diurutkan
                          </label>
                          <label className="flex items-center gap-1.5">
                            <input
                              type="checkbox"
                              checked={sec.allowCustomerHide ?? !sec.isRequired}
                              disabled={sec.isRequired}
                              onChange={(e) =>
                                handleUpdateSection(sec.sectionKey, {
                                  allowCustomerHide: e.target.checked,
                                })
                              }
                            />
                            Pelanggan Boleh Sembunyikan
                          </label>
                        </div>

                        {/* Per-Section Styling & Background */}
                        <SectionStyleEditor
                          styleConfig={sec.styleConfig}
                          onChange={(nextStyle) =>
                            handleUpdateSection(sec.sectionKey, {
                              styleConfig: nextStyle,
                            })
                          }
                        />

                        {/* Fields List */}
                        <div className="space-y-2.5 border-t border-stone-200 pt-3">
                          <div className="flex items-center justify-between">
                            <p className="font-semibold text-stone-800">
                              Daftar Field ({sec.fields.length})
                            </p>
                            <button
                              type="button"
                              onClick={() => handleAddField(sec.sectionKey)}
                              className="inline-flex items-center gap-1 rounded-md border border-stone-300 bg-stone-50 px-2.5 py-1 text-[11px] font-semibold hover:bg-stone-100"
                            >
                              <Plus className="h-3 w-3" />
                              Tambah Field
                            </button>
                          </div>

                          {sec.fields.map((field, fIdx) => (
                            <TemplateFieldEditor
                              key={`${sec.sectionKey}-${fIdx}`}
                              field={field}
                              registeredFieldTypes={registeredFieldTypes}
                              allFieldKeys={allFieldKeys}
                              onChange={(patch) =>
                                handleUpdateField(sec.sectionKey, fIdx, patch)
                              }
                              onRemove={() =>
                                handleRemoveField(sec.sectionKey, fIdx)
                              }
                            />
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* TAB 4: JSON SCHEMA INSPECTOR + EXPORT / IMPORT */}
          {activeTab === "json" && (
            <div className="space-y-3 rounded-2xl border border-stone-800 bg-stone-950 p-5 text-stone-100">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-amber-400">
                  Validated TemplateVersionSchema JSON
                </p>
                <div className="flex items-center gap-2">
                  <input
                    ref={importJsonRef}
                    type="file"
                    accept="application/json,.json"
                    onChange={handleImportJson}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => importJsonRef.current?.click()}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-stone-700 bg-stone-900 px-3 py-1.5 text-[11px] font-semibold text-stone-200 hover:bg-stone-800"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    Import JSON
                  </button>
                  <button
                    type="button"
                    onClick={handleExportJson}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-amber-400 px-3 py-1.5 text-[11px] font-semibold text-stone-950 hover:bg-amber-300"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Export JSON
                  </button>
                </div>
              </div>
              <pre className="max-h-[60vh] overflow-auto text-[11px] leading-relaxed text-stone-300">
                {JSON.stringify(livePreviewSchema, null, 2)}
              </pre>
            </div>
          )}
            </>
          )}
        </section>

        {/* Right: Real-time TemplateRenderer Live Preview */}
        <aside
          className={cn(
            "min-w-0 lg:col-span-5",
            mobileView !== "preview" && "hidden lg:block"
          )}
        >
          <div className="space-y-2.5 lg:sticky lg:top-[116px]">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-stone-200 bg-white px-3 py-2 shadow-sm">
              {/* Sampul / Isi Quick Toggle */}
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => {
                    setActivePreviewSectionKey(null);
                    setPreviewOpened(false);
                    setPreviewReplayKey((k) => k + 1);
                    previewScrollRef.current?.scrollTo({
                      top: 0,
                      behavior: "smooth",
                    });
                  }}
                  className={cn(
                    "inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold transition",
                    !previewOpened
                      ? "bg-stone-900 text-amber-100"
                      : "text-stone-600 hover:bg-stone-100"
                  )}
                >
                  <MailOpen className="h-3 w-3" />
                  Sampul
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPreviewOpened(true);
                    setPreviewReplayKey((k) => k + 1);
                  }}
                  className={cn(
                    "inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold transition",
                    previewOpened
                      ? "bg-stone-900 text-amber-100"
                      : "text-stone-600 hover:bg-stone-100"
                  )}
                >
                  <Eye className="h-3 w-3" />
                  Isi
                </button>
              </div>

              {/* Device Switcher (wide desktop only) */}
              <div className="hidden items-center gap-1 xl:flex">
                {(
                  [
                    { key: "mobile", label: "HP", icon: Smartphone },
                    { key: "tablet", label: "Tablet", icon: Tablet },
                    { key: "desktop", label: "Lebar", icon: Monitor },
                  ] as const
                ).map(({ key, label, icon: Icon }) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setPreviewDevice(key)}
                    className={cn(
                      "inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold transition",
                      previewDevice === key
                        ? "bg-stone-900 text-white"
                        : "text-stone-600 hover:bg-stone-100"
                    )}
                  >
                    <Icon className="h-3 w-3" />
                    {label}
                  </button>
                ))}
              </div>

              {/* Quick Actions */}
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setPreviewReplayKey((k) => k + 1)}
                  title="Putar ulang animasi"
                  className="inline-flex items-center gap-1 rounded-lg border border-amber-300 bg-amber-50 px-2 py-1 text-[11px] font-semibold text-amber-900 transition hover:bg-amber-100"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span className="hidden sm:inline">Animasi</span>
                </button>
                <button
                  type="button"
                  onClick={() => setTestDataMode((prev) => !prev)}
                  className={cn(
                    "inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-semibold transition",
                    testDataMode
                      ? "border-amber-400 bg-amber-100 text-amber-950"
                      : "border-stone-200 bg-stone-50 text-stone-700 hover:bg-stone-100"
                  )}
                >
                  <FlaskConical className="h-3 w-3" />
                  <span className="hidden sm:inline">
                    {testDataMode ? "Tutup Tes" : "Tes Data"}
                  </span>
                </button>
                <Link
                  href={`/templates/${initialTemplate.slug}/demo`}
                  target="_blank"
                  rel="noopener noreferrer"
                  title="Buka demo layar penuh di tab baru"
                  className="inline-flex items-center gap-1 rounded-lg border border-stone-200 bg-white px-2 py-1 text-[11px] font-semibold text-stone-700 transition hover:bg-stone-100"
                >
                  <ExternalLink className="h-3 w-3" />
                  <span className="hidden sm:inline">Demo</span>
                </Link>
              </div>
            </div>

            {testDataMode && (
              <div className="max-h-[42vh] overflow-y-auto rounded-2xl border border-amber-200 bg-white p-4 shadow-sm">
                <div className="mb-3 flex items-center justify-between">
                  <p className="text-xs font-semibold text-amber-900">
                    Mode Uji Data Dummy (tidak mengubah default schema)
                  </p>
                  {Object.keys(testDataOverrides).length > 0 && (
                    <button
                      type="button"
                      onClick={() => setTestDataOverrides({})}
                      className="text-[11px] font-medium text-stone-500 hover:text-red-600"
                    >
                      Reset Uji
                    </button>
                  )}
                </div>
                <DynamicForm
                  schema={livePreviewSchema}
                  data={previewData}
                  sectionStates={previewSections}
                  errors={{}}
                  isAdminPreview
                  onFieldChange={(fieldKey: string, value: FieldValue) =>
                    setTestDataOverrides((prev) => ({
                      ...prev,
                      [fieldKey]: value,
                    }))
                  }
                  onToggleSection={() => {}}
                  onMoveSection={() => {}}
                />
              </div>
            )}

            <div
              className={cn(
                "mx-auto overflow-hidden rounded-3xl border border-stone-300 bg-white shadow-xl transition-all",
                previewDevice === "mobile"
                  ? "max-w-[390px]"
                  : previewDevice === "tablet"
                    ? "max-w-[540px]"
                    : "max-w-full"
              )}
            >
              <div className="flex items-center justify-between border-b border-stone-200 bg-stone-50 px-4 py-2.5 text-[11px] text-stone-500">
                <span className="font-semibold text-stone-800">
                  Live Builder Preview
                </span>
                <span className="font-mono">
                  {designConfig.layoutPreset ?? "velvet_majesty"}
                </span>
              </div>
              <div
                ref={previewScrollRef}
                className="max-h-[calc(100vh-220px)] overflow-y-auto scroll-smooth lg:max-h-[calc(100vh-230px)]"
              >
                <TemplateRenderer
                  key={`admin-preview-${previewOpened ? "open" : "cover"}-${previewReplayKey}`}
                  schema={livePreviewSchema}
                  data={previewData}
                  sectionStates={previewSections}
                  themeConfig={designConfig}
                  guestName="Bapak Fulan"
                  mode="studio"
                  initialOpened={previewOpened}
                />
              </div>
            </div>
          </div>
        </aside>
      </div>

      {/* Sticky Mobile Bottom Bar: 1-tap Edit <-> Preview + Simpan */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-stone-200 bg-white/95 px-3 py-2.5 shadow-[0_-8px_24px_rgba(0,0,0,0.08)] backdrop-blur-md lg:hidden">
        <div className="mx-auto flex max-w-lg items-center gap-2">
          <div className="grid flex-1 grid-cols-2 gap-1 rounded-xl bg-stone-100 p-1">
            <button
              type="button"
              onClick={() => setMobileView("editor")}
              className={cn(
                "inline-flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition",
                mobileView === "editor"
                  ? "bg-white text-stone-900 shadow-sm"
                  : "text-stone-600"
              )}
            >
              <PencilLine className="h-3.5 w-3.5" />
              Edit
            </button>
            <button
              type="button"
              onClick={() => setMobileView("preview")}
              className={cn(
                "inline-flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition",
                mobileView === "preview"
                  ? "bg-white text-stone-900 shadow-sm"
                  : "text-stone-600"
              )}
            >
              <Eye className="h-3.5 w-3.5" />
              Preview
            </button>
          </div>
          <button
            type="button"
            disabled={saving}
            onClick={() => handleSave(false)}
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-stone-900 px-4 py-2.5 text-xs font-semibold text-amber-100 shadow-sm transition hover:bg-stone-800 disabled:opacity-60"
          >
            {saving ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Save className="h-3.5 w-3.5" />
            )}
            Simpan
          </button>
        </div>
      </div>
    </div>
  );
}
