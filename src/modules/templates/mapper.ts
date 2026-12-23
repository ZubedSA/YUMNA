import { getFieldMeta } from "./field-registry";
import {
  getSectionBgOpacityKey,
  getSectionBgUrlKey,
} from "./section-backgrounds";
import type {
  InvitationDataMap,
  InvitationSectionState,
  TemplateSwitchResult,
  TemplateVersionSchema,
} from "./types";

/**
 * Builds the initial data map from a template version's default values.
 */
export function buildInitialInvitationData(
  schema: TemplateVersionSchema
): InvitationDataMap {
  const data: InvitationDataMap = {};

  for (const section of schema.sections) {
    for (const field of section.fields) {
      if (field.defaultValue !== undefined) {
        data[field.fieldKey] = field.defaultValue;
      } else {
        data[field.fieldKey] = getFieldMeta(field.type).emptyValue;
      }
    }
  }

  return data;
}

/**
 * Builds initial section visibility and order states from a template version.
 */
export function buildInitialSectionStates(
  schema: TemplateVersionSchema
): InvitationSectionState[] {
  return [...schema.sections]
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((section, index) => ({
      sectionKey: section.sectionKey,
      isVisible: section.isRequired ? true : section.isDefaultVisible,
      sortOrder: index,
    }));
}

/**
 * Collects all field keys declared in a template version schema.
 */
export function getSchemaFieldKeys(schema: TemplateVersionSchema): Set<string> {
  const keys = new Set<string>();
  for (const section of schema.sections) {
    keys.add(getSectionBgUrlKey(section.sectionKey));
    keys.add(getSectionBgOpacityKey(section.sectionKey));
    for (const field of section.fields) {
      keys.add(field.fieldKey);
    }
  }
  return keys;
}

/**
 * Implements PRD Section 7.7 (Penggantian Template):
 * 1. Reads current invitation data + previously preserved extraData.
 * 2. Maps all compatible fields into the target template version.
 * 3. Preserves incompatible fields inside `preservedExtraData` (never deletes user data).
 * 4. Fills missing target fields with target defaults.
 */
export function mapInvitationDataToTemplate(
  currentData: InvitationDataMap,
  existingExtraData: InvitationDataMap,
  targetSchema: TemplateVersionSchema
): TemplateSwitchResult {
  const combinedSource: InvitationDataMap = {
    ...existingExtraData,
    ...currentData,
  };

  const targetKeys = getSchemaFieldKeys(targetSchema);
  const mappedData: InvitationDataMap = {};
  const preservedExtraData: InvitationDataMap = {};
  const mappedKeys: string[] = [];
  const preservedKeys: string[] = [];
  const newDefaultKeys: string[] = [];

  for (const section of targetSchema.sections) {
    for (const field of section.fields) {
      const value = combinedSource[field.fieldKey];
      const hasMeaningfulValue =
        value !== undefined &&
        value !== null &&
        !(typeof value === "string" && value.trim() === "") &&
        !(Array.isArray(value) && value.length === 0);

      if (hasMeaningfulValue) {
        mappedData[field.fieldKey] = value;
        mappedKeys.push(field.fieldKey);
      } else {
        mappedData[field.fieldKey] =
          field.defaultValue !== undefined
            ? field.defaultValue
            : getFieldMeta(field.type).emptyValue;
        newDefaultKeys.push(field.fieldKey);
      }
    }
  }

  for (const [key, value] of Object.entries(combinedSource)) {
    if (targetKeys.has(key)) continue;
    const hasMeaningfulValue =
      value !== undefined &&
      value !== null &&
      !(typeof value === "string" && value.trim() === "") &&
      !(Array.isArray(value) && value.length === 0);
    if (hasMeaningfulValue) {
      preservedExtraData[key] = value;
      preservedKeys.push(key);
    }
  }

  return {
    mappedData,
    preservedExtraData,
    mappedKeys,
    preservedKeys,
    newDefaultKeys,
    sectionStates: buildInitialSectionStates(targetSchema),
  };
}
