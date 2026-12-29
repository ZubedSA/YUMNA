"use client";

import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Cloud,
  CreditCard,
  Eye,
  Globe,
  HelpCircle,
  ImagePlus,
  Layers,
  Link2,
  Loader2,
  MessageCircle,
  Monitor,
  Palette,
  RefreshCw,
  Ruler,
  Save,
  Share2,
  ShieldAlert,
  Sliders,
  Smartphone,
  Sparkles,
  X,
} from "lucide-react";
import { cn, slugify } from "@/lib/utils";
import type { InvitationPackageInfo } from "@/modules/commerce/entitlements";
import type { CustomerInvitationDetail } from "@/modules/invitations/repository";
import {
  buildInitialInvitationData,
  buildInitialSectionStates,
  mapInvitationDataToTemplate,
} from "../mapper";
import { getPhotoGuideline } from "../photo-guidelines";
import { withTemplateAssetVersion } from "../asset-version";
import { isValidMediaSource, validateInvitationData } from "../schema";
import {
  AMBIENT_EFFECT_OPTIONS,
  COVER_TRANSITION_OPTIONS,
  MOTION_SPEED_OPTIONS,
  MOTION_STYLE_LIST,
  type AmbientEffectStyle,
  type CoverTransitionStyle,
  type MotionSpeed,
  type MotionStyle,
} from "../motion-profiles";
import { uploadImageToNeon } from "../upload-client";
import { DynamicForm } from "./dynamic-form";
import { TemplateRenderer } from "./template-renderer";
import type {
  FieldValue,
  InvitationDataMap,
  InvitationSectionState,
  SectionStyleConfig,
  TemplateThemeConfig,
  TemplateVersionSchema,
} from "../types";

interface StudioWorkbenchProps {
  templates: TemplateVersionSchema[];
  initialTemplateSlug?: string;
  initialInvitation?: CustomerInvitationDetail | null;
  initialPackageInfo?: InvitationPackageInfo | null;
  isAuthenticated: boolean;
  isAdmin?: boolean;
  userEmail?: string | null;
}

type SaveStatus = "idle" | "dirty" | "saving" | "saved" | "error" | "conflict";
type LeftTab = "content" | "design" | "motion" | "share";

const THEME_PRESET_OPTIONS = [
  {
    key: "velvet_majesty",
    label: "Royal Velvet & Arch",
    desc: "Klasik mewah & bingkai lengkung",
  },
  {
    key: "botanical_couture",
    label: "Glasshouse Botanical",
    desc: "Lembut, romantis & nuansa taman",
  },
  {
    key: "atelier_silk",
    label: "Haute Atelier Silk",
    desc: "Stationery butik & bingkai cameo",
  },
  {
    key: "editorial_noir",
    label: "Vogue Editorial Noir",
    desc: "Minimalis modern kontras tinggi",
  },
  {
    key: "celestial_soiree",
    label: "Celestial Soirée",
    desc: "Glamor malam & aksen kilau emas",
  },
  {
    key: "serene_sanctuary",
    label: "Andalusian Sanctuary",
    desc: "Khidmat, tenang & arsitektur Islami",
  },
] as const;

function stripBlobUrlsFromData(
  input: InvitationDataMap
): { cleaned: InvitationDataMap; hadLocalBlob: boolean } {
  let hadLocalBlob = false;
  const cleaned: InvitationDataMap = {};
  for (const [k, v] of Object.entries(input)) {
    if (typeof v === "string" && v.startsWith("blob:")) {
      hadLocalBlob = true;
      continue;
    }
    if (Array.isArray(v)) {
      if (v.length === 0) {
        cleaned[k] = [];
        continue;
      }
      if (typeof v[0] === "string") {
        const nextStrings: string[] = [];
        for (const item of v as string[]) {
          if (item.startsWith("blob:")) {
            hadLocalBlob = true;
          } else {
            nextStrings.push(item);
          }
        }
        cleaned[k] = nextStrings;
        continue;
      }
      const nextRows: Array<Record<string, string>> = [];
      for (const item of v as Array<Record<string, string>>) {
        if (!item || typeof item !== "object") continue;
        const copy: Record<string, string> = {};
        for (const [rk, rv] of Object.entries(item)) {
          if (typeof rv === "string" && rv.startsWith("blob:")) {
            hadLocalBlob = true;
            copy[rk] = "";
          } else {
            copy[rk] = rv;
          }
        }
        nextRows.push(copy);
      }
      cleaned[k] = nextRows;
      continue;
    }
    cleaned[k] = v;
  }
  return { cleaned, hadLocalBlob };
}

export function StudioWorkbench({
  templates,
  initialTemplateSlug,
  initialInvitation,
  initialPackageInfo = null,
  isAuthenticated,
  isAdmin = false,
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
  const [showOgUrlInput, setShowOgUrlInput] = useState(false);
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

  const [guestName, setGuestName] = useState("Bapak/Ibu Tamu Undangan");
  const [leftTab, setLeftTab] = useState<LeftTab>("content");
  const [mobileView, setMobileView] = useState<"editor" | "preview">("editor");
  const [previewDevice, setPreviewDevice] = useState<"mobile" | "wide">("mobile");
  const [previewStage, setPreviewStage] = useState<"cover" | "body">("body");
  const [motionReplayKey, setMotionReplayKey] = useState(0);
  const [activePreviewSectionKey, setActivePreviewSectionKey] = useState<
    string | null
  >(null);
  const [showGuide, setShowGuide] = useState(false);
  const [showAllFields, setShowAllFields] = useState(false);
  const [showMicroLabels, setShowMicroLabels] = useState(false);
  const [invStatus, setInvStatus] = useState<string>(
    initialInvitation?.status ?? "DRAFT"
  );
  const [publishing, setPublishing] = useState(false);
  const [publishNotice, setPublishNotice] = useState<{
    message: string;
    whatsappUrl?: string;
    checkoutUrl?: string;
    isError?: boolean;
  } | null>(null);
  const [switchNotice, setSwitchNotice] = useState<string | null>(null);
  const [validationChecked, setValidationChecked] = useState(false);

  const hasMountedRef = useRef(false);
  const previewScrollRef = useRef<HTMLDivElement | null>(null);
  const ogGuideline = getPhotoGuideline("seo_og_image");

  function handleFocusPreviewSection(sectionKey: string | null) {
    if (!sectionKey) return;
    setActivePreviewSectionKey(sectionKey);
    const targetSec = activeSchema.sections.find(
      (s) => s.sectionKey === sectionKey
    );
    if (targetSec?.componentKey === "cover") {
      setPreviewStage("cover");
    } else {
      setPreviewStage("body");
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
  }, [activePreviewSectionKey, mobileView, previewStage, motionReplayKey]);

  // Defer live preview updates so rapid typing in the editor stays silky smooth
  const deferredData = useDeferredValue(data);
  const deferredSectionStates = useDeferredValue(sectionStates);
  const deferredThemeConfig = useDeferredValue(themeConfig);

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

  // Overall completion progress for customer clarity
  const completionStats = useMemo(() => {
    let requiredTotal = 0;
    let requiredFilled = 0;
    for (const sec of activeSchema.sections) {
      if (!visibleKeys.has(sec.sectionKey)) continue;
      for (const field of sec.fields) {
        if (!field.isRequired || field.isCustomerEditable === false) continue;
        requiredTotal += 1;
        const val = data[field.fieldKey];
        if (typeof val === "string" && val.trim().length > 0) requiredFilled += 1;
        else if (Array.isArray(val) && val.length > 0) requiredFilled += 1;
        else if (typeof val === "number" || typeof val === "boolean") requiredFilled += 1;
      }
    }
    const percent =
      requiredTotal === 0 ? 100 : Math.round((requiredFilled / requiredTotal) * 100);
    return { requiredTotal, requiredFilled, percent };
  }, [activeSchema.sections, visibleKeys, data]);

  const draftStorageKey = `yumna_trial_draft_${initialSchema.templateSlug}`;

  // Restore guest trial draft automatically after user signs in
  useEffect(() => {
    if (invitationId || typeof window === "undefined") return;
    try {
      const raw = sessionStorage.getItem(draftStorageKey);
      if (!raw) return;
      const saved = JSON.parse(raw) as {
        data?: InvitationDataMap;
        sectionStates?: InvitationSectionState[];
        themeConfig?: TemplateThemeConfig;
        title?: string;
        slug?: string;
        seoTitle?: string;
        seoDescription?: string;
      };
      if (saved.data) setData((prev) => ({ ...prev, ...saved.data }));
      if (saved.sectionStates?.length) setSectionStates(saved.sectionStates);
      if (saved.themeConfig) setThemeConfig(saved.themeConfig);
      if (saved.title) setInvitationTitle(saved.title);
      if (saved.slug) setInvitationSlug(saved.slug);
      if (saved.seoTitle) setSeoTitle(saved.seoTitle);
      if (saved.seoDescription) setSeoDescription(saved.seoDescription);
      if (isAuthenticated) {
        setSwitchNotice(
          "Draft percobaan Anda berhasil dipulihkan! Klik Simpan Draft untuk menyimpannya ke akun Anda (foto lokal perlu dipilih ulang agar tersimpan ke server)."
        );
      }
    } catch {
      // Ignore malformed session draft
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Auto-save guest trial draft in browser sessionStorage only (0 bytes touch Neon!)
  useEffect(() => {
    if (isAuthenticated || invitationId || typeof window === "undefined") return;
    try {
      const { cleaned } = stripBlobUrlsFromData(data);
      sessionStorage.setItem(
        draftStorageKey,
        JSON.stringify({
          data: cleaned,
          sectionStates,
          themeConfig,
          title: invitationTitle,
          slug: invitationSlug,
          seoTitle,
          seoDescription,
        })
      );
    } catch {
      // Ignore quota errors
    }
  }, [
    isAuthenticated,
    invitationId,
    draftStorageKey,
    data,
    sectionStates,
    themeConfig,
    invitationTitle,
    invitationSlug,
    seoTitle,
    seoDescription,
  ]);

  const persistInvitation = useCallback(async () => {
    if (!isAuthenticated) return;

    const { cleaned: safeData, hadLocalBlob } = stripBlobUrlsFromData(data);
    const safeSeoImageUrl = seoImageUrl.trim().startsWith("blob:")
      ? ""
      : seoImageUrl.trim();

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
            data: safeData,
            extraData,
            sectionStates,
            themeConfig,
            seoTitle: seoTitle.trim() || undefined,
            seoDescription: seoDescription.trim() || undefined,
            seoImageUrl: safeSeoImageUrl || undefined,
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

        if (typeof window !== "undefined") {
          sessionStorage.removeItem(draftStorageKey);
        }
        if (hadLocalBlob) {
          setSwitchNotice(
            "Draft tersimpan! Beberapa foto pratinjau lokal belum tersimpan ke server — silakan unggah ulang foto tersebut sekarang."
          );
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
          data: safeData,
          extraData,
          sectionStates,
          themeConfig,
          seoTitle: seoTitle.trim() || null,
          seoDescription: seoDescription.trim() || null,
          seoImageUrl: safeSeoImageUrl || null,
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
          "Undangan baru saja diubah dari perangkat lain. Muat ulang agar perubahan tetap aman."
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
      setSaveError("Koneksi terputus saat menyimpan perubahan.");
    }
  }, [
    isAuthenticated,
    invitationId,
    draftStorageKey,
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
    if (!isAuthenticated) {
      setSeoImageUrl(URL.createObjectURL(file));
      return;
    }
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

  function handleUpdateSectionStyle(
    sectionKey: string,
    nextStyle: SectionStyleConfig | undefined
  ) {
    setSectionStates((prev) =>
      prev.map((s) =>
        s.sectionKey === sectionKey ? { ...s, styleConfig: nextStyle } : s
      )
    );
  }

  async function handlePublishAction() {
    if (!invitationId) {
      setPublishNotice({
        message: "Simpan draft undangan terlebih dahulu sebelum mengajukan publikasi.",
        isError: true,
      });
      return;
    }
    setPublishing(true);
    setPublishNotice(null);
    try {
      const res = await fetch(`/api/invitations/${invitationId}/publish`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "publish" }),
      });
      const payload = (await res.json().catch(() => ({}))) as {
        error?: string;
        message?: string;
        whatsappUrl?: string;
        checkoutUrl?: string;
        invitation?: { status: string };
      };
      if (!res.ok || !payload.invitation) {
        setPublishNotice({
          message: payload.error ?? "Gagal memproses publikasi.",
          checkoutUrl: payload.checkoutUrl,
          isError: true,
        });
      } else {
        setInvStatus(payload.invitation.status);
        setPublishNotice({
          message: payload.message ?? "Status publikasi berhasil diperbarui.",
          whatsappUrl: payload.whatsappUrl,
        });
      }
    } catch {
      setPublishNotice({
        message: "Koneksi gagal saat mengajukan publikasi.",
        isError: true,
      });
    } finally {
      setPublishing(false);
    }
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
      result.preservedKeys.length > 0
        ? `Desain diganti ke "${target.templateName}". ${result.mappedKeys.length} isian langsung dipindahkan, dan ${result.preservedKeys.length} isian khusus tetap tersimpan aman jika nanti Anda kembali.`
        : `Desain diganti ke "${target.templateName}". Seluruh isian Anda (${result.mappedKeys.length}) berhasil dipindahkan.`
    );
  }

  function handleValidate() {
    setValidationChecked(true);
    const found = validateInvitationData(activeSchema, data, visibleKeys);
    const count = Object.keys(found).length;
    setLeftTab("content");
    setSwitchNotice(
      count === 0
        ? "Semua data wajib sudah lengkap! Anda bisa menyimpan lalu memilih paket untuk menerbitkan."
        : `Ada ${count} kolom wajib yang perlu dilengkapi (ditandai merah di bawah).`
    );
  }

  const allowColorChange = themeConfig.allowCustomerColorChange !== false;
  const allowFontChange = themeConfig.allowCustomerFontChange !== false;

  return (
    <div className="flex min-h-screen flex-col overflow-x-clip bg-[#f6f4f0]">
      {/* Clean Single-Row Studio Header */}
      <header className="sticky top-0 z-30 border-b border-stone-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2.5 px-4 py-2.5 sm:px-6">
          {/* Left: Back + Title */}
          <div className="flex min-w-0 items-center gap-2.5">
            <Link
              href={isAuthenticated ? "/dashboard" : "/templates"}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-xs font-semibold text-stone-700 transition hover:bg-stone-100"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">
                {isAuthenticated ? "Dashboard" : "Katalog"}
              </span>
            </Link>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <p className="truncate text-sm font-bold text-stone-900">
                  {invitationTitle}
                </p>
                <span
                  className={cn(
                    "hidden shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold sm:inline-block",
                    invitationId
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-amber-100 text-amber-800"
                  )}
                >
                  {invitationId ? "Draft Tersimpan" : "Draft Baru"}
                </span>
              </div>
              <p className="truncate text-[11px] text-stone-500">
                {activeSchema.templateName} &middot; {activeSchema.categoryName}
              </p>
            </div>
          </div>

          {/* Right: Compact Actions */}
          <div className="flex flex-wrap items-center gap-2">
            {isAuthenticated && (
              <span className="hidden items-center gap-1.5 rounded-full bg-stone-100 px-3 py-1.5 text-[11px] font-medium text-stone-600 xl:inline-flex">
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
                    Belum disimpan
                  </>
                ) : saveStatus === "error" || saveStatus === "conflict" ? (
                  <>
                    <AlertTriangle className="h-3 w-3 text-red-600" />
                    Gagal simpan
                  </>
                ) : (
                  <>
                    <Cloud className="h-3 w-3 text-stone-400" />
                    Siap disimpan
                  </>
                )}
              </span>
            )}

            <button
              type="button"
              onClick={() => setShowGuide((prev) => !prev)}
              title="Tampilkan panduan singkat"
              className={cn(
                "inline-flex items-center gap-1 rounded-xl border px-2.5 py-2 text-xs font-medium transition",
                showGuide
                  ? "border-amber-300 bg-amber-50 text-amber-900"
                  : "border-stone-200 bg-white text-stone-600 hover:bg-stone-50"
              )}
            >
              <HelpCircle className="h-3.5 w-3.5" />
              <span className="hidden md:inline">Panduan</span>
            </button>

            <button
              type="button"
              onClick={handleValidate}
              className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs font-semibold text-stone-800 transition hover:bg-stone-50"
            >
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
              <span className="hidden sm:inline">Cek Data</span>
            </button>

            {isAuthenticated ? (
              <>
                <button
                  type="button"
                  disabled={saveStatus === "saving"}
                  onClick={() => void persistInvitation()}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-stone-900 px-3.5 py-2 text-xs font-semibold text-amber-100 transition hover:bg-stone-800 disabled:opacity-60"
                >
                  {saveStatus === "saving" ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Save className="h-3.5 w-3.5" />
                  )}
                  {invitationId ? "Simpan" : "Simpan Draft"}
                </button>

                {invitationId && (
                  <button
                    type="button"
                    disabled={publishing}
                    onClick={handlePublishAction}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition disabled:opacity-60",
                      isAdmin
                        ? "bg-emerald-700 text-white hover:bg-emerald-800"
                        : "border border-[#c59b52] bg-[#fbf7ef] text-[#14100d] hover:bg-[#f2e6cf]"
                    )}
                  >
                    {publishing ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : isAdmin ? (
                      <Globe className="h-3.5 w-3.5" />
                    ) : (
                      <MessageCircle className="h-3.5 w-3.5 text-[#9a7330]" />
                    )}
                    <span className="hidden sm:inline">
                      {isAdmin
                        ? invStatus === "PUBLISHED"
                          ? "Sudah Aktif"
                          : "Setujui & Terbitkan"
                        : invStatus === "READY"
                          ? "Konfirmasi WA"
                          : "Ajukan Publish"}
                    </span>
                  </button>
                )}

                {invitationId && !isAdmin && (
                  <Link
                    href={`/dashboard/checkout?invitationId=${invitationId}`}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-900 transition hover:bg-amber-100"
                  >
                    <CreditCard className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Pilih Paket</span>
                  </Link>
                )}
              </>
            ) : (
              <Link
                href={`/login?callbackUrl=${encodeURIComponent(
                  `/studio?template=${activeSchema.templateSlug}`
                )}`}
                className="inline-flex items-center gap-1.5 rounded-xl bg-stone-900 px-3.5 py-2 text-xs font-semibold text-amber-100 hover:bg-stone-800"
              >
                Masuk untuk Simpan
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Admin Account Warning Banner */}
      {isAdmin && (
        <div className="border-b border-amber-300 bg-amber-50">
          <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-xs text-amber-950 sm:px-6">
            <span className="inline-flex items-center gap-2">
              <ShieldAlert className="h-4 w-4 shrink-0 text-amber-700" />
              <span>
                Anda sedang masuk sebagai <strong>ADMIN ({userEmail})</strong>.
                Jika mengedit undangan untuk pelanggan sendiri, pastikan mereka
                membuat akun terlebih dahulu — atau kelola pesanan WA di{" "}
                <Link href="/admin/invitations" className="font-bold underline">
                  Undangan Klien (WA)
                </Link>
                .
              </span>
            </span>
          </div>
        </div>
      )}

      {/* Publish Approval / WA Confirmation Banner */}
      {publishNotice && (
        <div
          className={cn(
            "border-b",
            publishNotice.isError
              ? "border-rose-200 bg-rose-50 text-rose-900"
              : "border-emerald-200 bg-emerald-50 text-emerald-950"
          )}
        >
          <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-3 text-xs sm:px-6">
            <span className="font-medium">{publishNotice.message}</span>
            <div className="flex items-center gap-2">
              {publishNotice.checkoutUrl && (
                <Link
                  href={publishNotice.checkoutUrl}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-stone-900 px-3.5 py-2 text-xs font-bold text-amber-100 hover:bg-stone-800"
                >
                  <CreditCard className="h-3.5 w-3.5" />
                  Pilih Paket &amp; Bayar
                </Link>
              )}
              {publishNotice.whatsappUrl && (
                <a
                  href={publishNotice.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#14100d] px-3.5 py-2 text-xs font-bold text-[#e6c88b] hover:opacity-90"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  Konfirmasi via WhatsApp Admin
                </a>
              )}
              <button
                type="button"
                onClick={() => setPublishNotice(null)}
                className="rounded-lg p-1 opacity-60 hover:opacity-100"
                aria-label="Tutup pemberitahuan"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Compact Collapsible Guide Drawer (only shown when user clicks Panduan) */}
      {showGuide && (
        <div className="border-b border-amber-200 bg-[#faf7ef]">
          <div className="mx-auto max-w-[1440px] px-4 py-3 sm:px-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="grid flex-1 gap-2.5 sm:grid-cols-3">
                {[
                  {
                    step: "1",
                    title: "Tab Konten",
                    desc: "Pakai chip lompat cepat di atas form & ikuti saran ukuran foto.",
                  },
                  {
                    step: "2",
                    title: "Tab Desain & Animasi",
                    desc: "Sesuaikan warna, font, dan pilih 1 dari 13 gaya animasi sinema.",
                  },
                  {
                    step: "3",
                    title: "Tab Bagikan & Publish",
                    desc: "Atur tautan yumna.id/..., simpan, lalu bayar & konfirmasi WA.",
                  },
                ].map((item) => (
                  <div key={item.step} className="flex items-start gap-2.5">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-stone-900 text-[11px] font-bold text-amber-200">
                      {item.step}
                    </span>
                    <div>
                      <p className="text-xs font-bold text-stone-900">
                        {item.title}
                      </p>
                      <p className="text-[11px] leading-snug text-stone-600">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="inline-flex shrink-0 items-center gap-1 self-start rounded-lg px-2.5 py-1 text-[11px] font-semibold text-stone-600 hover:bg-stone-200/70 sm:self-center"
              >
                <X className="h-3.5 w-3.5" />
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Ultra-compact Single-Line Guest Trial Bar */}
      {!isAuthenticated && (
        <div className="border-b border-amber-200/80 bg-amber-50/90">
          <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2 px-4 py-1.5 text-[11px] text-amber-950 sm:px-6">
            <span className="inline-flex items-center gap-1.5">
              <ShieldAlert className="h-3.5 w-3.5 shrink-0 text-amber-700" />
              <span>
                <strong>Mode Coba Gratis:</strong> bebas edit &amp; pratinjau foto lokal —{" "}
                <strong>belum tersimpan di database</strong> sampai login &amp; klik Simpan Draft.
              </span>
            </span>
          </div>
        </div>
      )}

      {/* Error / Conflict / Validation / Switch Notice */}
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
                className="text-xs font-semibold underline opacity-80 hover:opacity-100"
              >
                Tutup
              </button>
            </div>
          )}
        </div>
      )}

      {/* Mobile View Switcher */}
      <div className="px-4 pt-3 lg:hidden">
        <div className="grid grid-cols-2 gap-1 rounded-2xl border border-stone-200 bg-white p-1 shadow-xs">
          <button
            type="button"
            onClick={() => setMobileView("editor")}
            className={cn(
              "inline-flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-semibold transition",
              mobileView === "editor"
                ? "bg-stone-900 text-amber-100"
                : "text-stone-600"
            )}
          >
            <Sliders className="h-3.5 w-3.5" />
            Edit Undangan
          </button>
          <button
            type="button"
            onClick={() => setMobileView("preview")}
            className={cn(
              "inline-flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-semibold transition",
              mobileView === "preview"
                ? "bg-stone-900 text-amber-100"
                : "text-stone-600"
            )}
          >
            <Eye className="h-3.5 w-3.5" />
            Lihat Hasil
          </button>
        </div>
      </div>

      {/* Main Split Editor + Live Phone Preview */}
      <main className="mx-auto grid w-full max-w-[1440px] flex-1 gap-6 px-4 pt-4 pb-24 sm:px-6 lg:grid-cols-12 lg:pb-5">
        {/* Left Panel: Focused 4-Tab Editor with Independent Desktop Scroll */}
        <section
          className={cn(
            "luxury-scrollbar min-w-0 max-w-full space-y-3.5 lg:col-span-6 lg:max-h-[calc(100vh-88px)] lg:overflow-y-auto lg:pr-1.5 xl:col-span-5",
            mobileView !== "editor" && "hidden lg:block"
          )}
        >
          {/* Package Entitlement Indicator Bar */}
          {!isAdmin && invitationId && (
            <div
              className={cn(
                "rounded-2xl border px-4 py-3 text-xs shadow-xs",
                initialPackageInfo?.isPaidActive && initialPackageInfo.entitlements
                  ? "border-emerald-200 bg-emerald-50/75 text-emerald-950"
                  : initialPackageInfo?.hasPendingOrder
                    ? "border-sky-200 bg-sky-50/80 text-sky-950"
                    : "border-amber-200 bg-amber-50/80 text-amber-950"
              )}
            >
              {initialPackageInfo?.isPaidActive && initialPackageInfo.entitlements ? (
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="space-y-0.5">
                    <p className="font-bold">
                      Paket {initialPackageInfo.entitlements.packageName} Aktif
                    </p>
                    <p className="text-[11px] opacity-85">
                      Maks. {initialPackageInfo.entitlements.maxPhotos} foto
                      {" • "}Musik:{" "}
                      {initialPackageInfo.entitlements.allowMusic ? "Aktif" : "Terkunci"}
                      {" • "}Amplop:{" "}
                      {initialPackageInfo.entitlements.allowDigitalGift
                        ? "Aktif"
                        : "Terkunci"}
                      {" • "}Video:{" "}
                      {initialPackageInfo.entitlements.allowVideo
                        ? `${initialPackageInfo.entitlements.maxVideos} slot`
                        : "Terkunci"}
                    </p>
                  </div>
                  {initialPackageInfo.entitlements.packageSlug !== "exclusive" && (
                    <Link
                      href={`/dashboard/checkout?invitationId=${invitationId}`}
                      className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-stone-900 px-3 py-1.5 text-[11px] font-semibold text-amber-100 hover:bg-stone-800"
                    >
                      <CreditCard className="h-3 w-3" />
                      Upgrade
                    </Link>
                  )}
                </div>
              ) : initialPackageInfo?.hasPendingOrder ? (
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-medium">
                    Pembayaran paket sedang <strong>menunggu verifikasi admin</strong>.
                    Preview menampilkan seluruh fitur template.
                  </p>
                  <Link
                    href="/dashboard/orders"
                    className="shrink-0 font-bold underline"
                  >
                    Cek Pesanan
                  </Link>
                </div>
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-[11px] leading-snug">
                    <strong>Belum ada paket aktif.</strong> Anda bebas mencoba
                    edit semua bagian. Saat terbit, fitur mengikuti paket yang
                    dipilih.
                  </p>
                  <Link
                    href={`/dashboard/checkout?invitationId=${invitationId}`}
                    className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-stone-900 px-3 py-1.5 text-[11px] font-semibold text-amber-100 hover:bg-stone-800"
                  >
                    <CreditCard className="h-3 w-3" />
                    Pilih Paket
                  </Link>
                </div>
              )}
            </div>
          )}

          {/* 4 Focused Tabs */}
          <div
            data-studio-tabs="true"
            className="sticky top-0 z-10 grid grid-cols-4 gap-1 rounded-2xl border border-stone-200 bg-white/95 p-1 shadow-xs backdrop-blur-sm"
          >
            {[
              { key: "content" as const, label: "Konten", icon: Layers, badge: errorCount > 0 && validationChecked ? errorCount : 0 },
              { key: "design" as const, label: "Desain", icon: Palette, badge: 0 },
              { key: "motion" as const, label: "Animasi", icon: Sparkles, badge: 0 },
              { key: "share" as const, label: "Bagikan", icon: Share2, badge: 0 },
            ].map(({ key, label, icon: Icon, badge }) => (
              <button
                key={key}
                type="button"
                onClick={() => setLeftTab(key)}
                className={cn(
                  "relative flex min-w-0 flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-2 text-[10px] font-semibold transition sm:flex-row sm:gap-1.5 sm:py-2.5 sm:text-xs",
                  leftTab === key
                    ? "bg-stone-900 text-amber-100 shadow-xs"
                    : "text-stone-600 hover:bg-stone-50"
                )}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{label}</span>
                {badge > 0 && (
                  <span className="ml-0.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-red-600 px-1 text-[9px] font-bold text-white">
                    {badge}
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* TAB 1: ISI KONTEN */}
          {leftTab === "content" && (
            <div className="space-y-3">
              {/* Completion Progress Card */}
              <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-xs">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-bold text-stone-900">
                      Progres Kelengkapan Data Wajib
                    </p>
                    <p className="text-[11px] text-stone-500">
                      {completionStats.requiredFilled} dari{" "}
                      {completionStats.requiredTotal} kolom wajib telah terisi
                    </p>
                  </div>
                  <span
                    className={cn(
                      "rounded-full px-2.5 py-1 text-xs font-bold",
                      completionStats.percent === 100
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-amber-100 text-amber-900"
                    )}
                  >
                    {completionStats.percent}%
                  </span>
                </div>
                <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-stone-100">
                  <div
                    className={cn(
                      "h-full rounded-full transition-all duration-300",
                      completionStats.percent === 100
                        ? "bg-emerald-600"
                        : "bg-amber-600"
                    )}
                    style={{ width: `${completionStats.percent}%` }}
                  />
                </div>
                <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-stone-500">
                  <span>
                    Tip: klik judul bagian untuk membuka isian, panah untuk
                    mengurutkan, atau ikon mata untuk menyembunyikan.
                  </span>
                  <label className="inline-flex cursor-pointer items-center gap-1.5 font-semibold text-stone-700">
                    <input
                      type="checkbox"
                      checked={showAllFields}
                      onChange={(e) => setShowAllFields(e.target.checked)}
                      className="h-3.5 w-3.5 accent-stone-900"
                    />
                    Full Control (Semua Kolom)
                  </label>
                </div>
              </div>

              <DynamicForm
                schema={activeSchema}
                data={data}
                sectionStates={sectionStates}
                errors={errors}
                showAllFields={showAllFields}
                isGuestTrial={!isAuthenticated}
                onFieldChange={handleFieldChange}
                onToggleSection={handleToggleSection}
                onMoveSection={handleMoveSection}
                onActiveSectionChange={handleFocusPreviewSection}
                onUpdateSectionStyle={handleUpdateSectionStyle}
              />

              {/* Full-Control Micro-Labels & Small Texts */}
              <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-xs">
                <button
                  type="button"
                  onClick={() => setShowMicroLabels((v) => !v)}
                  className="flex w-full items-center justify-between px-4 py-3 text-left text-xs font-bold text-stone-900 hover:bg-stone-50"
                >
                  <span className="inline-flex items-center gap-2">
                    <Sliders className="h-3.5 w-3.5 text-amber-700" />
                    Label &amp; Teks Kecil (Full Control)
                  </span>
                  <ChevronDown
                    className={cn(
                      "h-4 w-4 text-stone-400 transition-transform",
                      showMicroLabels && "rotate-180"
                    )}
                  />
                </button>
                {showMicroLabels && (
                  <div className="grid gap-3 border-t border-stone-200 p-4 text-xs sm:grid-cols-2">
                    {[
                      {
                        key: "ui_greeting_label",
                        label: "Sapaan Tamu (Sampul)",
                        placeholder: "Kepada Bapak / Ibu / Saudara/i",
                      },
                      {
                        key: "ui_greeting_note",
                        label: "Catatan Kecil Nama Tamu",
                        placeholder:
                          "Mohon maaf apabila terdapat kesalahan penulisan nama & gelar",
                      },
                      {
                        key: "ui_open_button_label",
                        label: "Teks Tombol Buka Undangan",
                        placeholder: "Buka Undangan",
                      },
                      {
                        key: "ui_calendar_button_label",
                        label: "Teks Tombol Kalender",
                        placeholder: "Simpan ke Google Calendar",
                      },
                      {
                        key: "ui_maps_button_label",
                        label: "Teks Tombol Peta",
                        placeholder: "Peta Lokasi",
                      },
                      {
                        key: "ui_rsvp_submit_label",
                        label: "Teks Tombol Kirim RSVP",
                        placeholder: "Kirim Konfirmasi & Doa",
                      },
                      { key: "ui_cd_days", label: "Label Hari", placeholder: "Hari" },
                      { key: "ui_cd_hours", label: "Label Jam", placeholder: "Jam" },
                      {
                        key: "ui_cd_minutes",
                        label: "Label Menit",
                        placeholder: "Menit",
                      },
                      {
                        key: "ui_cd_seconds",
                        label: "Label Detik",
                        placeholder: "Detik",
                      },
                    ].map((item) => (
                      <div key={item.key}>
                        <label className="mb-1 block text-[11px] font-medium text-stone-600">
                          {item.label}
                        </label>
                        <input
                          type="text"
                          value={
                            typeof data[item.key] === "string"
                              ? (data[item.key] as string)
                              : ""
                          }
                          onChange={(e) =>
                            handleFieldChange(item.key, e.target.value)
                          }
                          placeholder={item.placeholder}
                          className="w-full rounded-lg border border-stone-300 px-2.5 py-1.5 text-xs"
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: DESAIN (Template, Layout, Font, Warna & Gaya) */}
          {leftTab === "design" && (
            <div className="space-y-5 rounded-2xl border border-stone-200 bg-white p-5 shadow-xs">
              {/* Template Switcher */}
              <div className="space-y-2 border-b border-stone-200 pb-5">
                <div className="flex items-center gap-1.5 text-xs font-bold text-stone-900">
                  <RefreshCw className="h-3.5 w-3.5 text-amber-700" />
                  Ganti Desain Template
                </div>
                <p className="text-[11px] text-stone-500">
                  Pindah desain kapan saja — data yang sudah Anda isi tetap aman dan otomatis dipindahkan.
                </p>
                <select
                  aria-label="Ganti template"
                  value={activeSchema.templateSlug}
                  onChange={(e) => handleSwitchTemplate(e.target.value)}
                  className="w-full rounded-xl border border-stone-300 bg-stone-50 px-3 py-2.5 text-xs font-semibold text-stone-900 focus:border-stone-900 focus:bg-white focus:outline-none"
                >
                  {templates.map((tpl) => (
                    <option key={tpl.templateSlug} value={tpl.templateSlug}>
                      {tpl.templateName} ({tpl.categoryName})
                    </option>
                  ))}
                </select>
                {Object.keys(extraData).length > 0 && (
                  <p className="rounded-lg bg-amber-50 px-3 py-2 text-[11px] text-amber-900">
                    {Object.keys(extraData).length} isian dari desain sebelumnya tersimpan aman dan akan kembali jika Anda beralih lagi.
                  </p>
                )}
              </div>

              {/* Cinematic Layout Preset */}
              <div className="space-y-2.5 border-b border-stone-200 pb-5">
                <div className="flex items-center gap-1.5 text-xs font-bold text-stone-900">
                  <Sparkles className="h-3.5 w-3.5 text-amber-700" />
                  Gaya Tata Letak Undangan
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {THEME_PRESET_OPTIONS.map((p) => (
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
                        "rounded-xl border p-2.5 text-left transition",
                        (themeConfig.layoutPreset ?? "velvet_majesty") === p.key
                          ? "border-stone-900 bg-stone-900 text-white"
                          : "border-stone-200 bg-stone-50/60 text-stone-800 hover:border-stone-400"
                      )}
                    >
                      <p className="text-[11px] font-bold">{p.label}</p>
                      <p
                        className={cn(
                          "mt-0.5 text-[10px] leading-snug",
                          (themeConfig.layoutPreset ?? "velvet_majesty") === p.key
                            ? "text-amber-100/80"
                            : "text-stone-500"
                        )}
                      >
                        {p.desc}
                      </p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Font Style */}
              {allowFontChange && (
                <div className="space-y-2 border-b border-stone-200 pb-5">
                  <p className="text-xs font-bold text-stone-900">Gaya Huruf</p>
                  <div className="grid grid-cols-2 gap-2">
                    {(
                      [
                        { key: "serif", label: "Klasik & Kaligrafi" },
                        { key: "sans", label: "Modern & Bersih" },
                      ] as const
                    ).map((font) => (
                      <button
                        key={font.key}
                        type="button"
                        onClick={() =>
                          setThemeConfig((prev) => ({
                            ...prev,
                            fontStyle: font.key,
                          }))
                        }
                        className={cn(
                          "rounded-xl border px-3 py-2.5 text-xs font-semibold transition",
                          themeConfig.fontStyle === font.key
                            ? "border-stone-900 bg-stone-900 text-amber-100"
                            : "border-stone-200 bg-white text-stone-700 hover:bg-stone-50"
                        )}
                      >
                        {font.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Colors */}
              {allowColorChange && (
                <div className="space-y-3 border-b border-stone-200 pb-5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-bold text-stone-900">
                      Palet Warna Utama
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        setThemeConfig((prev) => ({
                          ...prev,
                          stageDarkColor: activeSchema.designConfig.stageDarkColor,
                          backgroundColor: activeSchema.designConfig.backgroundColor,
                          surfaceColor: activeSchema.designConfig.surfaceColor,
                          primaryColor: activeSchema.designConfig.primaryColor,
                          accentColor: activeSchema.designConfig.accentColor,
                          textColor: activeSchema.designConfig.textColor,
                        }))
                      }
                      className="inline-flex items-center gap-1 rounded-lg border border-stone-200 bg-stone-50 px-2 py-1 text-[10px] font-semibold text-stone-600 hover:bg-stone-100 hover:text-stone-900"
                    >
                      <RefreshCw className="h-3 w-3" />
                      Reset Warna Bawaan
                    </button>
                  </div>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {(
                      [
                        { key: "stageDarkColor", label: "Latar Sampul Gelap" },
                        { key: "backgroundColor", label: "Latar Halaman" },
                        { key: "surfaceColor", label: "Latar Kartu" },
                        { key: "primaryColor", label: "Warna Utama" },
                        { key: "accentColor", label: "Warna Aksen Emas" },
                        { key: "textColor", label: "Warna Tulisan" },
                      ] as const
                    ).map(({ key, label }) => (
                      <label
                        key={key}
                        className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-stone-200 bg-stone-50/70 p-2"
                      >
                        <input
                          type="color"
                          value={themeConfig[key] ?? "#1b130f"}
                          onChange={(e) =>
                            setThemeConfig((prev) => ({
                              ...prev,
                              [key]: e.target.value,
                            }))
                          }
                          className="h-7 w-9 cursor-pointer rounded border border-stone-300 bg-white p-0.5"
                        />
                        <div className="min-w-0">
                          <p className="truncate text-[11px] font-semibold text-stone-800">
                            {label}
                          </p>
                          <p className="font-mono text-[10px] text-stone-500">
                            {themeConfig[key] ?? "#1b130f"}
                          </p>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>
              )}

              {/* Visual Fine Controls */}
              <div className="space-y-3">
                <p className="text-xs font-bold text-stone-900">
                  Detail Tampilan &amp; Ornamen
                </p>
                <div className="grid gap-3 sm:grid-cols-3">
                  <div>
                    <label className="mb-1 block text-[11px] font-medium text-stone-600">
                      Ukuran Teks
                    </label>
                    <select
                      value={themeConfig.fontScale ?? "normal"}
                      onChange={(e) =>
                        setThemeConfig((prev) => ({
                          ...prev,
                          fontScale: e.target.value as TemplateThemeConfig["fontScale"],
                        }))
                      }
                      className="w-full rounded-lg border border-stone-300 bg-white px-2.5 py-2 text-xs"
                    >
                      <option value="compact">Ringkas</option>
                      <option value="normal">Standar</option>
                      <option value="editorial">Editorial</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-medium text-stone-600">
                      Gaya Kartu
                    </label>
                    <select
                      value={themeConfig.cardStyle ?? "elevated"}
                      onChange={(e) =>
                        setThemeConfig((prev) => ({
                          ...prev,
                          cardStyle: e.target.value as TemplateThemeConfig["cardStyle"],
                        }))
                      }
                      className="w-full rounded-lg border border-stone-300 bg-white px-2.5 py-2 text-xs"
                    >
                      <option value="elevated">Bayangan Lembut</option>
                      <option value="bordered">Garis Tipis</option>
                      <option value="glass">Kaca Blur</option>
                      <option value="minimal">Minimalis</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-medium text-stone-600">
                      Gaya Tombol
                    </label>
                    <select
                      value={themeConfig.buttonStyle ?? "pill"}
                      onChange={(e) =>
                        setThemeConfig((prev) => ({
                          ...prev,
                          buttonStyle: e.target.value as TemplateThemeConfig["buttonStyle"],
                        }))
                      }
                      className="w-full rounded-lg border border-stone-300 bg-white px-2.5 py-2 text-xs"
                    >
                      <option value="pill">Bulat Penuh</option>
                      <option value="gold_gradient">Gradien Emas</option>
                      <option value="outline">Garis Tepi</option>
                      <option value="sharp">Tegas / Kotak</option>
                    </select>
                  </div>
                </div>
                <label className="inline-flex cursor-pointer items-center gap-2 pt-1 text-xs text-stone-700">
                  <input
                    type="checkbox"
                    checked={themeConfig.showOrnaments !== false}
                    onChange={(e) =>
                      setThemeConfig((prev) => ({
                        ...prev,
                        showOrnaments: e.target.checked,
                      }))
                    }
                    className="h-3.5 w-3.5 accent-stone-900"
                  />
                  Tampilkan Ornamen Dekoratif
                </label>
              </div>
            </div>
          )}

          {/* TAB 3: ANIMASI & SINEMA (Dedicated Space for 13 Styles) */}
          {leftTab === "motion" && (
            <div className="space-y-5 rounded-2xl border border-stone-200 bg-white p-5 shadow-xs">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-bold text-stone-900">
                    Kontrol Animasi &amp; Sinema
                  </p>
                  <p className="mt-0.5 text-[11px] text-stone-500">
                    Aktif sekarang:{" "}
                    <strong className="text-amber-800">
                      {MOTION_STYLE_LIST.find(
                        (m) =>
                          m.id ===
                          (themeConfig.animationPreset === "none"
                            ? "none"
                            : (themeConfig.motionStyle ?? "royal_curtain"))
                      )?.label ?? "Royal Curtain"}
                    </strong>
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setPreviewStage("cover");
                      setMobileView("preview");
                      setMotionReplayKey((k) => k + 1);
                    }}
                    className="inline-flex items-center gap-1 rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-stone-700 transition hover:bg-stone-50"
                  >
                    <BookOpen className="h-3 w-3" />
                    Uji Sampul
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileView("preview");
                      setMotionReplayKey((k) => k + 1);
                    }}
                    className="inline-flex items-center gap-1 rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1.5 text-[11px] font-semibold text-amber-900 transition hover:bg-amber-100"
                  >
                    <RefreshCw className="h-3 w-3" />
                    Putar Ulang
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 border-y border-stone-200 py-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-[11px] font-medium text-stone-600">
                    Tempo Gerak
                  </label>
                  <select
                    value={themeConfig.motionSpeed ?? "normal"}
                    onChange={(e) => {
                      setThemeConfig((prev) => ({
                        ...prev,
                        motionSpeed: e.target.value as MotionSpeed,
                      }));
                      setMotionReplayKey((k) => k + 1);
                    }}
                    className="w-full rounded-lg border border-stone-300 bg-white px-2.5 py-2 text-xs"
                  >
                    {MOTION_SPEED_OPTIONS.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-medium text-stone-600">
                    Efek Buka Sampul
                  </label>
                  <select
                    value={themeConfig.coverTransition ?? "split_doors"}
                    onChange={(e) => {
                      setThemeConfig((prev) => ({
                        ...prev,
                        coverTransition: e.target.value as CoverTransitionStyle,
                      }));
                      setPreviewStage("cover");
                      setMotionReplayKey((k) => k + 1);
                    }}
                    className="w-full rounded-lg border border-stone-300 bg-white px-2.5 py-2 text-xs"
                  >
                    {COVER_TRANSITION_OPTIONS.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-medium text-stone-600">
                    Partikel Ambient
                  </label>
                  <select
                    value={themeConfig.ambientEffect ?? "gold_dust"}
                    onChange={(e) =>
                      setThemeConfig((prev) => ({
                        ...prev,
                        ambientEffect: e.target.value as AmbientEffectStyle,
                      }))
                    }
                    className="w-full rounded-lg border border-stone-300 bg-white px-2.5 py-2 text-xs"
                  >
                    {AMBIENT_EFFECT_OPTIONS.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-2 block text-[11px] font-semibold text-stone-700">
                  Pilih Gaya Animasi Utama (13 Pilihan + Tanpa Animasi)
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {MOTION_STYLE_LIST.map((style) => {
                    const activeStyle =
                      themeConfig.animationPreset === "none"
                        ? "none"
                        : (themeConfig.motionStyle ?? "royal_curtain");
                    const isActive = activeStyle === style.id;
                    return (
                      <button
                        key={style.id}
                        type="button"
                        onClick={() => {
                          setThemeConfig((prev) => ({
                            ...prev,
                            animationPreset:
                              style.id === "none" ? "none" : "cinematic",
                            motionStyle: style.id as MotionStyle,
                            motionSpeed:
                              style.id === "none"
                                ? prev.motionSpeed
                                : style.defaultSpeed,
                            coverTransition:
                              style.id === "none"
                                ? prev.coverTransition
                                : style.defaultCoverTransition,
                            ambientEffect:
                              style.id === "none"
                                ? "none"
                                : style.defaultAmbient,
                          }));
                          setMotionReplayKey((k) => k + 1);
                        }}
                        className={cn(
                          "rounded-xl border px-3 py-2.5 text-left transition",
                          isActive
                            ? "border-stone-900 bg-stone-900 text-amber-100 shadow-xs"
                            : "border-stone-200 bg-stone-50/70 text-stone-700 hover:border-stone-400 hover:bg-stone-50"
                        )}
                      >
                        <p className="text-[11px] font-bold leading-tight">
                          {style.label}
                        </p>
                        <p
                          className={cn(
                            "mt-0.5 text-[10px] leading-snug",
                            isActive ? "text-amber-100/75" : "text-stone-500"
                          )}
                        >
                          {style.tagline}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-stone-700">
                <input
                  type="checkbox"
                  checked={themeConfig.coverKenBurns !== false}
                  onChange={(e) =>
                    setThemeConfig((prev) => ({
                      ...prev,
                      coverKenBurns: e.target.checked,
                    }))
                  }
                  className="h-3.5 w-3.5 accent-stone-900"
                />
                Aktifkan Efek Zoom Halus (Ken Burns) di Foto Sampul
              </label>
            </div>
          )}

          {/* TAB 4: BAGIKAN, TAUTAN & SEO WHATSAPP */}
          {leftTab === "share" && (
            <div className="space-y-5 rounded-2xl border border-stone-200 bg-white p-5 shadow-xs">
              {/* Invitation Title & Slug (moved here from Theme tab!) */}
              <div className="space-y-3 border-b border-stone-200 pb-5">
                <div className="flex items-center gap-1.5 text-xs font-bold text-stone-900">
                  <Link2 className="h-3.5 w-3.5 text-amber-700" />
                  Nama Undangan &amp; Alamat Tautan
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-stone-700">
                    Judul Undangan (untuk daftar di Dashboard)
                  </label>
                  <input
                    type="text"
                    value={invitationTitle}
                    onChange={(e) => setInvitationTitle(e.target.value)}
                    placeholder="Mis. Pernikahan Nayla & Rofii"
                    className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm text-stone-900 focus:border-stone-900 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-stone-700">
                    Alamat Tautan Publik
                  </label>
                  <div className="flex items-center overflow-hidden rounded-xl border border-stone-300 focus-within:border-stone-900">
                    <span className="bg-stone-100 px-3 py-2 font-mono text-xs text-stone-500">
                      yumna.id/
                    </span>
                    <input
                      type="text"
                      value={invitationSlug}
                      onChange={(e) => setInvitationSlug(slugify(e.target.value))}
                      placeholder="nayla-dan-rofii"
                      className="flex-1 px-2.5 py-2 font-mono text-xs text-stone-900 focus:outline-none"
                    />
                  </div>
                  <p className="mt-1 text-[11px] text-stone-500">
                    Gunakan huruf kecil, angka, dan tanda hubung (-).
                  </p>
                </div>
              </div>

              <div>
                <div className="flex items-center gap-1.5 text-xs font-bold text-stone-900">
                  <Share2 className="h-3.5 w-3.5 text-amber-700" />
                  Tampilan Tautan saat Dibagikan di WhatsApp
                </div>
                <p className="mt-0.5 text-[11px] text-stone-500">
                  Atur judul, deskripsi, dan foto sampul kecil yang muncul ketika Anda mengirim link undangan ke tamu.
                </p>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-stone-700">
                    Judul Pesan Tautan
                  </label>
                  <input
                    type="text"
                    maxLength={100}
                    value={seoTitle}
                    onChange={(e) => setSeoTitle(e.target.value)}
                    placeholder={
                      invitationTitle || "Undangan Pernikahan Nayla & Rofii"
                    }
                    className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm text-stone-900 focus:border-stone-900 focus:outline-none"
                  />
                </div>

                <div>
                  <div className="mb-1 flex items-center justify-between">
                    <label className="text-xs font-semibold text-stone-700">
                      Deskripsi Singkat
                    </label>
                    <span className="text-[10px] text-stone-400">
                      {seoDescription.length}/160
                    </span>
                  </div>
                  <textarea
                    rows={3}
                    maxLength={200}
                    value={seoDescription}
                    onChange={(e) => setSeoDescription(e.target.value)}
                    placeholder={`Dengan penuh suka cita, kami mengundang Anda menghadiri ${invitationTitle}.`}
                    className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm text-stone-900 focus:border-stone-900 focus:outline-none"
                  />
                </div>

                <div className="space-y-2 rounded-xl border border-stone-200 bg-stone-50/70 p-3.5">
                  <label className="block text-xs font-semibold text-stone-800">
                    Gambar Kartu Tautan (WhatsApp / Sosmed)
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
                      className="inline-flex items-center gap-1.5 rounded-lg bg-stone-900 px-3 py-1.5 text-xs font-semibold text-amber-100 hover:bg-stone-800 disabled:opacity-60"
                    >
                      {uploadingOg ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <ImagePlus className="h-3.5 w-3.5" />
                      )}
                      {uploadingOg
                        ? "Mengunggah..."
                        : seoImageUrl
                          ? "Ganti Foto"
                          : "Upload Foto"}
                    </button>
                    {seoImageUrl && (
                      <button
                        type="button"
                        onClick={() => setSeoImageUrl("")}
                        className="inline-flex items-center gap-1 rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-xs text-stone-600 hover:bg-red-50 hover:text-red-700"
                      >
                        <X className="h-3.5 w-3.5" />
                        Hapus
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setShowOgUrlInput((prev) => !prev)}
                      className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-[11px] font-medium text-stone-500 hover:bg-stone-200/60"
                    >
                      <Link2 className="h-3 w-3" />
                      {showOgUrlInput ? "Sembunyikan URL" : "Pakai URL"}
                    </button>
                  </div>

                  {/* OG Image Dimension Guideline */}
                  <div className="rounded-lg border border-amber-200/80 bg-amber-50/70 px-2.5 py-1.5 text-[11px] text-amber-950">
                    <p className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 font-semibold">
                      <Ruler className="h-3 w-3 shrink-0 text-amber-700" />
                      <span>Rek. {ogGuideline.recommendedSize}</span>
                      <span className="rounded bg-amber-200/70 px-1.5 py-0.5 text-[10px] font-bold">
                        Rasio {ogGuideline.ratio}
                      </span>
                      <span className="font-normal text-amber-900/80">
                        &middot; {ogGuideline.orientation}
                      </span>
                    </p>
                    <p className="mt-0.5 leading-snug text-amber-900/80">
                      {ogGuideline.tip}
                    </p>
                  </div>

                  {showOgUrlInput && (
                    <input
                      type="text"
                      value={seoImageUrl}
                      onChange={(e) => setSeoImageUrl(e.target.value)}
                      placeholder="/api/media/... atau https://..."
                      className="w-full rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs text-stone-900"
                    />
                  )}
                  {ogUploadError && (
                    <p className="text-[11px] text-red-700">{ogUploadError}</p>
                  )}
                </div>
              </div>

              {/* Live WhatsApp Share Card Preview */}
              <div className="rounded-2xl border border-emerald-200 bg-[#e7ffdb] p-3.5">
                <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-emerald-900/70">
                  Simulasi Kartu Tautan WhatsApp
                </p>
                <div className="overflow-hidden rounded-xl border border-black/10 bg-white shadow-sm">
                  {seoImageUrl && isValidMediaSource(seoImageUrl) && (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={withTemplateAssetVersion(seoImageUrl)}
                      alt="Pratinjau kartu WhatsApp"
                      className="aspect-[1.91/1] w-full object-cover"
                    />
                  )}
                  <div className="p-3">
                    <p className="text-[10px] font-medium text-stone-400">
                      yumna.id/{invitationSlug || "undangan"}
                    </p>
                    <p className="mt-0.5 line-clamp-1 text-xs font-bold text-stone-900">
                      {seoTitle.trim() || invitationTitle || "Undangan Digital"}
                    </p>
                    <p className="mt-0.5 line-clamp-2 text-[11px] text-stone-600">
                      {seoDescription.trim() ||
                        `Dengan penuh suka cita, kami mengundang Anda menghadiri ${invitationTitle}.`}
                    </p>
                  </div>
                </div>
              </div>

              {/* Simulate Guest Name */}
              <div className="border-t border-stone-200 pt-4">
                <label className="mb-1 block text-xs font-semibold text-stone-800">
                  Coba Nama Tamu di Pratinjau
                </label>
                <p className="mb-2 text-[11px] text-stone-500">
                  Ketik contoh nama tamu untuk melihat tampilannya pada sampul undangan.
                </p>
                <input
                  type="text"
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  placeholder="Mis. Bapak Fulan & Keluarga"
                  className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm text-stone-900 focus:border-stone-900 focus:outline-none"
                />
              </div>
            </div>
          )}
        </section>

        {/* Right Panel: Live Modern Preview Frame */}
        <section
          className={cn(
            "min-w-0 max-w-full lg:col-span-6 xl:col-span-7",
            mobileView !== "preview" && "hidden lg:block"
          )}
        >
          <div className="space-y-3 lg:sticky lg:top-20">
            {/* Preview Control Bar */}
            <div className="mx-auto max-w-[520px] space-y-2 rounded-2xl border border-stone-200 bg-white p-2.5 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1 rounded-xl bg-stone-100 p-0.5">
                  <button
                    type="button"
                    onClick={() => {
                      setActivePreviewSectionKey(null);
                      setPreviewStage("cover");
                      previewScrollRef.current?.scrollTo({
                        top: 0,
                        behavior: "smooth",
                      });
                    }}
                    className={cn(
                      "inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition",
                      previewStage === "cover"
                        ? "bg-white text-stone-900 shadow-xs"
                        : "text-stone-600 hover:text-stone-900"
                    )}
                  >
                    <BookOpen className="h-3 w-3" />
                    Sampul
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewStage("body")}
                    className={cn(
                      "inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition",
                      previewStage === "body"
                        ? "bg-white text-stone-900 shadow-xs"
                        : "text-stone-600 hover:text-stone-900"
                    )}
                  >
                    <Eye className="h-3 w-3" />
                    Isi
                  </button>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setMotionReplayKey((k) => k + 1)}
                    title="Putar ulang animasi"
                    className="inline-flex items-center gap-1 rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1.5 text-[11px] font-semibold text-amber-900 transition hover:bg-amber-100"
                  >
                    <RefreshCw className="h-3 w-3" />
                    <span className="hidden sm:inline">Ulang Animasi</span>
                  </button>
                  <div className="flex items-center gap-1 rounded-xl bg-stone-100 p-0.5">
                    <button
                      type="button"
                      onClick={() => setPreviewDevice("mobile")}
                      className={cn(
                        "inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-[11px] font-semibold transition",
                        previewDevice === "mobile"
                          ? "bg-stone-900 text-amber-100"
                          : "text-stone-600 hover:text-stone-900"
                      )}
                    >
                      <Smartphone className="h-3 w-3" />
                      HP
                    </button>
                    <button
                      type="button"
                      onClick={() => setPreviewDevice("wide")}
                      className={cn(
                        "inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-[11px] font-semibold transition",
                        previewDevice === "wide"
                          ? "bg-stone-900 text-amber-100"
                          : "text-stone-600 hover:text-stone-900"
                      )}
                    >
                      <Monitor className="h-3 w-3" />
                      Lebar
                    </button>
                  </div>
                </div>
              </div>

              {/* Quick Live Guest Name Bar */}
              <div className="flex items-center gap-2 border-t border-stone-100 pt-2">
                <span className="shrink-0 text-[10px] font-semibold text-stone-500">
                  Tes Tamu:
                </span>
                <input
                  type="text"
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  placeholder="Mis. Bapak Fulan & Keluarga"
                  className="min-w-0 flex-1 rounded-lg border border-stone-200 bg-stone-50 px-2.5 py-1 text-[11px] text-stone-900 focus:border-stone-900 focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            {/* Phone / Wide Preview Frame */}
            <div
              className={cn(
                "mx-auto overflow-hidden border bg-white shadow-2xl transition-all duration-300",
                previewDevice === "mobile"
                  ? "max-w-[400px] rounded-[2.4rem] border-[8px] border-stone-900"
                  : "max-w-[540px] rounded-3xl border-stone-300"
              )}
            >
              {/* Subtle Phone Top Chrome */}
              <div className="flex items-center justify-between border-b border-stone-200 bg-stone-50 px-4 py-2 text-[10px] text-stone-500">
                <span className="flex items-center gap-1.5 font-semibold text-stone-700">
                  <span className="h-2 w-2 rounded-full bg-emerald-500" />
                  Pratinjau Langsung
                </span>
                <span className="max-w-[210px] truncate font-mono">
                  yumna.id/{invitationSlug || "undangan"}
                </span>
              </div>

              <div
                ref={previewScrollRef}
                className="max-h-[70vh] overflow-y-auto scroll-smooth luxury-scrollbar"
              >
                <TemplateRenderer
                  key={`${activeSchema.templateSlug}-${previewStage}-${motionReplayKey}`}
                  schema={activeSchema}
                  data={deferredData}
                  sectionStates={deferredSectionStates}
                  themeConfig={deferredThemeConfig}
                  guestName={guestName}
                  mode="studio"
                  initialOpened={previewStage === "body"}
                  entitlements={
                    !isAdmin &&
                    initialPackageInfo?.isPaidActive &&
                    initialPackageInfo.entitlements
                      ? {
                          maxPhotos: initialPackageInfo.entitlements.maxPhotos,
                          maxVideos: initialPackageInfo.entitlements.maxVideos,
                          allowMusic: initialPackageInfo.entitlements.allowMusic,
                          allowDigitalGift:
                            initialPackageInfo.entitlements.allowDigitalGift,
                          allowVideo: initialPackageInfo.entitlements.allowVideo,
                        }
                      : undefined
                  }
                />
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Mobile Sticky Bottom Action Bar (Clear Labels for Phone Users) */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-stone-200 bg-white/95 px-3 py-2.5 shadow-[0_-8px_24px_rgba(0,0,0,0.06)] backdrop-blur-md lg:hidden">
        <div className="mx-auto flex max-w-lg items-center gap-2">
          <button
            type="button"
            onClick={() =>
              setMobileView((v) => (v === "editor" ? "preview" : "editor"))
            }
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-stone-300 bg-stone-50 px-3 py-2.5 text-xs font-semibold text-stone-800"
          >
            {mobileView === "editor" ? (
              <>
                <Eye className="h-3.5 w-3.5" />
                Lihat Hasil
              </>
            ) : (
              <>
                <Sliders className="h-3.5 w-3.5" />
                Kembali Edit
              </>
            )}
          </button>

          {isAuthenticated ? (
            <>
              <button
                type="button"
                disabled={saveStatus === "saving"}
                onClick={() => void persistInvitation()}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-stone-900 px-3 py-2.5 text-xs font-semibold text-amber-100 disabled:opacity-60"
              >
                {saveStatus === "saving" ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Save className="h-3.5 w-3.5" />
                )}
                {invitationId ? "Simpan" : "Simpan Draft"}
              </button>

              {invitationId && (
                <button
                  type="button"
                  disabled={publishing}
                  onClick={handlePublishAction}
                  className={cn(
                    "inline-flex flex-1 items-center justify-center gap-1 rounded-xl px-2.5 py-2.5 text-xs font-semibold disabled:opacity-60",
                    isAdmin
                      ? "bg-emerald-700 text-white"
                      : "border border-[#c59b52] bg-[#fbf7ef] text-[#14100d]"
                  )}
                >
                  {publishing ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : isAdmin ? (
                    <Globe className="h-3.5 w-3.5" />
                  ) : (
                    <MessageCircle className="h-3.5 w-3.5 text-[#9a7330]" />
                  )}
                  <span className="truncate">
                    {isAdmin
                      ? invStatus === "PUBLISHED"
                        ? "Aktif"
                        : "Terbitkan"
                      : invStatus === "READY"
                        ? "Konfirmasi WA"
                        : "Publish"}
                  </span>
                </button>
              )}
            </>
          ) : (
            <Link
              href={`/login?callbackUrl=${encodeURIComponent(
                `/studio?template=${activeSchema.templateSlug}`
              )}`}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-stone-900 px-3 py-2.5 text-xs font-semibold text-amber-100"
            >
              Masuk untuk Simpan
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
