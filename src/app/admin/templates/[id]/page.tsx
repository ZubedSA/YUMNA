import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth-helpers";
import { db } from "@/lib/db";
import { AdminShell } from "@/components/admin/admin-shell";
import { TemplateBuilderClient } from "@/components/admin/template-builder-client";
import { TEMPLATE_VERSION_PRESETS } from "@/modules/templates/presets";
import type {
  FieldOption,
  FieldValue,
  SectionComponentKey,
  TemplateThemeConfig,
} from "@/modules/templates/types";
import type { PersistedSectionConfig } from "@/modules/templates/repository";

export const metadata: Metadata = {
  title: "Admin — Template Builder",
};

export default async function AdminTemplateBuilderPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const [{ id }, session] = await Promise.all([params, requireAdmin()]);

  const [template, categories] = await Promise.all([
    db.template.findFirst({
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
    }),
    db.category.findMany({
      where: { deletedAt: null },
      orderBy: [{ sortOrder: "asc" }],
      select: { id: true, name: true, slug: true },
    }),
  ]);

  if (!template) {
    notFound();
  }

  const exactPreset = TEMPLATE_VERSION_PRESETS.find(
    (t) => t.templateSlug === template.slug
  );

  return (
    <AdminShell adminEmail={session.user.email}>
      <TemplateBuilderClient
        template={{
          id: template.id,
          name: template.name,
          slug: template.slug,
          categoryId: template.categoryId,
          categoryName: template.category.name,
          categorySlug: template.category.slug,
          basePrice: template.basePrice,
          description: template.description ?? "",
          thumbnailUrl: template.thumbnailUrl ?? "",
          isFeatured: template.isFeatured,
          status: template.status,
        }}
        categories={categories}
        versions={template.versions.map((v) => ({
          id: v.id,
          version: v.version,
          versionNumber: v.versionNumber,
          status: v.status,
          changelog: v.changelog,
          designConfig: (v.designConfig ?? {}) as unknown as TemplateThemeConfig,
          sections: v.sections.map((s) => {
            const presetSection = exactPreset?.sections.find(
              (ps) => ps.sectionKey === s.sectionKey
            );
            const rawCfg = (s.config ?? {}) as PersistedSectionConfig;
            return {
              sectionKey: s.sectionKey,
              componentKey: s.componentKey as SectionComponentKey,
              label: s.label,
              description: s.description ?? undefined,
              isRequired: s.isRequired,
              isDefaultVisible: s.isDefaultVisible,
              isReorderable: s.isReorderable,
              allowCustomerHide: rawCfg.allowCustomerHide ?? !s.isRequired,
              styleConfig: rawCfg.style,
              sortOrder: s.sortOrder,
              fields: s.fields.map((f) => {
                const presetField = presetSection?.fields.find(
                  (pf) => pf.fieldKey === f.fieldKey
                );
                const meta = rawCfg.fieldMeta?.[f.fieldKey];
                return {
                  fieldKey: f.fieldKey,
                  label: f.label,
                  type: f.type,
                  placeholder: f.placeholder ?? presetField?.placeholder,
                  helpText: f.helpText ?? presetField?.helpText,
                  isRequired: f.isRequired,
                  isCustomerEditable:
                    meta?.isCustomerEditable ??
                    presetField?.isCustomerEditable ??
                    true,
                  defaultValue: (f.defaultValue ?? undefined) as FieldValue,
                  options: (f.options ?? presetField?.options) as unknown as
                    | FieldOption[]
                    | undefined,
                  subFields:
                    meta?.subFields && meta.subFields.length > 0
                      ? meta.subFields
                      : presetField?.subFields,
                  validationRules: (f.validationRules ?? undefined) as
                    | {
                        minLength?: number;
                        maxLength?: number;
                        min?: number;
                        max?: number;
                        pattern?: string;
                      }
                    | undefined,
                  displayCondition: (f.displayCondition ?? undefined) as
                    | { fieldKey: string; equals: string | boolean | number }
                    | undefined,
                  fieldGroup: f.fieldGroup ?? undefined,
                  sortOrder: f.sortOrder,
                };
              }),
            };
          }),
        }))}
      />
    </AdminShell>
  );
}
