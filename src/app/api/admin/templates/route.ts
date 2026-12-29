import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { CACHE_TAGS, invalidateCacheTags } from "@/lib/cache";
import { db } from "@/lib/db";
import { recordAuditLog } from "@/lib/security";
import { slugify } from "@/lib/utils";
import { TEMPLATE_VERSION_PRESETS } from "@/modules/templates/presets";
import {
  buildCompleteStarterSection,
  getAdminThemePresetById,
} from "@/modules/templates/theme-presets";
import type { PersistedSectionConfig } from "@/modules/templates/repository";
import type { SectionComponentKey } from "@/modules/templates/types";

const createTemplateSchema = z.object({
  name: z.string().trim().min(2, "Nama template minimal 2 karakter.").max(80),
  categoryId: z.string().min(1, "Kategori wajib dipilih."),
  basePrice: z.number().int().min(0).default(0),
  description: z.string().trim().max(500).optional().or(z.literal("")),
  starterPresetSlug: z.string().optional().or(z.literal("")),
  themePresetId: z.string().optional().or(z.literal("")),
  selectedComponents: z.array(z.string()).optional(),
});

const updateTemplateSchema = z.object({
  id: z.string().min(1),
  name: z.string().trim().min(2).max(80).optional(),
  categoryId: z.string().min(1).optional(),
  basePrice: z.number().int().min(0).optional(),
  isFeatured: z.boolean().optional(),
  status: z.enum(["DRAFT", "ACTIVE", "INACTIVE", "ARCHIVED"]).optional(),
  description: z.string().trim().max(500).optional(),
  thumbnailUrl: z.string().trim().max(500).nullable().optional(),
});

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json();
  const parsed = createTemplateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Data template baru tidak valid." },
      { status: 400 }
    );
  }

  const baseSlug = slugify(parsed.data.name) || "template-baru";
  let slug = baseSlug;
  const existing = await db.template.findUnique({ where: { slug } });
  if (existing) {
    slug = `${baseSlug}-${Date.now().toString(36).slice(-4)}`;
  }

  const starter = parsed.data.starterPresetSlug
    ? TEMPLATE_VERSION_PRESETS.find(
        (p) => p.templateSlug === parsed.data.starterPresetSlug
      )
    : null;

  const themePreset = getAdminThemePresetById(parsed.data.themePresetId || undefined);

  const defaultDesignConfig =
    themePreset?.designConfig ??
    starter?.designConfig ?? {
      layoutPreset: "velvet_majesty",
      ornamentStyle: "royal",
      stageDarkColor: "#1b130f",
      backgroundColor: "#f6f0e6",
      surfaceColor: "#fffdf9",
      primaryColor: "#2d1e16",
      accentColor: "#c59b52",
      textColor: "#2b211b",
      fontStyle: "serif",
      allowCustomerColorChange: true,
      allowCustomerFontChange: true,
    };

  const builtWizardSections =
    parsed.data.selectedComponents && parsed.data.selectedComponents.length > 0
      ? (() => {
          const usedKeys: string[] = [];
          return parsed.data.selectedComponents.map((comp, idx) => {
            const sec = buildCompleteStarterSection(
              comp as SectionComponentKey,
              usedKeys,
              (idx + 1) * 10
            );
            usedKeys.push(sec.sectionKey);
            return sec;
          });
        })()
      : null;

  const starterSections = builtWizardSections ?? starter?.sections ?? [
    {
      sectionKey: "cover",
      componentKey: "cover",
      label: "Gerbang Sampul & Pembuka",
      description: "Sampul layar penuh dengan judul kaligrafi.",
      isRequired: true,
      isDefaultVisible: true,
      isReorderable: false,
      sortOrder: 10,
      fields: [
        {
          fieldKey: "eyebrow_text",
          label: "Tajuk Kecil Atas",
          type: "TEXT" as const,
          isRequired: false,
          defaultValue: "Undangan Digital",
          sortOrder: 1,
        },
        {
          fieldKey: "event_title",
          label: "Judul Acara",
          type: "TEXT" as const,
          isRequired: true,
          defaultValue: parsed.data.name,
          sortOrder: 2,
        },
        {
          fieldKey: "event_subtitle",
          label: "Pengantar Singkat",
          type: "TEXTAREA" as const,
          isRequired: false,
          defaultValue: "Dengan hormat kami mengundang kehadiran Bapak/Ibu/Saudara/i.",
          sortOrder: 3,
        },
        {
          fieldKey: "cover_photo_url",
          label: "Foto Sampul Utama",
          type: "IMAGE" as const,
          isRequired: false,
          defaultValue: "/images/templates/wedding-royal-cover.jpg",
          sortOrder: 4,
        },
      ],
    },
    {
      sectionKey: "closing",
      componentKey: "closing",
      label: "Penutup & Salam",
      description: "Ucapan terima kasih di bagian akhir.",
      isRequired: true,
      isDefaultVisible: true,
      isReorderable: false,
      sortOrder: 90,
      fields: [
        {
          fieldKey: "closing_message",
          label: "Ucapan Terima Kasih",
          type: "RICH_TEXT" as const,
          isRequired: true,
          defaultValue: "Atas kehadiran dan doa restu Anda, kami ucapkan terima kasih.",
          sortOrder: 1,
        },
        {
          fieldKey: "closing_signature",
          label: "Tanda Tangan",
          type: "TEXT" as const,
          isRequired: false,
          defaultValue: "Kami yang berbahagia",
          sortOrder: 2,
        },
      ],
    },
  ];

  const created = await db.$transaction(async (tx) => {
    const template = await tx.template.create({
      data: {
        categoryId: parsed.data.categoryId,
        name: parsed.data.name,
        slug,
        description: parsed.data.description || null,
        basePrice: parsed.data.basePrice,
        status: "DRAFT",
        isFeatured: false,
      },
    });

    const version = await tx.templateVersion.create({
      data: {
        templateId: template.id,
        version: "1.0.0",
        versionNumber: 1,
        changelog: "Versi awal dibuat melalui Admin Template Builder",
        designConfig: defaultDesignConfig as unknown as object,
        status: "PUBLISHED",
        publishedAt: new Date(),
      },
    });

    for (const sec of starterSections) {
      const fieldMeta: PersistedSectionConfig["fieldMeta"] = {};
      for (const f of sec.fields) {
        if ("subFields" in f && Array.isArray(f.subFields) && f.subFields.length > 0) {
          fieldMeta[f.fieldKey] = {
            subFields: f.subFields,
            isCustomerEditable: true,
          };
        }
      }
      const sectionConfig: PersistedSectionConfig = {
        allowCustomerHide: !sec.isRequired,
        fieldMeta: Object.keys(fieldMeta).length > 0 ? fieldMeta : undefined,
      };

      const savedSec = await tx.templateSection.create({
        data: {
          templateVersionId: version.id,
          sectionKey: sec.sectionKey,
          componentKey: sec.componentKey,
          label: sec.label,
          description: sec.description ?? null,
          isRequired: sec.isRequired,
          isDefaultVisible: sec.isDefaultVisible,
          isReorderable: sec.isReorderable,
          sortOrder: sec.sortOrder,
          config: sectionConfig as unknown as object,
        },
      });

      if (sec.fields.length > 0) {
        await tx.templateField.createMany({
          data: sec.fields.map((f) => ({
            templateSectionId: savedSec.id,
            fieldKey: f.fieldKey,
            label: f.label,
            type: f.type,
            placeholder: f.placeholder ?? null,
            helpText: f.helpText ?? null,
            isRequired: f.isRequired,
            defaultValue: (f.defaultValue ?? undefined) as object | undefined,
            validationRules: (f.validationRules ?? undefined) as object | undefined,
            options: (f.options ?? undefined) as object | undefined,
            displayCondition: (f.displayCondition ?? undefined) as object | undefined,
            fieldGroup: f.fieldGroup ?? null,
            sortOrder: f.sortOrder,
          })),
        });
      }
    }

    return template;
  });

  await recordAuditLog({
    actorId: session.user.id,
    action: "TEMPLATE_CREATE",
    entityType: "Template",
    entityId: created.id,
    metadata: { name: created.name, slug: created.slug },
  });

  invalidateCacheTags(
    CACHE_TAGS.templates,
    CACHE_TAGS.templateSchemas,
    CACHE_TAGS.categories
  );
  return NextResponse.json({ template: created }, { status: 201 });
}

export async function PATCH(request: Request) {
  const session = await auth();
  if (!session?.user?.id || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json();
  const parsed = updateTemplateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Data template tidak valid." }, { status: 400 });
  }

  const { id, ...rest } = parsed.data;
  let syncedDemoConfig: object | undefined;
  if (typeof rest.thumbnailUrl === "string" && rest.thumbnailUrl.trim()) {
    const existing = await db.template.findUnique({
      where: { id },
      select: { demoConfig: true },
    });
    if (existing?.demoConfig && typeof existing.demoConfig === "object") {
      syncedDemoConfig = {
        ...(existing.demoConfig as Record<string, unknown>),
        coverImageUrl: rest.thumbnailUrl.trim(),
      };
    }
  }

  const updated = await db.template.update({
    where: { id },
    data: {
      ...rest,
      ...(rest.thumbnailUrl !== undefined
        ? { thumbnailUrl: rest.thumbnailUrl?.trim() || null }
        : {}),
      ...(syncedDemoConfig ? { demoConfig: syncedDemoConfig } : {}),
    },
  });

  await recordAuditLog({
    actorId: session.user.id,
    action: "TEMPLATE_UPDATE",
    entityType: "Template",
    entityId: updated.id,
    metadata: rest,
  });

  invalidateCacheTags(
    CACHE_TAGS.templates,
    CACHE_TAGS.templateSchemas,
    CACHE_TAGS.categories
  );
  return NextResponse.json({ template: updated });
}
