"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import {
  Ban,
  ChevronDown,
  ImageIcon,
  ImagePlus,
  Loader2,
  RotateCcw,
  Ruler,
} from "lucide-react";
import { withTemplateAssetVersion } from "../asset-version";
import { getPhotoGuideline } from "../photo-guidelines";
import { uploadImageToNeon } from "../upload-client";
import {
  LEGACY_BG_FIELD_BY_COMPONENT,
  SECTION_BG_NONE_SENTINEL,
  getSectionBgOpacityKey,
  getSectionBgUrlKey,
  resolveSectionBackground,
} from "../section-backgrounds";
import type {
  FieldValue,
  InvitationDataMap,
  TemplateSectionDefinition,
} from "../types";

interface SectionBackgroundControlProps {
  section: TemplateSectionDefinition;
  categorySlug: string;
  data: InvitationDataMap;
  isGuestTrial?: boolean;
  onFieldChange: (fieldKey: string, value: FieldValue) => void;
}

export function SectionBackgroundControl({
  section,
  categorySlug,
  data,
  isGuestTrial = false,
  onFieldChange,
}: SectionBackgroundControlProps) {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [needsAuth, setNeedsAuth] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const bgKey = getSectionBgUrlKey(section.sectionKey);
  const opacityKey = getSectionBgOpacityKey(section.sectionKey);
  const resolved = resolveSectionBackground(section, data, categorySlug);
  const guideline = getPhotoGuideline(
    section.componentKey === "cover"
      ? "cover_photo_url"
      : section.componentKey === "closing"
        ? "closing_photo_url"
        : `bg_${section.sectionKey}`
  );

  const sourceBadge =
    resolved.source === "user"
      ? { label: "Background Anda", cls: "bg-emerald-100 text-emerald-800" }
      : resolved.source === "admin"
        ? { label: "Bawaan Template", cls: "bg-amber-100 text-amber-800" }
        : resolved.source === "none"
          ? { label: "Bersih (Default)", cls: "bg-stone-200 text-stone-700" }
          : { label: "Bawaan Sistem", cls: "bg-sky-100 text-sky-800" };

  function syncLegacyIfNeeded(nextUrl: string) {
    if (
      section.componentKey === "cover" ||
      section.componentKey === "closing"
    ) {
      const legacyKey = LEGACY_BG_FIELD_BY_COMPONENT[section.componentKey];
      if (legacyKey && nextUrl !== SECTION_BG_NONE_SENTINEL) {
        onFieldChange(legacyKey, nextUrl);
      }
    }
  }

  async function handleUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setUploadError(null);
    setNeedsAuth(false);

    // Guest trial mode: local preview only (0 bytes uploaded to Neon!)
    if (isGuestTrial) {
      const localUrl = URL.createObjectURL(file);
      onFieldChange(bgKey, localUrl);
      syncLegacyIfNeeded(localUrl);
      return;
    }

    setUploading(true);
    try {
      const res = await uploadImageToNeon(file, `bg_${section.sectionKey}`);
      if (res.asset) {
        onFieldChange(bgKey, res.asset.url);
        syncLegacyIfNeeded(res.asset.url);
      } else {
        setUploadError(res.error ?? "Gagal mengunggah foto background.");
        setNeedsAuth(Boolean(res.requiresAuth));
      }
    } finally {
      setUploading(false);
    }
  }

  function handleResetToDefault() {
    onFieldChange(bgKey, "");
    onFieldChange(opacityKey, undefined);
    const legacyKey = LEGACY_BG_FIELD_BY_COMPONENT[section.componentKey];
    if (
      legacyKey &&
      section.componentKey !== "cover" &&
      section.componentKey !== "closing"
    ) {
      onFieldChange(legacyKey, "");
    }
  }

  return (
    <div className="rounded-xl border border-stone-200 bg-stone-50/80">
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left transition hover:bg-stone-100/70"
      >
        <div className="flex min-w-0 items-center gap-2">
          {resolved.imageUrl ? (
            <div className="h-7 w-10 shrink-0 overflow-hidden rounded border border-stone-200 bg-stone-200">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={withTemplateAssetVersion(resolved.imageUrl)}
                alt={`Background ${section.label}`}
                className="h-full w-full object-cover"
              />
            </div>
          ) : (
            <div className="flex h-7 w-10 shrink-0 items-center justify-center rounded border border-dashed border-stone-300 bg-white text-stone-400">
              <ImageIcon className="h-3.5 w-3.5" />
            </div>
          )}
          <div className="min-w-0">
            <p className="truncate text-[11px] font-semibold text-stone-800">
              Background Bagian
            </p>
            <span
              className={`inline-block rounded-full px-1.5 py-0.5 text-[9px] font-semibold leading-none ${sourceBadge.cls}`}
            >
              {sourceBadge.label}
            </span>
          </div>
        </div>
        <span className="inline-flex shrink-0 items-center gap-1 text-[11px] font-semibold text-stone-600">
          {expanded ? "Tutup" : "Ubah"}
          <ChevronDown
            className={`h-3.5 w-3.5 transition-transform ${expanded ? "rotate-180" : ""}`}
          />
        </span>
      </button>

      {expanded && (
        <div className="border-t border-stone-200/80 p-3">
      <div className="flex items-center gap-3">
        {resolved.imageUrl ? (
          <div className="h-14 w-20 shrink-0 overflow-hidden rounded-lg border border-stone-200 bg-stone-200">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={withTemplateAssetVersion(resolved.imageUrl)}
              alt={`Background ${section.label}`}
              className="h-full w-full object-cover"
            />
          </div>
        ) : (
          <div className="flex h-14 w-20 shrink-0 items-center justify-center rounded-lg border border-dashed border-stone-300 bg-white text-[10px] text-stone-400">
            Polos
          </div>
        )}

        <div className="flex flex-1 flex-wrap items-center gap-1.5">
          <input
            ref={fileRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif,.jpg,.jpeg,.jfif,.png,.webp,.gif"
            onChange={handleUpload}
            className="hidden"
          />
          <button
            type="button"
            disabled={uploading}
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center gap-1 rounded-lg bg-stone-900 px-2.5 py-1.5 text-[11px] font-semibold text-amber-100 hover:bg-stone-800 disabled:opacity-60"
          >
            {uploading ? (
              <Loader2 className="h-3 w-3 animate-spin" />
            ) : (
              <ImagePlus className="h-3 w-3" />
            )}
            Upload Background
          </button>

          {section.componentKey !== "cover" && (
            <button
              type="button"
              onClick={() => onFieldChange(bgKey, SECTION_BG_NONE_SENTINEL)}
              className="inline-flex items-center gap-1 rounded-lg border border-stone-300 bg-white px-2 py-1.5 text-[11px] font-medium text-stone-700 hover:bg-stone-100"
              title="Gunakan warna polos tema tanpa foto"
            >
              <Ban className="h-3 w-3" />
              Polos
            </button>
          )}

          {(resolved.source === "user" || resolved.source === "none") && (
            <button
              type="button"
              onClick={handleResetToDefault}
              className="inline-flex items-center gap-1 rounded-lg border border-amber-300 bg-amber-50 px-2 py-1.5 text-[11px] font-semibold text-amber-900 hover:bg-amber-100"
              title="Kembalikan ke background bawaan sistem/template"
            >
              <RotateCcw className="h-3 w-3" />
              Reset Bawaan
            </button>
          )}
        </div>
      </div>

      {resolved.imageUrl && (
        <div className="mt-2.5 flex items-center justify-between gap-3 border-t border-stone-200/80 pt-2">
          <span className="text-[11px] font-medium text-stone-600">
            Gelap Overlay (Kontras Teks):{" "}
            <strong className="text-stone-900">
              {resolved.overlayOpacity}%
            </strong>
          </span>
          <input
            type="range"
            min={20}
            max={95}
            step={5}
            value={resolved.overlayOpacity}
            onChange={(e) =>
              onFieldChange(opacityKey, Number(e.target.value))
            }
            className="w-28 accent-stone-900"
          />
        </div>
      )}

      <p className="mt-2 flex flex-wrap items-center gap-1 rounded-lg bg-amber-50/80 px-2 py-1 text-[10px] text-amber-900">
        <Ruler className="h-3 w-3 shrink-0 text-amber-700" />
        <span className="font-semibold">
          Rek. {guideline.recommendedSize} (Rasio {guideline.ratio})
        </span>
        <span className="text-amber-800/80">&middot; {guideline.tip}</span>
      </p>

      {resolved.imageUrl?.startsWith("blob:") && (
        <p className="mt-1.5 rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1 text-[10px] font-semibold text-amber-900">
          Pratinjau lokal di browser (belum tersimpan di database). Masuk &amp;
          unggah ulang setelah login agar tersimpan permanen.
        </p>
      )}

      {uploadError && (
        <div className="mt-1.5 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-[11px] text-amber-900">
          <p>{uploadError}</p>
          {needsAuth && (
            <Link
              href={
                typeof window !== "undefined"
                  ? `/login?callbackUrl=${encodeURIComponent(window.location.pathname + window.location.search)}`
                  : "/login?callbackUrl=/studio"
              }
              className="mt-1 inline-block font-semibold underline hover:text-stone-950"
            >
              Masuk ke Akun Sekarang &rarr;
            </Link>
          )}
        </div>
      )}
        </div>
      )}
    </div>
  );
}
