import { unstable_cache } from "next/cache";
import { CACHE_TAGS } from "@/lib/cache";
import { db, withDbRetry } from "@/lib/db";
import { TEMPLATE_VERSION_PRESETS, getPresetSchemaBySlug } from "./presets";
import type {
  FieldOption,
  FieldValue,
  SectionComponentKey,
  SectionStyleConfig,
  TemplateSubFieldDefinition,
  TemplateThemeConfig,
  TemplateVersionSchema,
} from "./types";

export interface PersistedSectionConfig {
  style?: SectionStyleConfig;
  allowCustomerHide?: boolean;
  fieldMeta?: Record<
    string,
    {
      subFields?: TemplateSubFieldDefinition[];
      isCustomerEditable?: boolean;
    }
  >;
}

function hasDatabaseUrl(): boolean {
  return Boolean(process.env.DATABASE_URL && process.env.DATABASE_URL.trim().length > 0);
}

const DEFAULT_THEME: TemplateThemeConfig = {
  backgroundColor: "#faf7f2",
  surfaceColor: "#ffffff",
  primaryColor: "#1c1917",
  accentColor: "#b45309",
  textColor: "#292524",
  fontStyle: "sans",
  allowCustomerColorChange: true,
  allowCustomerFontChange: true,
};

const fetchAllTemplateSchemasCached = unstable_cache(
  async (): Promise<TemplateVersionSchema[]> => {
    const rows = await withDbRetry(() =>
      db.template.findMany({
        where: {
          status: "ACTIVE",
          deletedAt: null,
          category: { status: "ACTIVE", deletedAt: null },
        },
        include: {
          category: true,
          versions: {
            where: { status: "PUBLISHED" },
            orderBy: { versionNumber: "desc" },
            take: 1,
            include: {
              sections: {
                orderBy: { sortOrder: "asc" },
                include: {
                  fields: {
                    orderBy: { sortOrder: "asc" },
                  },
                },
              },
            },
          },
        },
      })
    );

    const schemas: TemplateVersionSchema[] = [];

    for (const tpl of rows) {
      const exactPreset = TEMPLATE_VERSION_PRESETS.find(
        (t) => t.templateSlug === tpl.slug
      );
      const latestVersion = tpl.versions[0];
      if (!latestVersion || latestVersion.sections.length === 0) {
        const fallbackPreset = exactPreset ?? getPresetSchemaBySlug(tpl.slug);
        if (fallbackPreset) schemas.push(fallbackPreset);
        continue;
      }

      const designConfig = (latestVersion.designConfig ??
        {}) as Partial<TemplateThemeConfig>;

      schemas.push({
        templateId: tpl.id,
        templateSlug: tpl.slug,
        templateName: tpl.name,
        categorySlug: tpl.category.slug,
        categoryName: tpl.category.name,
        version: latestVersion.version,
        versionNumber: latestVersion.versionNumber,
        designConfig: {
          ...DEFAULT_THEME,
          ...(exactPreset?.designConfig ?? {}),
          ...designConfig,
        },
        sections: latestVersion.sections.map((section) => {
          const presetSection = exactPreset?.sections.find(
            (s) => s.sectionKey === section.sectionKey
          );
          const rawCfg = (section.config ?? {}) as PersistedSectionConfig;
          return {
            sectionKey: section.sectionKey,
            componentKey: section.componentKey as SectionComponentKey,
            label: section.label,
            description: section.description ?? undefined,
            isRequired: section.isRequired,
            isDefaultVisible: section.isDefaultVisible,
            isReorderable: section.isReorderable,
            allowCustomerHide:
              rawCfg.allowCustomerHide ?? !section.isRequired,
            styleConfig: rawCfg.style,
            sortOrder: section.sortOrder,
            fields: section.fields.map((field) => {
              const presetField = presetSection?.fields.find(
                (f) => f.fieldKey === field.fieldKey
              );
              const meta = rawCfg.fieldMeta?.[field.fieldKey];
              const dbDefault = field.defaultValue as FieldValue;
              const resolvedDefault =
                dbDefault !== undefined &&
                dbDefault !== null &&
                dbDefault !== ""
                  ? dbDefault
                  : presetField?.defaultValue;

              return {
                fieldKey: field.fieldKey,
                label: field.label,
                type: field.type,
                placeholder: field.placeholder ?? presetField?.placeholder,
                helpText: field.helpText ?? presetField?.helpText,
                isRequired: field.isRequired,
                isCustomerEditable: meta?.isCustomerEditable ?? true,
                defaultValue: resolvedDefault,
                subFields: meta?.subFields ?? presetField?.subFields,
                options: (field.options ??
                  presetField?.options) as unknown as FieldOption[] | undefined,
                validationRules: (field.validationRules ??
                  presetField?.validationRules) as
                  | {
                      minLength?: number;
                      maxLength?: number;
                      min?: number;
                      max?: number;
                      pattern?: string;
                    }
                  | undefined,
                displayCondition: (field.displayCondition ??
                  presetField?.displayCondition) as
                  | { fieldKey: string; equals: string | boolean | number }
                  | undefined,
                fieldGroup: field.fieldGroup ?? presetField?.fieldGroup,
                sortOrder: field.sortOrder,
              };
            }),
          };
        }),
      });
    }

    return schemas.length > 0 ? schemas : TEMPLATE_VERSION_PRESETS;
  },
  ["template-all-schemas-v1"],
  { revalidate: 300, tags: [CACHE_TAGS.templateSchemas, CACHE_TAGS.templates] }
);

export async function getAllTemplateSchemas(): Promise<TemplateVersionSchema[]> {
  if (!hasDatabaseUrl()) {
    return TEMPLATE_VERSION_PRESETS;
  }

  try {
    return await fetchAllTemplateSchemasCached();
  } catch {
    return TEMPLATE_VERSION_PRESETS;
  }
}

export async function getTemplateSchemaBySlug(
  slug: string
): Promise<TemplateVersionSchema | null> {
  const schemas = await getAllTemplateSchemas();
  return schemas.find((s) => s.templateSlug === slug) ?? schemas[0] ?? null;
}
