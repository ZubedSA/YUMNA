import { z } from "zod";
import type {
  InvitationDataMap,
  TemplateFieldDefinition,
  TemplateVersionSchema,
} from "./types";

export const fieldTypeValues = [
  "TEXT",
  "TEXTAREA",
  "NUMBER",
  "DATE",
  "TIME",
  "DATETIME",
  "URL",
  "EMAIL",
  "PHONE",
  "IMAGE",
  "VIDEO",
  "FILE",
  "COLOR",
  "SELECT",
  "MULTI_SELECT",
  "BOOLEAN",
  "REPEATER",
  "RICH_TEXT",
] as const;

const fontChoiceValues = [
  "cormorant",
  "jakarta",
  "great_vibes",
  "amiri",
  "serif",
  "sans",
] as const;

export const sectionStyleConfigSchema = z
  .object({
    themeTone: z.enum(["inherit", "light", "dark", "accent"]).optional(),
    backgroundColor: z
      .string()
      .regex(/^#[0-9a-fA-F]{6}$/, "Format warna hex tidak valid.")
      .or(z.literal(""))
      .optional(),
    backgroundGradient: z.string().max(300).optional(),
    backgroundImageUrl: z.string().max(600).optional(),
    overlayOpacity: z.number().min(0).max(95).optional(),
    paddingSize: z.enum(["compact", "normal", "spacious"]).optional(),
    textAlign: z.enum(["center", "left"]).optional(),
    showOrnament: z.boolean().optional(),
  })
  .optional();

export const templateThemeConfigSchema = z.object({
  layoutPreset: z
    .enum([
      "velvet_majesty",
      "botanical_couture",
      "editorial_noir",
      "celestial_soiree",
      "serene_sanctuary",
      "atelier_silk",
    ])
    .optional()
    .default("velvet_majesty"),
  ornamentStyle: z
    .enum(["royal", "botanical", "arch", "minimal"])
    .optional()
    .default("royal"),
  stageDarkColor: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/, "Format warna hex tidak valid.")
    .optional(),
  backgroundColor: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/, "Format warna hex tidak valid."),
  surfaceColor: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/, "Format warna hex tidak valid."),
  primaryColor: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/, "Format warna hex tidak valid."),
  accentColor: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/, "Format warna hex tidak valid."),
  textColor: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/, "Format warna hex tidak valid."),
  fontStyle: z.enum(["sans", "serif"]).default("serif"),
  headingFont: z.enum(fontChoiceValues).optional(),
  bodyFont: z.enum(fontChoiceValues).optional(),
  scriptFont: z.enum(fontChoiceValues).optional(),
  fontScale: z.enum(["compact", "normal", "editorial"]).optional().default("normal"),
  photoFrameStyle: z
    .enum(["arch", "oval", "rounded", "editorial"])
    .optional()
    .default("arch"),
  cardStyle: z
    .enum(["elevated", "bordered", "glass", "minimal"])
    .optional()
    .default("elevated"),
  buttonStyle: z
    .enum(["pill", "sharp", "outline", "gold_gradient"])
    .optional()
    .default("pill"),
  coverKenBurns: z.boolean().optional().default(true),
  showOrnaments: z.boolean().optional().default(true),
  overlayOpacity: z.number().min(0).max(90).optional().default(55),
  animationPreset: z
    .enum(["cinematic", "gentle", "none"])
    .optional()
    .default("cinematic"),
  motionStyle: z
    .enum([
      "royal_curtain",
      "botanical_drift",
      "editorial_shutter",
      "celestial_sparkle",
      "cloud_storybook",
      "playful_spring",
      "serene_arch",
      "silk_ribbon",
      "paper_fold",
      "cinema_pan",
      "velvet_bloom",
      "golden_glide",
      "prism_flip",
      "none",
    ])
    .optional(),
  motionSpeed: z.enum(["slow", "normal", "brisk"]).optional(),
  coverTransition: z
    .enum(["fade", "curtain_up", "split_doors", "zoom_out"])
    .optional(),
  ambientEffect: z
    .enum(["none", "gold_dust", "petals", "sparkles", "bubbles"])
    .optional(),
  customCss: z.string().max(8000).optional(),
  allowCustomerColorChange: z.boolean().optional().default(true),
  allowCustomerFontChange: z.boolean().optional().default(true),
  allowCustomerBackgroundChange: z.boolean().optional().default(true),
  allowCustomerSectionReorder: z.boolean().optional().default(true),
});

export const templateSubFieldSchema = z.object({
  key: z
    .string()
    .min(1)
    .regex(
      /^[a-zA-Z][a-zA-Z0-9_]*$/,
      "Key sub-field hanya boleh huruf, angka, dan underscore."
    ),
  label: z.string().min(1),
  placeholder: z.string().optional().nullable(),
  type: z.enum(["text", "textarea", "url", "time", "image"]).optional(),
});

export const templateFieldSchema = z.object({
  fieldKey: z.string().min(1).regex(/^[a-z0-9_]+$/),
  label: z.string().min(1),
  type: z.enum(fieldTypeValues),
  placeholder: z.string().optional(),
  helpText: z.string().optional(),
  isRequired: z.boolean().default(false),
  isCustomerEditable: z.boolean().optional().default(true),
  defaultValue: z.unknown().optional(),
  options: z
    .array(z.object({ label: z.string(), value: z.string() }))
    .optional(),
  subFields: z.array(templateSubFieldSchema).optional(),
  validationRules: z
    .object({
      minLength: z.number().int().nonnegative().optional(),
      maxLength: z.number().int().positive().optional(),
      min: z.number().optional(),
      max: z.number().optional(),
      pattern: z.string().optional(),
    })
    .optional(),
  displayCondition: z
    .object({
      fieldKey: z.string(),
      equals: z.union([z.string(), z.boolean(), z.number()]),
    })
    .optional(),
  fieldGroup: z.string().optional(),
  sortOrder: z.number().int().nonnegative().default(0),
});

export const templateSectionSchema = z.object({
  sectionKey: z.string().min(1).regex(/^[a-z0-9_]+$/),
  componentKey: z.string().min(1),
  label: z.string().min(1),
  description: z.string().optional(),
  isRequired: z.boolean().default(false),
  isDefaultVisible: z.boolean().default(true),
  isReorderable: z.boolean().default(true),
  allowCustomerHide: z.boolean().optional().default(true),
  styleConfig: sectionStyleConfigSchema,
  sortOrder: z.number().int().nonnegative().default(0),
  fields: z.array(templateFieldSchema),
});

export function sanitizeCustomCss(rawCss?: string): string {
  if (!rawCss || typeof rawCss !== "string") return "";
  return rawCss
    .replace(/<\/?style[^>]*>/gi, "")
    .replace(/<\/?script[^>]*>/gi, "")
    .replace(/@import\b[^;]*;?/gi, "")
    .replace(/expression\s*\(/gi, "")
    .replace(/javascript\s*:/gi, "")
    .trim();
}

export const templateVersionZodSchema = z.object({
  templateId: z.string().min(1),
  templateSlug: z.string().min(1),
  templateName: z.string().min(1),
  categorySlug: z.string().min(1),
  categoryName: z.string().min(1),
  version: z.string().min(1),
  versionNumber: z.number().int().positive(),
  designConfig: templateThemeConfigSchema,
  sections: z.array(templateSectionSchema).min(1),
});

export function isValidMediaSource(src: string): boolean {
  const trimmed = src.trim();
  return (
    trimmed.startsWith("/") ||
    /^https?:\/\/.+/i.test(trimmed) ||
    trimmed.startsWith("data:image/") ||
    trimmed.startsWith("blob:")
  );
}

/**
 * Validates a single dynamic field value against its TemplateFieldDefinition.
 * Returns an Indonesian error message if invalid, or null if valid.
 */
export function validateFieldValue(
  field: TemplateFieldDefinition,
  value: unknown
): string | null {
  const isEmpty =
    value === undefined ||
    value === null ||
    (typeof value === "string" && value.trim().length === 0) ||
    (Array.isArray(value) && value.length === 0);

  if (field.isRequired && isEmpty) {
    return `${field.label} wajib diisi.`;
  }

  if (isEmpty) return null;

  if (typeof value === "string") {
    const trimmed = value.trim();
    const rules = field.validationRules;

    if (rules?.minLength && trimmed.length < rules.minLength) {
      return `${field.label} minimal ${rules.minLength} karakter.`;
    }
    if (rules?.maxLength && trimmed.length > rules.maxLength) {
      return `${field.label} maksimal ${rules.maxLength} karakter.`;
    }
    if (field.type === "EMAIL" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      return `Format email pada ${field.label} tidak valid.`;
    }
    if (field.type === "URL" && !/^https?:\/\/.+/i.test(trimmed)) {
      return `${field.label} harus berupa URL valid (diawali http:// atau https://).`;
    }
    if (
      (field.type === "IMAGE" || field.type === "VIDEO" || field.type === "FILE") &&
      !isValidMediaSource(trimmed)
    ) {
      return `${field.label} harus berupa path media (/images/...) atau URL http(s):// yang valid.`;
    }
    if (field.type === "COLOR" && !/^#[0-9a-fA-F]{6}$/.test(trimmed)) {
      return `${field.label} harus berupa kode warna hex (#RRGGBB).`;
    }
  }

  if (field.type === "NUMBER") {
    const num = typeof value === "number" ? value : Number(value);
    if (Number.isNaN(num)) {
      return `${field.label} harus berupa angka.`;
    }
    if (field.validationRules?.min !== undefined && num < field.validationRules.min) {
      return `${field.label} minimal ${field.validationRules.min}.`;
    }
    if (field.validationRules?.max !== undefined && num > field.validationRules.max) {
      return `${field.label} maksimal ${field.validationRules.max}.`;
    }
  }

  return null;
}

/**
 * Validates all visible sections of an invitation against the TemplateVersionSchema.
 */
export function validateInvitationData(
  schema: TemplateVersionSchema,
  data: InvitationDataMap,
  visibleSectionKeys: Set<string>
): Record<string, string> {
  const errors: Record<string, string> = {};

  for (const section of schema.sections) {
    if (!visibleSectionKeys.has(section.sectionKey)) continue;

    for (const field of section.fields) {
      if (field.displayCondition) {
        const current = data[field.displayCondition.fieldKey];
        if (current !== field.displayCondition.equals) continue;
      }

      const error = validateFieldValue(field, data[field.fieldKey]);
      if (error) {
        errors[field.fieldKey] = error;
      }
    }
  }

  return errors;
}
