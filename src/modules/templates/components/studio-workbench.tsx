"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Cloud,
  Code2,
  Eye,
  ImagePlus,
  Layers,
  Link2,
  Loader2,
  Palette,
  RefreshCw,
  Save,
  Share2,
  ShieldAlert,
  Sliders,
  X,
} from "lucide-react";
import { cn, slugify } from "@/lib/utils";
import type { CustomerInvitationDetail } from "@/modules/invitations/repository";
import { getAllFieldTypes } from "../field-registry";
import { getAllRegisteredSections } from "../section-registry";
import {
  buildInitialInvitationData,
  buildInitialSectionStates,
  mapInvitationDataToTemplate,
} from "../mapper";
import { isValidMediaSource, validateInvitationData } from "../schema";
import { uploadImageToNeon } from "../upload-client";
import { DynamicForm } from "./dynamic-form";
import { TemplateRenderer } from "./template-renderer";
import type {
  FieldValue,
  InvitationDataMap,
  InvitationSectionState,
  TemplateThemeConfig,
  TemplateVersionSchema,
} from "../types";

interface StudioWorkbenchProps {
  templates: TemplateVersionSchema[];
  initialTemplateSlug?: string;
  initialInvitation?: CustomerInvitationDetail | null;
  isAuthenticated: boolean;
  userEmail?: string | null;
}

type SaveStatus = "idle" | "dirty" | "saving" | "saved" | "error" | "conflict";

export function StudioWorkbench({
  templates,
  initialTemplateSlug,
  initialInvitation,
  isAuthenticated,
  userEmail,
}: StudioWorkbenchProps) {
  const initialSchema =
    templates.find((t) => t.templateSlug === initialTemplateSlug) ?? templates[0];

  const [invitationId, setInvitationId] = useState<string | null>(
    initialInvitation?.id ?? null
  );
  const [activeSchema, setActiveSchema] =
    useState<TemplateVersionSchema>(initialSchema);

  const [data, setData] = useState<InvitationDataMap>(() => {
    const defaults = buildInitialInvitationData(initialSchema);
    return initialInvitation ? { ...defaults, ...initialInvitation.data } : defaults;
  });

  const [extraData, setExtraData] = useState<InvitationDataMap>(
    () => initialInvitation?.extraData ?? {}
  );

  const [sectionStates, setSectionStates] = useState<InvitationSectionState[]>(
    () =>
      initialInvitation && initialInvitation.sectionStates.length > 0
        ? initialInvitation.sectionStates
        : buildInitialSectionStates(initialSchema)
  );

  const [themeConfig, setThemeConfig] = useState<TemplateThemeConfig>(() => ({
    ...initialSchema.designConfig,
    ...(initialInvitation?.themeConfig ?? {}),
  }));

  const [invitationTitle, setInvitationTitle] = useState<string>(
    initialInvitation?.title ??
      ((typeof data.event_title === "string" && data.event_title) ||
        initialSchema.templateName)
  );
  const [invitationSlug, setInvitationSlug] = useState<string>(
    initialInvitation?.slug ??
      slugify(
        (typeof data.event_title === "string" && data.event_title) ||
          initialSchema.templateName
      )
  );
  const [seoTitle, setSeoTitle] = useState<string>(
    initialInvitation?.seoTitle ?? ""
  );
  const [seoDescription, setSeoDescription] = useState<string>(
    initialInvitation?.seoDescription ?? ""
  );
  const [seoImageUrl, setSeoImageUrl] = useState<string>(
    initialInvitation?.seoImageUrl ?? ""
  );
  const [uploadingOg, setUploadingOg] = useState(false);
  const [ogUploadError, setOgUploadError] = useState<string | null>(null);
  const ogInputRef = useRef<HTMLInputElement | null>(null);

  const [lastUpdatedAt, setLastUpdatedAt] = useState<string | null>(
    initialInvitation?.updatedAt ?? null
  );
  const [lastSavedLabel, setLastSavedLabel] = useState<string | null>(
    initialInvitation?.lastSavedAt
      ? new Date(initialInvitation.lastSavedAt).toLocaleTimeString("id-ID", {
          hour: "2-digit",
          minute: "2-digit",
        })
      : null
  );
  const [saveStatus, setSaveStatus] = useState<SaveStatus>(
    initialInvitation ? "saved" : "idle"
  );
  const [saveError, setSaveError] = useState<string | null>(null);

  const [guestName, setGuestName] = useState("Subaidi & Keluarga");
  const [leftTab, setLeftTab] = useState<"form" | "theme" | "registry">("form");
  const [mobileView, setMobileView] = useState<"editor" | "preview">("editor");
  const [switchNotice, setSwitchNotice] = useState<string | null>(null);
  const [validationChecked, setValidationChecked] = useState(false);

  const hasMountedRef = useRef(false);

  const visibleKeys = useMemo(
    () =>
      new Set(
        sectionStates.filter((s) => s.isVisible).map((s) => s.sectionKey)
      ),
    [sectionStates]
  );

  const errors = useMemo(
    () =>
      validationChecked
        ? validateInvitationData(activeSchema, data, visibleKeys)
        : {},
    [validationChecked, activeSchema, data, visibleKeys]
  );

  const errorCount = Object.keys(errors).length;

  const persistInvitation = useCallback(async () => {
    if (!isAuthenticated) return;

    setSaveStatus("saving");
    setSaveError(null);

    try {
      if (!invitationId) {
        const res = await fetch("/api/invitations", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            templateSlug: activeSchema.templateSlug,
            title: invitationTitle.trim() || activeSchema.templateName,
            slug: slugify(invitationSlug || invitationTitle) || undefined,
            data,
            extraData,
            sectionStates,
            themeConfig,
            seoTitle: seoTitle.trim() || undefined,
            seoDescription: seoDescription.trim() || undefined,
            seoImageUrl: seoImageUrl.trim() || undefined,
          }),
        });

        const payload = (await res.json()) as {
          error?: string;
          invitation?: {
            id: string;
            title: string;
            slug: string;
            updatedAt: string;
            lastSavedAt: string | null;
          };
        };

        if (!res.ok || !payload.invitation) {
          setSaveStatus("error");
          setSaveError(payload.error ?? "Gagal menyimpan draft undangan.");
          return;
        }

        setInvitationId(payload.invitation.id);
        setInvitationSlug(payload.invitation.slug);
        setLastUpdatedAt(payload.invitation.updatedAt);
        setLastSavedLabel(
          new Date().toLocaleTimeString("id-ID", {
            hour: "2-digit",
            minute: "2-digit",
          })
        );
        setSaveStatus("saved");
        window.history.replaceState(
          null,
          "",
          `/studio?id=${payload.invitation.id}`
        );
        return;
      }

      const res = await fetch(`/api/invitations/${invitationId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: invitationTitle.trim() || activeSchema.templateName,
          slug: slugify(invitationSlug) || undefined,
          templateSlug: activeSchema.templateSlug,
          data,
          extraData,
          sectionStates,
          themeConfig,
          seoTitle: seoTitle.trim() || null,
          seoDescription: seoDescription.trim() || null,
          seoImageUrl: seoImageUrl.trim() || null,
          expectedUpdatedAt: lastUpdatedAt ?? undefined,
        }),
      });

      const payload = (await res.json()) as {
        error?: string;
        code?: string;
        invitation?: {
          updatedAt: string;
          slug: string;
          lastSavedAt: string | null;
        };
      };

      if (res.status === 409 && payload.code === "EDIT_CONFLICT") {
        setSaveStatus("conflict");
        setSaveError(
          payload.error ??
            "Konflik penyimpanan: undangan diubah dari perangkat lain."
        );
        return;
      }

      if (!res.ok || !payload.invitation) {
        setSaveStatus("error");
        setSaveError(payload.error ?? "Gagal menyimpan perubahan.");
        return;
      }

      setLastUpdatedAt(payload.invitation.updatedAt);
      setInvitationSlug(payload.invitation.slug);
      setLastSavedLabel(
        new Date().toLocaleTimeString("id-ID", {
          hour: "2-digit",
          minute: "2-digit",
        })
      );
      setSaveStatus("saved");
    } catch {
      setSaveStatus("error");
      setSaveError("Koneksi terputus saat menyimpan ke Neon.");
    }
  }, [
    isAuthenticated,
    invitationId,
    activeSchema.templateSlug,
    activeSchema.templateName,
    invitationTitle,
    invitationSlug,
    data,
    extraData,
    sectionStates,
    themeConfig,
    seoTitle,
    seoDescription,
    seoImageUrl,
    lastUpdatedAt,
  ]);

  // Debounced autosave (1.8s) for authenticated saved drafts
  useEffect(() => {
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      return;
    }
    if (!isAuthenticated || !invitationId || saveStatus === "conflict") {
      return;
    }
    setSaveStatus("dirty");
    const timer = setTimeout(() => {
      void persistInvitation();
    }, 1800);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    data,
    extraData,
    sectionStates,
    themeConfig,
    invitationTitle,
    invitationSlug,
    seoTitle,
    seoDescription,
    seoImageUrl,
  ]);

  async function handleOgUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setOgUploadError(null);
    setUploadingOg(true);
    try {
      const res = await uploadImageToNeon(file, "seo_og_image");
      if (res.asset) {
        setSeoImageUrl(res.asset.url);
      } else {
        setOgUploadError(res.error ?? "Gagal mengunggah gambar pratinjau.");
      }
    } catch {
      setOgUploadError("Koneksi gagal saat mengunggah gambar.");
    } finally {
      setUploadingOg(false);
    }
  }

  function handleFieldChange(fieldKey: string, value: FieldValue) {
    setData((prev) => {
      const next: InvitationDataMap = { ...prev, [fieldKey]: value };
      // Keep universal section background keys synchronized when editing cover/closing directly
      if (fieldKey === "cover_photo_url") {
        const coverSection = activeSchema.sections.find(
          (s) => s.componentKey === "cover"
        );
        if (coverSection) {
          next[`__sec_bg_${coverSection.sectionKey}`] = "";
        }
      } else if (fieldKey === "closing_photo_url") {
        const closingSection = activeSchema.sections.find(
          (s) => s.componentKey === "closing"
        );
        if (closingSection) {
          next[`__sec_bg_${closingSection.sectionKey}`] = "";
        }
      }
      return next;
    });
  }

  function handleToggleSection(sectionKey: string) {
    const def = activeSchema.sections.find((s) => s.sectionKey === sectionKey);
    if (def?.isRequired) return;
    setSectionStates((prev) =>
      prev.map((s) =>
        s.sectionKey === sectionKey ? { ...s, isVisible: !s.isVisible } : s
      )
    );
  }

  function handleMoveSection(sectionKey: string, direction: "up" | "down") {
    setSectionStates((prev) => {
      const sorted = [...prev].sort((a, b) => a.sortOrder - b.sortOrder);
      const idx = sorted.findIndex((s) => s.sectionKey === sectionKey);
      if (idx === -1) return prev;
      const swapIdx = direction === "up" ? idx - 1 : idx + 1;
      if (swapIdx < 0 || swapIdx >= sorted.length) return prev;
      const next = [...sorted];
      const temp = next[idx];
      next[idx] = next[swapIdx];
      next[swapIdx] = temp;
      return next.map((item, i) => ({ ...item, sortOrder: i }));
    });
  }

  function handleSwitchTemplate(nextSlug: string) {
    const target = templates.find((t) => t.templateSlug === nextSlug);
    if (!target || target.templateSlug === activeSchema.templateSlug) return;

    const result = mapInvitationDataToTemplate(data, extraData, target);
    setActiveSchema(target);
    setData(result.mappedData);
    setExtraData(result.preservedExtraData);
    setSectionStates(result.sectionStates);
    setThemeConfig(target.designConfig);
    setValidationChecked(false);
    setSwitchNotice(
      `Berpindah ke ${target.templateName} (v${target.version}): ${result.mappedKeys.length} field dipetakan, ${result.preservedKeys.length} field non-kompatibel disimpan aman di extraData.`
    );
  }

  function handleValidate() {
    setValidationChecked(true);
    const found = validateInvitationData(activeSchema, data, visibleKeys);
    const count = Object.keys(found).length;
    setSwitchNotice(
      count === 0
        ? "Seluruh field wajib pada section aktif sudah valid."
        : `Ditemukan ${count} field yang perlu diperbaiki.`
    );
  }

  const allFieldTypes = getAllFieldTypes();
  const allSections = getAllRegisteredSections();

  return (
    <div className="flex min-h-screen flex-col bg-stone-100">
      {/* Studio Top Bar */}
      <header className="sticky top-0 z-30 border-b border-stone-200 bg-white">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <Link
              href={isAuthenticated ? "/dashboard" : "/templates"}
              className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 px-3 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-50"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              {isAuthenticated ? "Dashboard" : "Katalog"}
            </Link>
            <div>
              <p className="text-sm font-bold text-stone-900">
                {invitationTitle}{" "}
                <span className="ml-1 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800">
                  {invitationId ? "Tersimpan" : "Draft Baru"}
                </span>
              </p>
              <p className="text-[11px] text-stone-500">
                {activeSchema.templateName} &middot; v{activeSchema.version}{" "}
                &middot; {activeSchema.categoryName}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Autosave Status Indicator */}
            {isAuthenticated && (
              <span className="hidden items-center gap-1.5 rounded-full border border-stone-200 bg-stone-50 px-3 py-1 text-[11px] font-medium text-stone-600 sm:inline-flex">
                {saveStatus === "saving" ? (
                  <>
                    <Loader2 className="h-3 w-3 animate-spin text-amber-700" />
                    Menyimpan...
                  </>
                ) : saveStatus === "saved" && lastSavedLabel ? (
                  <>
                    <Cloud className="h-3 w-3 text-emerald-600" />
                    Tersimpan {lastSavedLabel}
                  </>
                ) : saveStatus === "dirty" ? (
                  <>
                    <Cloud className="h-3 w-3 text-amber-600" />
                    Perubahan belum disimpan
                  </>
                ) : saveStatus === "error" || saveStatus === "conflict" ? (
                  <>
                    <AlertTriangle className="h-3 w-3 text-red-600" />
                    Gagal menyimpan
                  </>
                ) : (
                  <>
                    <Cloud className="h-3 w-3 text-stone-400" />
                    Siap disimpan
                  </>
                )}
              </span>
            )}

            {/* Template Switcher */}
            <div className="flex items-center gap-1.5">
              <RefreshCw className="h-3.5 w-3.5 text-stone-500" />
              <select
                aria-label="Ganti template"
                value={activeSchema.templateSlug}
                onChange={(e) => handleSwitchTemplate(e.target.value)}
                className="rounded-lg border border-stone-300 bg-stone-50 px-2.5 py-1.5 text-xs font-medium text-stone-800 focus:border-stone-900 focus:outline-none"
              >
                {templates.map((tpl) => (
                  <option key={tpl.templateSlug} value={tpl.templateSlug}>
                    {tpl.templateName} ({tpl.categoryName})
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={handleValidate}
              className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-semibold text-stone-800 hover:bg-stone-50"
            >
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
              Validasi
            </button>

            {isAuthenticated ? (
              <button
                type="button"
                disabled={saveStatus === "saving"}
                onClick={() => void persistInvitation()}
                className="inline-flex items-center gap-1.5 rounded-lg bg-stone-900 px-3.5 py-1.5 text-xs font-semibold text-amber-100 hover:bg-stone-800 disabled:opacity-60"
              >
                {saveStatus === "saving" ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Save className="h-3.5 w-3.5" />
                )}
                {invitationId ? "Simpan Sekarang" : "Simpan Draft ke Neon"}
              </button>
            ) : (
              <Link
                href={`/login?callbackUrl=${encodeURIComponent(
                  `/studio?template=${activeSchema.templateSlug}`
                )}`}
                className="rounded-lg bg-stone-900 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-stone-800"
              >
                Masuk untuk Simpan
              </Link>
            )}
          </div>
        </div>

        {/* Auth / Save Status Banner */}
        <div className="border-t border-stone-200 bg-stone-50 px-4 py-2 text-[11px] sm:px-6">
          <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-stone-600">
              {isAuthenticated ? (
                <>
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                  Terhubung sebagai{" "}
                  <strong className="text-stone-900">{userEmail}</strong>{" "}
                  &middot; Penyimpanan &amp; autosave aktif ke Neon PostgreSQL.
                </>
              ) : (
                <>
                  <ShieldAlert className="h-3.5 w-3.5 text-amber-600" />
                  Mode Pratinjau Editor — Anda bebas mencoba form dinamis, ganti
                  template, dan preview. Masuk untuk menyimpan draft &amp;
                  mengunggah foto ke Neon.
                </>
              )}
            </span>

            {Object.keys(extraData).length > 0 && (
              <span className="rounded-full bg-amber-100 px-2.5 py-0.5 font-semibold text-amber-800">
                {Object.keys(extraData).length} field tersimpan di extraData
              </span>
            )}
          </div>
        </div>
      </header>

      {/* Error / Conflict / Switch Notice */}
      {(saveError || switchNotice) && (
        <div className="mx-auto mt-3 w-full max-w-[1440px] space-y-2 px-4 sm:px-6">
          {saveError && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-800">
              <span className="inline-flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                {saveError}
              </span>
              {saveStatus === "conflict" ? (
                <button
                  type="button"
                  onClick={() => window.location.reload()}
                  className="rounded-md bg-red-700 px-3 py-1 text-[11px] font-semibold text-white"
                >
                  Muat Ulang Data Terbaru
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => void persistInvitation()}
                  className="text-xs font-semibold underline"
                >
                  Coba Simpan Lagi
                </button>
              )}
            </div>
          )}

          {switchNotice && (
            <div
              className={cn(
                "flex items-center justify-between gap-2 rounded-xl border px-4 py-2.5 text-xs font-medium",
                errorCount > 0 && validationChecked
                  ? "border-red-200 bg-red-50 text-red-800"
                  : "border-emerald-200 bg-emerald-50 text-emerald-800"
              )}
            >
              <span className="inline-flex items-center gap-2">
                {errorCount > 0 && validationChecked ? (
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                ) : (
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                )}
                {switchNotice}
              </span>
              <button
                type="button"
                onClick={() => setSwitchNotice(null)}
                className="text-xs underline opacity-75 hover:opacity-100"
              >
                Tutup
              </button>
            </div>
          )}
        </div>
      )}

      {/* Mobile Toggle */}
      <div className="px-4 pt-3 lg:hidden">
        <div className="grid grid-cols-2 rounded-xl border border-stone-200 bg-white p-1">
          <button
            type="button"
            onClick={() => setMobileView("editor")}
            className={cn(
              "inline-flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold",
              mobileView === "editor"
                ? "bg-stone-900 text-white"
                : "text-stone-600"
            )}
          >
            <Sliders className="h-3.5 w-3.5" />
            Editor
          </button>
          <button
            type="button"
            onClick={() => setMobileView("preview")}
            className={cn(
              "inline-flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold",
              mobileView === "preview"
                ? "bg-stone-900 text-white"
                : "text-stone-600"
            )}
          >
            <Eye className="h-3.5 w-3.5" />
            Preview
          </button>
        </div>
      </div>

      {/* Main Split Workbench */}
      <main className="mx-auto grid w-full max-w-[1440px] flex-1 gap-5 px-4 py-5 sm:px-6 lg:grid-cols-12">
        {/* Left Panel: Dynamic Form / Theme / Registry */}
        <section
          className={cn(
            "lg:col-span-6 xl:col-span-5",
            mobileView !== "editor" && "hidden lg:block"
          )}
        >
          <div className="mb-3 flex gap-1 rounded-xl border border-stone-200 bg-white p-1">
            <button
              type="button"
              onClick={() => setLeftTab("form")}
              className={cn(
                "flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition",
                leftTab === "form"
                  ? "bg-stone-900 text-white"
                  : "text-stone-600 hover:bg-stone-50"
              )}
            >
              <Layers className="h-3.5 w-3.5" />
              Form &amp; Section
            </button>
            <button
              type="button"
              onClick={() => setLeftTab("theme")}
              className={cn(
                "flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition",
                leftTab === "theme"
                  ? "bg-stone-900 text-white"
                  : "text-stone-600 hover:bg-stone-50"
              )}
            >
              <Palette className="h-3.5 w-3.5" />
              Tampilan &amp; Tautan
            </button>
            <button
              type="button"
              onClick={() => setLeftTab("registry")}
              className={cn(
                "flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition",
                leftTab === "registry"
                  ? "bg-stone-900 text-white"
                  : "text-stone-600 hover:bg-stone-50"
              )}
            >
              <Code2 className="h-3.5 w-3.5" />
              Registry
            </button>
          </div>

          {leftTab === "form" && (
            <DynamicForm
              schema={activeSchema}
              data={data}
              sectionStates={sectionStates}
              errors={errors}
              onFieldChange={handleFieldChange}
              onToggleSection={handleToggleSection}
              onMoveSection={handleMoveSection}
            />
          )}

          {leftTab === "theme" && (
            <div className="space-y-4 rounded-xl border border-stone-200 bg-white p-5">
              {/* Invitation Title & Slug */}
              <div className="space-y-3 border-b border-stone-200 pb-4">
                <div className="flex items-center gap-1.5 text-xs font-bold text-stone-800">
                  <Link2 className="h-3.5 w-3.5 text-amber-700" />
                  Pengaturan Tautan &amp; Judul
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-stone-700">
                    Judul Undangan (Dashboard)
                  </label>
                  <input
                    type="text"
                    value={invitationTitle}
                    onChange={(e) => setInvitationTitle(e.target.value)}
                    className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm text-stone-900"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-stone-700">
                    Slug URL Undangan
                  </label>
                  <div className="flex items-center overflow-hidden rounded-lg border border-stone-300">
                    <span className="bg-stone-100 px-2.5 py-2 font-mono text-xs text-stone-500">
                      yumna.id/
                    </span>
                    <input
                      type="text"
                      value={invitationSlug}
                      onChange={(e) => setInvitationSlug(slugify(e.target.value))}
                      className="flex-1 px-2.5 py-2 font-mono text-xs text-stone-900 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Custom SEO & Open Graph Preview */}
              <div className="space-y-3 border-b border-stone-200 pb-4">
                <div className="flex items-center gap-1.5 text-xs font-bold text-stone-800">
                  <Share2 className="h-3.5 w-3.5 text-amber-700" />
                  SEO &amp; Pratinjau Bagikan (WhatsApp / Sosmed)
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-stone-700">
                    Judul Pratinjau Tautan (OG Title)
                  </label>
                  <input
                    type="text"
                    maxLength={100}
                    value={seoTitle}
                    onChange={(e) => setSeoTitle(e.target.value)}
                    placeholder={invitationTitle || "Undangan Pernikahan Nayla & Rofii"}
                    className="w-full rounded-lg border border-stone-300 px-3 py-2 text-xs text-stone-900"
                  />
                </div>

                <div>
                  <div className="mb-1 flex items-center justify-between">
                    <label className="text-xs font-medium text-stone-700">
                      Deskripsi Pratinjau (OG Description)
                    </label>
                    <span className="text-[10px] text-stone-400">
                      {seoDescription.length}/160
                    </span>
                  </div>
                  <textarea
                    rows={2}
                    maxLength={200}
                    value={seoDescription}
                    onChange={(e) => setSeoDescription(e.target.value)}
                    placeholder={`Undangan digital resmi untuk ${invitationTitle}. Klik untuk membuka undangan.`}
                    className="w-full rounded-lg border border-stone-300 px-3 py-2 text-xs text-stone-900"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-stone-700">
                    Gambar Pratinjau (OG Image)
                  </label>
                  <input
                    ref={ogInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif,.jpg,.jpeg,.jfif,.png,.webp,.gif"
                    className="hidden"
                    onChange={handleOgUpload}
                  />
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={uploadingOg}
                      onClick={() => ogInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-stone-50 px-3 py-1.5 text-xs font-semibold text-stone-800 hover:bg-stone-100"
                    >
                      {uploadingOg ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <ImagePlus className="h-3.5 w-3.5 text-amber-700" />
                      )}
                      {uploadingOg ? "Mengunggah..." : "Upload OG Image (Neon)"}
                    </button>
                    {seoImageUrl && (
                      <button
                        type="button"
                        onClick={() => setSeoImageUrl("")}
                        className="inline-flex items-center gap-1 rounded-lg border border-stone-200 px-2.5 py-1.5 text-xs text-stone-600 hover:bg-red-50 hover:text-red-700"
                      >
                        <X className="h-3.5 w-3.5" />
                        Hapus
                      </button>
                    )}
                  </div>
                  <input
                    type="text"
                    value={seoImageUrl}
                    onChange={(e) => setSeoImageUrl(e.target.value)}
                    placeholder="/api/media/... atau /images/templates/..."
                    className="mt-1.5 w-full rounded-lg border border-stone-300 px-3 py-1.5 text-xs text-stone-900"
                  />
                  {ogUploadError && (
                    <p className="mt-1 text-[11px] text-amber-800">
                      {ogUploadError}
                    </p>
                  )}
                </div>

                {/* Live WhatsApp Share Card Preview */}
                <div className="rounded-xl border border-emerald-200/80 bg-[#e7ffdb] p-3">
                  <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-emerald-900/70">
                    Pratinjau Kartu Tautan WhatsApp
                  </p>
                  <div className="overflow-hidden rounded-lg border border-black/10 bg-white shadow-sm">
                    {seoImageUrl && isValidMediaSource(seoImageUrl) && (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={seoImageUrl}
                        alt="OG Preview"
                        className="h-32 w-full object-cover"
                      />
                    )}
                    <div className="p-2.5">
                      <p className="text-[10px] font-medium text-stone-400">
                        yumna.id/{invitationSlug || "undangan"}
                      </p>
                      <p className="mt-0.5 line-clamp-1 text-xs font-bold text-stone-900">
                        {seoTitle.trim() || invitationTitle || "Undangan Digital"}
                      </p>
                      <p className="mt-0.5 line-clamp-2 text-[11px] text-stone-600">
                        {seoDescription.trim() ||
                          `Undangan digital resmi untuk ${invitationTitle}.`}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-stone-700">
                  Simulasi Nama Tamu (?to=)
                </label>
                <input
                  type="text"
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm text-stone-900"
                />
              </div>

              <div className="border-t border-stone-200 pt-4">
                <p className="text-xs font-semibold text-stone-700">
                  Preset Gaya Sinematik
                </p>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {(
                    [
                      { key: "velvet_majesty", label: "Royal Velvet & Arch" },
                      { key: "botanical_couture", label: "Glasshouse Botanical" },
                      { key: "editorial_noir", label: "Vogue Editorial Noir" },
                      { key: "celestial_soiree", label: "Celestial Soirée" },
                      { key: "serene_sanctuary", label: "Andalusian Sanctuary" },
                    ] as const
                  ).map((p) => (
                    <button
                      key={p.key}
                      type="button"
                      onClick={() =>
                        setThemeConfig((prev) => ({
                          ...prev,
                          layoutPreset: p.key,
                        }))
                      }
                      className={cn(
                        "rounded-lg border px-2.5 py-2 text-left text-[11px] font-semibold transition",
                        (themeConfig.layoutPreset ?? "velvet_majesty") === p.key
                          ? "border-stone-900 bg-stone-900 text-white"
                          : "border-stone-300 bg-white text-stone-700 hover:bg-stone-50"
                      )}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="border-t border-stone-200 pt-4">
                <p className="text-xs font-semibold text-stone-700">Gaya Font</p>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {(["sans", "serif"] as const).map((font) => (
                    <button
                      key={font}
                      type="button"
                      disabled={themeConfig.allowCustomerFontChange === false}
                      onClick={() =>
                        setThemeConfig((prev) => ({ ...prev, fontStyle: font }))
                      }
                      className={cn(
                        "rounded-lg border px-3 py-2 text-xs font-semibold transition",
                        themeConfig.fontStyle === font
                          ? "border-stone-900 bg-stone-900 text-white"
                          : "border-stone-300 bg-white text-stone-700 hover:bg-stone-50"
                      )}
                    >
                      {font === "sans" ? "Sans (Modern)" : "Serif & Kaligrafi"}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid gap-3 border-t border-stone-200 pt-4 sm:grid-cols-2">
                {(
                  [
                    { key: "stageDarkColor", label: "Panggung Gelap (Hero)" },
                    { key: "backgroundColor", label: "Kanvas Terang" },
                    { key: "surfaceColor", label: "Kartu / Surface" },
                    { key: "primaryColor", label: "Warna Utama" },
                    { key: "accentColor", label: "Aksen Emas / Foil" },
                    { key: "textColor", label: "Warna Teks" },
                  ] as const
                ).map(({ key, label }) => (
                  <div key={key}>
                    <label className="mb-1 block text-xs font-medium text-stone-600">
                      {label}
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={themeConfig[key] ?? "#1b130f"}
                        onChange={(e) =>
                          setThemeConfig((prev) => ({
                            ...prev,
                            [key]: e.target.value,
                          }))
                        }
                        className="h-8 w-10 cursor-pointer rounded border border-stone-300 bg-white p-0.5"
                      />
                      <span className="font-mono text-xs text-stone-600">
                        {themeConfig[key] ?? "#1b130f"}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {leftTab === "registry" && (
            <div className="space-y-4">
              <div className="rounded-xl border border-stone-200 bg-white p-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-stone-500">
                  Section Registry ({allSections.length})
                </h3>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {allSections.map((sec) => (
                    <span
                      key={sec.componentKey}
                      className="rounded-md border border-stone-200 bg-stone-50 px-2 py-1 text-[11px] font-medium text-stone-700"
                    >
                      {sec.componentKey}
                    </span>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-stone-200 bg-white p-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-stone-500">
                  Field Registry ({allFieldTypes.length})
                </h3>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {allFieldTypes.map((ft) => (
                    <span
                      key={ft.type}
                      className="rounded-md border border-amber-200 bg-amber-50 px-2 py-1 text-[11px] font-medium text-amber-800"
                    >
                      {ft.type}
                    </span>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-stone-200 bg-stone-900 p-4 text-stone-100">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-amber-400">
                  Live extraData (Preserved Fields)
                </p>
                <pre className="mt-2 max-h-48 overflow-auto text-[11px] leading-relaxed text-stone-300">
                  {JSON.stringify(extraData, null, 2)}
                </pre>
              </div>
            </div>
          )}
        </section>

        {/* Right Panel: Live Preview Renderer */}
        <section
          className={cn(
            "lg:col-span-6 xl:col-span-7",
            mobileView !== "preview" && "hidden lg:block"
          )}
        >
          <div className="lg:sticky lg:top-28">
            <div className="mx-auto max-w-[460px] overflow-hidden rounded-3xl border border-stone-300 bg-white shadow-xl">
              <div className="flex items-center justify-between border-b border-stone-200 bg-stone-50 px-4 py-2.5 text-[11px] text-stone-500">
                <span className="font-semibold text-stone-700">
                  Live Preview
                </span>
                <span className="font-mono">
                  yumna.id/{invitationSlug || "preview"}?to=
                  {encodeURIComponent(guestName)}
                </span>
              </div>
              <div className="max-h-[75vh] overflow-y-auto">
                <TemplateRenderer
                  schema={activeSchema}
                  data={data}
                  sectionStates={sectionStates}
                  themeConfig={themeConfig}
                  guestName={guestName}
                />
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
