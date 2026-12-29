import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";

export const maxDuration = 30;
import { auth } from "@/lib/auth";
import { CACHE_TAGS, invalidateCacheTags } from "@/lib/cache";
import { db } from "@/lib/db";
import { recordAuditLog } from "@/lib/security";
import {
  fieldTypeValues,
  sectionStyleConfigSchema,
  templateSubFieldSchema,
  templateThemeConfigSchema,
} from "@/modules/templates/schema";
import type { PersistedSectionConfig } from "@/modules/templates/repository";

const builderFieldSchema = z.object({
  fieldKey: z
    .string()
    .trim()
    .min(1)
    .regex(/^[a-z0-9_]+$/, "fieldKey hanya boleh huruf kecil, angka, dan underscore."),
  label: z.string().trim().min(1),
  type: z.enum(fieldTypeValues),
  placeholder: z.string().optional().nullable(),
  helpText: z.string().optional().nullable(),
  isRequired: z.boolean().default(false),
  isCustomerEditable: z.boolean().optional().default(true),
  defaultValue: z.unknown().optional(),
  options: z
    .array(z.object({ label: z.string(), value: z.string() }))
    .optional()
    .nullable(),
  subFields: z.array(templateSubFieldSchema).optional().nullable(),
  validationRules: z
    .object({
      minLength: z.number().int().nonnegative().optional(),
      maxLength: z.number().int().positive().optional(),
      min: z.number().optional(),
      max: z.number().optional(),
      pattern: z.string().optional(),
    })
    .optional()
    .nullable(),
  displayCondition: z
    .object({
      fieldKey: z.string(),
      equals: z.union([z.string(), z.boolean(), z.number()]),
    })
    .optional()
    .nullable(),
  fieldGroup: z.string().optional().nullable(),
  sortOrder: z.number().int().nonnegative().default(0),
});

const builderSectionSchema = z.object({
  sectionKey: z
    .string()
    .trim()
    .min(1)
    .regex(/^[a-z0-9_]+$/, "sectionKey hanya boleh huruf kecil, angka, dan underscore."),
  componentKey: z.string().trim().min(1),
  label: z.string().trim().min(1),
  description: z.string().optional().nullable(),
  isRequired: z.boolean().default(false),
  isDefaultVisible: z.boolean().default(true),
  isReorderable: z.boolean().default(true),
  allowCustomerHide: z.boolean().optional().default(true),
  styleConfig: sectionStyleConfigSchema.nullable(),
  sortOrder: z.number().int().nonnegative().default(0),
  fields: z.array(builderFieldSchema),
});

const builderSaveSchema = z.object({
  name: z.string().trim().min(2).max(80),
  categoryId: z.string().min(1),
  basePrice: z.number().int().min(0),
  description: z.string().trim().max(500).optional().nullable(),
  thumbnailUrl: z.string().trim().max(500).optional().nullable(),
  isFeatured: z.boolean(),
  status: z.enum(["DRAFT", "ACTIVE", "INACTIVE", "ARCHIVED"]),
  versionId: z.string().optional(),
  createNewVersion: z.boolean().default(false),
  changelog: z.string().trim().max(300).optional(),
  designConfig: templateThemeConfigSchema,
  sections: z.array(builderSectionSchema).min(1, "Minimal harus memiliki 1 section."),
});

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await context.params;
  const template = await db.template.findFirst({
    where: { id, deletedAt: null },
    include: {
      category: { select: { id: true, name: true, slug: true } },
      versions: {
        orderBy: [{ versionNumber: "desc" }],
        include: {
          sections: {
            orderBy: [{ sortOrder: "asc" }],
            include: {
              fields: { orderBy: [{ sortOrder: "asc" }] },
            },
          },
        },
      },
    },
  });

  if (!template) {
    return NextResponse.json(
      { error: "Template tidak ditemukan." },
      { status: 404 }
    );
  }

  return NextResponse.json({ template });
}

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await context.params;
  const body = await request.json();
  const parsed = builderSaveSchema.safeParse(body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    const issuePath = firstIssue?.path.length
      ? firstIssue.path.join(".")
      : "payload";
    return NextResponse.json(
      {
        error: `Konfigurasi Template Builder tidak valid (${issuePath}: ${firstIssue?.message ?? "periksa kembali isian"}).`,
        details: parsed.error.flatten(),
      },
      { status: 400 }
    );
  }

  const existing = await db.template.findFirst({
    where: { id, deletedAt: null },
    include: {
      versions: {
        orderBy: [{ versionNumber: "desc" }],
        take: 1,
      },
    },
  });

  if (!existing) {
    return NextResponse.json(
      { error: "Template tidak ditemukan." },
      { status: 404 }
    );
  }

  const payload = parsed.data;

  // Reject duplicate sectionKey or fieldKey cleanly before hitting DB unique constraints
  const seenSectionKeys = new Set<string>();
  for (const sec of payload.sections) {
    if (seenSectionKeys.has(sec.sectionKey)) {
      return NextResponse.json(
        { error: `Key bagian duplikat: "${sec.sectionKey}". Setiap bagian harus memiliki key unik.` },
        { status: 400 }
      );
    }
    seenSectionKeys.add(sec.sectionKey);
    const seenFieldKeys = new Set<string>();
    for (const f of sec.fields) {
      if (seenFieldKeys.has(f.fieldKey)) {
        return NextResponse.json(
          { error: `Key field duplikat "${f.fieldKey}" pada bagian "${sec.label}".` },
          { status: 400 }
        );
      }
      seenFieldKeys.add(f.fieldKey);
    }
  }

  const latestVersion = existing.versions[0];

  const existingDemo =
    existing.demoConfig && typeof existing.demoConfig === "object"
      ? (existing.demoConfig as Record<string, unknown>)
      : null;

  const syncedThumbnail = payload.thumbnailUrl?.trim() || null;

  const syncedDemoConfig = existingDemo
    ? {
        ...existingDemo,
        ...(syncedThumbnail ? { coverImageUrl: syncedThumbnail } : {}),
        themeBg: payload.designConfig.backgroundColor,
        themeSurface: payload.designConfig.surfaceColor,
        themePrimary: payload.designConfig.primaryColor,
        themeAccent: payload.designConfig.accentColor,
        themeText: payload.designConfig.textColor,
        stageDarkColor: payload.designConfig.stageDarkColor,
      }
    : undefined;

  let savedResult: { targetVersionId: string; targetVersionLabel: string };
  try {
    savedResult = await db.$transaction(
      async (tx) => {
        await tx.template.update({
          where: { id: existing.id },
          data: {
            name: payload.name,
            categoryId: payload.categoryId,
            basePrice: payload.basePrice,
            description: payload.description || null,
            thumbnailUrl: syncedThumbnail,
            isFeatured: payload.isFeatured,
            status: payload.status,
            ...(syncedDemoConfig
              ? { demoConfig: syncedDemoConfig as unknown as object }
              : {}),
          },
        });

        let targetVersionId: string;
        let targetVersionLabel: string;

        if (payload.createNewVersion || !latestVersion) {
          const nextNum = (latestVersion?.versionNumber ?? 0) + 1;
          targetVersionLabel = `${nextNum}.0.0`;

          const createdVersion = await tx.templateVersion.create({
            data: {
              templateId: existing.id,
              version: targetVersionLabel,
              versionNumber: nextNum,
              changelog:
                payload.changelog || `Pembaruan versi ${targetVersionLabel}`,
              designConfig: payload.designConfig as unknown as object,
              status: "PUBLISHED",
              publishedAt: new Date(),
            },
          });
          targetVersionId = createdVersion.id;
        } else {
          targetVersionId = payload.versionId || latestVersion.id;
          const updatedVersion = await tx.templateVersion.update({
            where: { id: targetVersionId },
            data: {
              designConfig: payload.designConfig as unknown as object,
              changelog: payload.changelog || latestVersion.changelog,
              status: "PUBLISHED",
              publishedAt: latestVersion.publishedAt ?? new Date(),
            },
          });
          targetVersionLabel = updatedVersion.version;

          // Replace sections & fields cleanly for this version (cascades TemplateField)
          await tx.templateSection.deleteMany({
            where: { templateVersionId: targetVersionId },
          });
        }

        // Batch-insert all sections in 1 query and all fields in 1 query
        // (avoids 30+ sequential round-trips and Prisma 5s transaction timeouts on Neon)
        const sectionRows: Array<{
          id: string;
          templateVersionId: string;
          sectionKey: string;
          componentKey: string;
          label: string;
          description: string | null;
          isRequired: boolean;
          isDefaultVisible: boolean;
          isReorderable: boolean;
          sortOrder: number;
          config: object;
        }> = [];
        const fieldRows: Array<{
          templateSectionId: string;
          fieldKey: string;
          label: string;
          type: (typeof payload.sections)[number]["fields"][number]["type"];
          placeholder: string | null;
          helpText: string | null;
          isRequired: boolean;
          defaultValue: object | undefined;
          options: object | undefined;
          validationRules: object | undefined;
          displayCondition: object | undefined;
          fieldGroup: string | null;
          sortOrder: number;
        }> = [];

        for (let sIdx = 0; sIdx < payload.sections.length; sIdx++) {
          const sec = payload.sections[sIdx];
          const sectionId = `sec_${randomUUID().replace(/-/g, "")}`;
          const fieldMeta: PersistedSectionConfig["fieldMeta"] = {};

          for (let fIdx = 0; fIdx < sec.fields.length; fIdx++) {
            const f = sec.fields[fIdx];
            if (
              (f.subFields && f.subFields.length > 0) ||
              f.isCustomerEditable === false
            ) {
              fieldMeta[f.fieldKey] = {
                subFields: f.subFields?.map((sf) => ({
                  key: sf.key,
                  label: sf.label,
                  placeholder: sf.placeholder ?? undefined,
                  type: sf.type,
                })),
                isCustomerEditable: f.isCustomerEditable ?? true,
              };
            }

            fieldRows.push({
              templateSectionId: sectionId,
              fieldKey: f.fieldKey,
              label: f.label,
              type: f.type,
              placeholder: f.placeholder || null,
              helpText: f.helpText || null,
              isRequired: f.isRequired,
              defaultValue: (f.defaultValue ?? undefined) as object | undefined,
              options:
                f.options && f.options.length > 0
                  ? (f.options as unknown as object)
                  : undefined,
              validationRules: f.validationRules
                ? (f.validationRules as unknown as object)
                : undefined,
              displayCondition: f.displayCondition
                ? (f.displayCondition as unknown as object)
                : undefined,
              fieldGroup: f.fieldGroup || null,
              sortOrder: fIdx + 1,
            });
          }

          const sectionConfig: PersistedSectionConfig = {
            style: sec.styleConfig ?? undefined,
            allowCustomerHide: sec.allowCustomerHide ?? !sec.isRequired,
            fieldMeta: Object.keys(fieldMeta).length > 0 ? fieldMeta : undefined,
          };

          sectionRows.push({
            id: sectionId,
            templateVersionId: targetVersionId,
            sectionKey: sec.sectionKey,
            componentKey: sec.componentKey,
            label: sec.label,
            description: sec.description || null,
            isRequired: sec.isRequired,
            isDefaultVisible: sec.isDefaultVisible,
            isReorderable: sec.isReorderable,
            sortOrder: sIdx * 10,
            config: sectionConfig as unknown as object,
          });
        }

        if (sectionRows.length > 0) {
          await tx.templateSection.createMany({ data: sectionRows });
        }
        if (fieldRows.length > 0) {
          await tx.templateField.createMany({ data: fieldRows });
        }

        return { targetVersionId, targetVersionLabel };
      },
      { maxWait: 10000, timeout: 25000 }
    );
  } catch (err) {
    console.error("[TEMPLATE_BUILDER_SAVE]", err);
    const code =
      err && typeof err === "object" && "code" in err
        ? String((err as { code?: unknown }).code ?? "")
        : "";
    const detail =
      code === "P2002"
        ? "Terdapat key bagian atau field yang duplikat."
        : code === "P2028"
          ? "Waktu simpan ke database habis (timeout). Silakan coba simpan lagi."
          : "Gagal menyimpan template ke database. Silakan coba lagi.";
    return NextResponse.json(
      { error: code ? `${detail} (${code})` : detail },
      { status: 500 }
    );
  }

  await recordAuditLog({
    actorId: session.user.id,
    action: payload.createNewVersion
      ? "TEMPLATE_VERSION_PUBLISH"
      : "TEMPLATE_BUILDER_SAVE",
    entityType: "Template",
    entityId: existing.id,
    metadata: {
      version: savedResult.targetVersionLabel,
      sectionCount: payload.sections.length,
    },
  });

  invalidateCacheTags(
    CACHE_TAGS.templates,
    CACHE_TAGS.templateSchemas,
    CACHE_TAGS.categories
  );
  return NextResponse.json({
    message: payload.createNewVersion
      ? `Versi baru v${savedResult.targetVersionLabel} berhasil diterbitkan!`
      : `Konfigurasi template v${savedResult.targetVersionLabel} berhasil disimpan.`,
    versionId: savedResult.targetVersionId,
    version: savedResult.targetVersionLabel,
  });
}

const activateVersionSchema = z.object({
  action: z.literal("activate_version"),
  versionId: z.string().min(1),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await context.params;
  const body = await request.json();
  const parsed = activateVersionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Permintaan aktivasi versi tidak valid." },
      { status: 400 }
    );
  }

  const targetVersion = await db.templateVersion.findFirst({
    where: { id: parsed.data.versionId, templateId: id },
  });
  if (!targetVersion) {
    return NextResponse.json(
      { error: "Versi template tidak ditemukan." },
      { status: 404 }
    );
  }

  await db.$transaction(async (tx) => {
    // Deprecate any newer versions so this version becomes the highest PUBLISHED version
    await tx.templateVersion.updateMany({
      where: {
        templateId: id,
        versionNumber: { gt: targetVersion.versionNumber },
        status: "PUBLISHED",
      },
      data: { status: "DEPRECATED" },
    });

    await tx.templateVersion.update({
      where: { id: targetVersion.id },
      data: {
        status: "PUBLISHED",
        publishedAt: new Date(),
      },
    });
  });

  await recordAuditLog({
    actorId: session.user.id,
    action: "TEMPLATE_VERSION_ROLLBACK",
    entityType: "Template",
    entityId: id,
    metadata: {
      activatedVersionId: targetVersion.id,
      version: targetVersion.version,
    },
  });

  invalidateCacheTags(CACHE_TAGS.templates, CACHE_TAGS.templateSchemas);
  return NextResponse.json({
    message: `Versi v${targetVersion.version} sekarang aktif sebagai versi publikasi utama.`,
    versionId: targetVersion.id,
    version: targetVersion.version,
  });
}
