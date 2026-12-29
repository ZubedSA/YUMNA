import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";

export const maxDuration = 30;
import { auth } from "@/lib/auth";
import { CACHE_TAGS, invalidateCacheTags } from "@/lib/cache";
import { db } from "@/lib/db";
import { recordAuditLog } from "@/lib/security";
import { slugify } from "@/lib/utils";

export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await context.params;
  const source = await db.template.findFirst({
    where: { id, deletedAt: null },
    include: {
      versions: {
        orderBy: [{ versionNumber: "desc" }],
        take: 1,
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

  if (!source) {
    return NextResponse.json(
      { error: "Template sumber tidak ditemukan." },
      { status: 404 }
    );
  }

  const baseName = `${source.name} (Salinan)`;
  const uniqueSuffix = Date.now().toString(36).slice(-4);
  const candidateSlug = `${slugify(source.slug)}-copy-${uniqueSuffix}`;
  const sourceVersion = source.versions[0];

  let cloned: { id: string; name: string; slug: string };
  try {
    cloned = await db.$transaction(
      async (tx) => {
        const newTemplate = await tx.template.create({
          data: {
            categoryId: source.categoryId,
            name: baseName,
            slug: candidateSlug,
            description: source.description,
            thumbnailUrl: source.thumbnailUrl,
            demoConfig: (source.demoConfig ?? undefined) as object | undefined,
            basePrice: source.basePrice,
            isFeatured: false,
            status: "DRAFT",
          },
        });

        const newVersion = await tx.templateVersion.create({
          data: {
            templateId: newTemplate.id,
            version: "1.0.0",
            versionNumber: 1,
            changelog: `Diduplikasi dari ${source.name}`,
            designConfig: (sourceVersion?.designConfig ?? {}) as object,
            status: "PUBLISHED",
            publishedAt: new Date(),
          },
        });

        if (sourceVersion && sourceVersion.sections.length > 0) {
          const sectionRows = [];
          const fieldRows = [];
          for (const sec of sourceVersion.sections) {
            const sectionId = `sec_${randomUUID().replace(/-/g, "")}`;
            sectionRows.push({
              id: sectionId,
              templateVersionId: newVersion.id,
              sectionKey: sec.sectionKey,
              componentKey: sec.componentKey,
              label: sec.label,
              description: sec.description,
              isRequired: sec.isRequired,
              isDefaultVisible: sec.isDefaultVisible,
              isReorderable: sec.isReorderable,
              sortOrder: sec.sortOrder,
              config: (sec.config ?? undefined) as object | undefined,
            });
            for (const f of sec.fields) {
              fieldRows.push({
                templateSectionId: sectionId,
                fieldKey: f.fieldKey,
                label: f.label,
                type: f.type,
                placeholder: f.placeholder,
                helpText: f.helpText,
                isRequired: f.isRequired,
                defaultValue: (f.defaultValue ?? undefined) as object | undefined,
                validationRules: (f.validationRules ?? undefined) as
                  | object
                  | undefined,
                options: (f.options ?? undefined) as object | undefined,
                displayCondition: (f.displayCondition ?? undefined) as
                  | object
                  | undefined,
                fieldGroup: f.fieldGroup,
                sortOrder: f.sortOrder,
              });
            }
          }

          await tx.templateSection.createMany({ data: sectionRows });
          if (fieldRows.length > 0) {
            await tx.templateField.createMany({ data: fieldRows });
          }
        }

        return newTemplate;
      },
      { maxWait: 10000, timeout: 25000 }
    );
  } catch (err) {
    console.error("[TEMPLATE_CLONE]", err);
    return NextResponse.json(
      { error: "Gagal menduplikasi template ke database. Silakan coba lagi." },
      { status: 500 }
    );
  }

  await recordAuditLog({
    actorId: session.user.id,
    action: "TEMPLATE_CLONE",
    entityType: "Template",
    entityId: cloned.id,
    metadata: { sourceTemplateId: source.id, sourceSlug: source.slug },
  });

  invalidateCacheTags(
    CACHE_TAGS.templates,
    CACHE_TAGS.templateSchemas,
    CACHE_TAGS.categories
  );
  return NextResponse.json(
    {
      message: `Template berhasil diduplikasi sebagai "${cloned.name}".`,
      template: { id: cloned.id, name: cloned.name, slug: cloned.slug },
    },
    { status: 201 }
  );
}
