"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  Loader2,
  Plus,
  Sparkles,
  Wrench,
} from "lucide-react";
import { formatRupiah } from "@/lib/utils";
import {
  ADMIN_THEME_PRESETS,
  getRecommendedComponentsForCategory,
} from "@/modules/templates/theme-presets";
import { getAllRegisteredSections } from "@/modules/templates/section-registry";
import type { SectionComponentKey } from "@/modules/templates/types";

interface TemplateRow {
  id: string;
  name: string;
  slug: string;
  categoryName: string;
  basePrice: number;
  isFeatured: boolean;
  status: "DRAFT" | "ACTIVE" | "INACTIVE" | "ARCHIVED";
  usageCount: number;
  latestVersion: string;
}

interface CategoryOption {
  id: string;
  name: string;
  slug: string;
}

interface StarterOption {
  slug: string;
  name: string;
  categoryName: string;
}

export function TemplatesManager({
  initialTemplates,
  categories,
}: {
  initialTemplates: TemplateRow[];
  categories: CategoryOption[];
  starterPresets: StarterOption[];
}) {
  const router = useRouter();
  const [templates, setTemplates] = useState<TemplateRow[]>(initialTemplates);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [cloningId, setCloningId] = useState<string | null>(null);

  // 3-Step Visual Creation Wizard state
  const [showWizard, setShowWizard] = useState(false);
  const [wizardStep, setWizardStep] = useState<1 | 2 | 3>(1);
  const [name, setName] = useState("");
  const [categoryId, setCategoryId] = useState(categories[0]?.id ?? "");
  const [basePrice] = useState(0);
  const [themePresetId, setThemePresetId] = useState(
    ADMIN_THEME_PRESETS[0]?.id ?? "royal-velvet-gold"
  );
  const [selectedComponents, setSelectedComponents] = useState<
    SectionComponentKey[]
  >(() => getRecommendedComponentsForCategory(categories[0]?.slug));
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const allSections = getAllRegisteredSections().filter(
    (s) => s.componentKey !== "music" && s.componentKey !== "guestbook"
  );

  function handleCategoryChange(nextCatId: string) {
    setCategoryId(nextCatId);
    const cat = categories.find((c) => c.id === nextCatId);
    setSelectedComponents(getRecommendedComponentsForCategory(cat?.slug));
  }

  function toggleComponent(key: SectionComponentKey) {
    if (key === "cover" || key === "closing") return;
    setSelectedComponents((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  }

  async function patchTemplate(
    id: string,
    payload: Partial<Pick<TemplateRow, "isFeatured" | "status" | "basePrice">>
  ) {
    setSavingId(id);
    try {
      const res = await fetch("/api/admin/templates", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, ...payload }),
      });
      if (res.ok) {
        setTemplates((prev) =>
          prev.map((t) => (t.id === id ? { ...t, ...payload } : t))
        );
      }
    } finally {
      setSavingId(null);
    }
  }

  async function handleCloneTemplate(id: string) {
    setCloningId(id);
    setError(null);
    try {
      const res = await fetch(`/api/admin/templates/${id}/clone`, {
        method: "POST",
      });
      const data = (await res.json()) as {
        error?: string;
        template?: { id: string };
      };
      if (res.ok && data.template) {
        router.push(`/admin/templates/${data.template.id}`);
      } else {
        setError(data.error ?? "Gagal menduplikasi template.");
      }
    } finally {
      setCloningId(null);
    }
  }

  async function handleCreateTemplate() {
    if (!name.trim() || !categoryId) {
      setError("Isi nama template terlebih dahulu.");
      setWizardStep(1);
      return;
    }
    setCreating(true);
    setError(null);
    try {
      // Ensure cover is first and closing is last
      const middle = selectedComponents.filter(
        (k) => k !== "cover" && k !== "closing"
      );
      const ordered: SectionComponentKey[] = ["cover", ...middle, "closing"];

      const res = await fetch("/api/admin/templates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          categoryId,
          basePrice,
          themePresetId,
          selectedComponents: ordered,
        }),
      });
      const data = (await res.json()) as {
        error?: string;
        template?: { id: string };
      };
      if (!res.ok || !data.template) {
        setError(data.error ?? "Gagal membuat template baru.");
        setCreating(false);
        return;
      }
      router.push(`/admin/templates/${data.template.id}`);
    } catch {
      setError("Koneksi gagal.");
      setCreating(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-stone-500">
          Total {templates.length} template terdaftar di Neon PostgreSQL.
        </p>
        <button
          type="button"
          onClick={() => {
            setShowWizard((prev) => !prev);
            setWizardStep(1);
            setError(null);
          }}
          className="inline-flex items-center gap-1.5 rounded-xl bg-stone-900 px-4 py-2 text-xs font-semibold text-amber-100 hover:bg-stone-800"
        >
          <Plus className="h-3.5 w-3.5" />
          {showWizard ? "Tutup Wizard" : "Buat Template Baru (3 Langkah)"}
        </button>
      </div>

      {showWizard && (
        <div className="space-y-5 rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
          {/* Wizard Step Indicator */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-200 pb-4">
            <div>
              <h2 className="font-display text-xl font-bold text-stone-900">
                Buat Template Baru — Langkah {wizardStep} dari 3
              </h2>
              <p className="text-xs text-stone-500">
                {wizardStep === 1 &&
                  "Tentukan nama, kategori acara, dan harga dasar template."}
                {wizardStep === 2 &&
                  "Pilih paket gaya visual & palet warna siap pakai (1-klik)."}
                {wizardStep === 3 &&
                  "Centang bagian undangan yang ingin disertakan. Semua field akan dibuat otomatis!"}
              </p>
            </div>
            <div className="flex items-center gap-1.5 text-[11px] font-semibold">
              {[
                { step: 1 as const, label: "1. Info" },
                { step: 2 as const, label: "2. Tema" },
                { step: 3 as const, label: "3. Bagian" },
              ].map((item) => (
                <button
                  key={item.step}
                  type="button"
                  onClick={() => setWizardStep(item.step)}
                  className={`rounded-full px-3 py-1 transition ${
                    wizardStep === item.step
                      ? "bg-stone-900 text-amber-100"
                      : wizardStep > item.step
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-stone-100 text-stone-500"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">
              {error}
            </p>
          )}

          {/* STEP 1: BASIC INFO */}
          {wizardStep === 1 && (
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-semibold text-stone-700">
                  Nama Template
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Mis. Kirana Velvet Gold"
                  className="mt-1.5 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700">
                  Kategori Acara
                </label>
                <select
                  value={categoryId}
                  onChange={(e) => handleCategoryChange(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700">
                  Harga Template
                </label>
                <div className="mt-1.5 rounded-xl border border-amber-200 bg-amber-50/70 px-3.5 py-2.5 text-xs leading-relaxed text-amber-900">
                  Harga otomatis mengikuti <strong>Paket aktif</strong> (Basic /
                  Premium / Exclusive). Kelola harga di{" "}
                  <Link href="/admin/packages" className="font-bold underline">
                    Paket &amp; Kupon
                  </Link>
                  .
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: 1-CLICK THEME PRESETS */}
          {wizardStep === 2 && (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {ADMIN_THEME_PRESETS.map((preset) => {
                const isSelected = themePresetId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => setThemePresetId(preset.id)}
                    className={`rounded-2xl border p-3.5 text-left transition ${
                      isSelected
                        ? "border-stone-900 bg-amber-50/50 ring-2 ring-stone-900/15"
                        : "border-stone-200 bg-white hover:border-stone-400"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        {preset.swatches.map((hex, i) => (
                          <span
                            key={i}
                            className="h-5 w-5 rounded-full border border-stone-300 shadow-xs"
                            style={{ backgroundColor: hex }}
                          />
                        ))}
                      </div>
                      {isSelected && (
                        <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-stone-900 text-amber-200">
                          <Check className="h-3 w-3" />
                        </span>
                      )}
                    </div>
                    <p className="mt-2.5 text-xs font-bold text-stone-900">
                      {preset.name}
                    </p>
                    <p className="mt-0.5 text-[11px] leading-snug text-stone-500">
                      {preset.tagline}
                    </p>
                  </button>
                );
              })}
            </div>
          )}

          {/* STEP 3: SECTION CHECKLIST */}
          {wizardStep === 3 && (
            <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {allSections.map((sec) => {
                const isLocked =
                  sec.componentKey === "cover" ||
                  sec.componentKey === "closing";
                const checked =
                  isLocked || selectedComponents.includes(sec.componentKey);
                return (
                  <button
                    key={sec.componentKey}
                    type="button"
                    onClick={() => toggleComponent(sec.componentKey)}
                    className={`flex items-start gap-2.5 rounded-xl border p-3 text-left transition ${
                      checked
                        ? "border-stone-900 bg-stone-50"
                        : "border-stone-200 bg-white opacity-70 hover:opacity-100"
                    }`}
                  >
                    <span
                      className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                        checked
                          ? "border-stone-900 bg-stone-900 text-white"
                          : "border-stone-300 bg-white"
                      }`}
                    >
                      {checked && <Check className="h-3 w-3" />}
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-stone-900">
                        {sec.label}
                        {isLocked && (
                          <span className="ml-1.5 rounded bg-stone-200 px-1.5 py-0.5 text-[9px] font-bold uppercase text-stone-600">
                            Wajib
                          </span>
                        )}
                      </p>
                      <p className="mt-0.5 line-clamp-2 text-[11px] text-stone-500">
                        {sec.description}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {/* Wizard Navigation Buttons */}
          <div className="flex items-center justify-between border-t border-stone-200 pt-4">
            {wizardStep > 1 ? (
              <button
                type="button"
                onClick={() =>
                  setWizardStep((prev) => (prev === 3 ? 2 : 1))
                }
                className="inline-flex items-center gap-1.5 rounded-xl border border-stone-300 bg-white px-4 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-50"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Kembali
              </button>
            ) : (
              <span />
            )}

            {wizardStep < 3 ? (
              <button
                type="button"
                onClick={() => {
                  if (wizardStep === 1 && !name.trim()) {
                    setError("Masukkan nama template terlebih dahulu.");
                    return;
                  }
                  setError(null);
                  setWizardStep((prev) => (prev === 1 ? 2 : 3));
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-stone-900 px-5 py-2.5 text-xs font-semibold text-amber-100 hover:bg-stone-800"
              >
                Lanjut
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            ) : (
              <button
                type="button"
                disabled={creating}
                onClick={handleCreateTemplate}
                className="inline-flex items-center gap-2 rounded-xl bg-stone-900 px-5 py-2.5 text-xs font-semibold text-amber-100 hover:bg-stone-800 disabled:opacity-60"
              >
                {creating && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                Buat &amp; Buka Editor Visual &rarr;
              </button>
            )}
          </div>
        </div>
      )}

      {/* Mobile Card List */}
      <div className="space-y-3 md:hidden">
        {templates.map((tpl) => (
          <div
            key={tpl.id}
            className="space-y-3 rounded-2xl border border-stone-200 bg-white p-4 text-xs shadow-xs"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-stone-900">
                  {tpl.name}
                </p>
                <p className="truncate font-mono text-[11px] text-stone-500">
                  /{tpl.slug} &middot; v{tpl.latestVersion}
                </p>
              </div>
              <button
                type="button"
                disabled={savingId === tpl.id}
                onClick={() =>
                  patchTemplate(tpl.id, { isFeatured: !tpl.isFeatured })
                }
                className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                  tpl.isFeatured
                    ? "bg-amber-100 text-amber-800"
                    : "bg-stone-100 text-stone-500"
                }`}
              >
                <Sparkles className="h-3 w-3" />
                {tpl.isFeatured ? "Unggulan" : "Reguler"}
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="rounded-full bg-stone-100 px-2.5 py-1 text-[11px] font-medium text-stone-700">
                  {tpl.categoryName}
                </span>
                <Link
                  href="/admin/packages"
                  className="rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-medium text-amber-900"
                >
                  Sesuai Paket
                </Link>
              </div>
              <select
                value={tpl.status}
                disabled={savingId === tpl.id}
                onChange={(e) =>
                  patchTemplate(tpl.id, {
                    status: e.target.value as TemplateRow["status"],
                  })
                }
                className="rounded-lg border border-stone-300 bg-white px-2.5 py-1 text-xs font-medium"
              >
                <option value="ACTIVE">ACTIVE</option>
                <option value="INACTIVE">INACTIVE</option>
                <option value="DRAFT">DRAFT</option>
              </select>
            </div>

            <div className="flex items-center gap-2 border-t border-stone-100 pt-3">
              <button
                type="button"
                disabled={cloningId === tpl.id}
                onClick={() => handleCloneTemplate(tpl.id)}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-50 disabled:opacity-60"
              >
                {cloningId === tpl.id ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                Duplikat
              </button>
              <Link
                href={`/admin/templates/${tpl.id}`}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-stone-900 px-3 py-2 text-xs font-semibold text-amber-100 hover:bg-stone-800"
              >
                <Wrench className="h-3.5 w-3.5" />
                Buka Builder
              </Link>
            </div>
          </div>
        ))}
      </div>

      {/* Desktop Table */}
      <div className="hidden overflow-hidden rounded-2xl border border-stone-200 bg-white md:block">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-stone-200 bg-stone-50 text-stone-500">
              <tr>
                <th className="px-4 py-3 font-semibold">Template</th>
                <th className="px-4 py-3 font-semibold">Kategori</th>
                <th className="px-4 py-3 font-semibold">Harga</th>
                <th className="px-4 py-3 font-semibold">Versi</th>
                <th className="px-4 py-3 font-semibold">Unggulan</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 text-right font-semibold">Builder</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-200">
              {templates.map((tpl) => (
                <tr key={tpl.id} className="hover:bg-stone-50/70">
                  <td className="px-4 py-3">
                    <p className="font-semibold text-stone-900">{tpl.name}</p>
                    <p className="font-mono text-[11px] text-stone-500">
                      /{tpl.slug}
                    </p>
                  </td>
                  <td className="px-4 py-3 text-stone-700">{tpl.categoryName}</td>
                  <td className="px-4 py-3 text-stone-600">
                    <Link
                      href="/admin/packages"
                      className="rounded-full bg-stone-100 px-2.5 py-1 text-[11px] font-medium text-stone-700 hover:bg-amber-50 hover:text-amber-900"
                    >
                      Sesuai Paket
                    </Link>
                  </td>
                  <td className="px-4 py-3 font-mono text-stone-600">
                    v{tpl.latestVersion}
                  </td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      disabled={savingId === tpl.id}
                      onClick={() =>
                        patchTemplate(tpl.id, { isFeatured: !tpl.isFeatured })
                      }
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                        tpl.isFeatured
                          ? "bg-amber-100 text-amber-800"
                          : "bg-stone-100 text-stone-500"
                      }`}
                    >
                      <Sparkles className="h-3 w-3" />
                      {tpl.isFeatured ? "Unggulan" : "Reguler"}
                    </button>
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={tpl.status}
                      disabled={savingId === tpl.id}
                      onChange={(e) =>
                        patchTemplate(tpl.id, {
                          status: e.target.value as TemplateRow["status"],
                        })
                      }
                      className="rounded-lg border border-stone-300 bg-white px-2.5 py-1 text-xs font-medium"
                    >
                      <option value="ACTIVE">ACTIVE</option>
                      <option value="INACTIVE">INACTIVE</option>
                      <option value="DRAFT">DRAFT</option>
                    </select>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={cloningId === tpl.id}
                        onClick={() => handleCloneTemplate(tpl.id)}
                        title="Duplikat template ini menjadi varian baru"
                        className="inline-flex items-center gap-1 rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-stone-700 hover:bg-stone-50 disabled:opacity-60"
                      >
                        {cloningId === tpl.id ? (
                          <Loader2 className="h-3 w-3 animate-spin" />
                        ) : (
                          <Copy className="h-3 w-3" />
                        )}
                        Duplikat
                      </button>
                      <Link
                        href={`/admin/templates/${tpl.id}`}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-stone-900 px-3 py-1.5 text-[11px] font-semibold text-amber-100 hover:bg-stone-800"
                      >
                        <Wrench className="h-3 w-3" />
                        Buka Builder
                      </Link>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
