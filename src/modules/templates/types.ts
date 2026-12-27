import type { FieldType } from "@prisma/client";
import type {
  AmbientEffectStyle,
  CoverTransitionStyle,
  MotionSpeed,
  MotionStyle,
} from "./motion-profiles";

export type FieldValue =
  | string
  | number
  | boolean
  | string[]
  | Array<Record<string, string>>
  | null
  | undefined;

export type InvitationDataMap = Record<string, FieldValue>;

export interface FieldOption {
  label: string;
  value: string;
}

export interface DisplayCondition {
  fieldKey: string;
  equals: string | boolean | number;
}

export interface TemplateSubFieldDefinition {
  key: string;
  label: string;
  placeholder?: string;
  type?: "text" | "textarea" | "url" | "time" | "image";
}

export interface TemplateFieldDefinition {
  fieldKey: string;
  label: string;
  type: FieldType;
  placeholder?: string;
  helpText?: string;
  isRequired: boolean;
  isCustomerEditable?: boolean;
  defaultValue?: FieldValue;
  options?: FieldOption[];
  validationRules?: {
    minLength?: number;
    maxLength?: number;
    min?: number;
    max?: number;
    pattern?: string;
  };
  displayCondition?: DisplayCondition;
  fieldGroup?: string;
  subFields?: TemplateSubFieldDefinition[];
  sortOrder: number;
}

export interface SectionStyleConfig {
  themeTone?: "inherit" | "light" | "dark" | "accent";
  backgroundColor?: string;
  backgroundGradient?: string;
  backgroundImageUrl?: string;
  overlayOpacity?: number;
  paddingSize?: "compact" | "normal" | "spacious";
  textAlign?: "center" | "left";
  showOrnament?: boolean;
}

export interface TemplateSectionDefinition {
  sectionKey: string;
  componentKey: SectionComponentKey;
  label: string;
  description?: string;
  isRequired: boolean;
  isDefaultVisible: boolean;
  isReorderable: boolean;
  allowCustomerHide?: boolean;
  styleConfig?: SectionStyleConfig;
  sortOrder: number;
  fields: TemplateFieldDefinition[];
}

export type SectionComponentKey =
  | "cover"
  | "opening_quote"
  | "couple_profile"
  | "birthday_profile"
  | "pengajian_info"
  | "aqiqah_profile"
  | "khitan_profile"
  | "graduation_profile"
  | "love_story"
  | "event_details"
  | "countdown"
  | "location"
  | "gallery"
  | "digital_gift"
  | "rsvp"
  | "guestbook"
  | "music"
  | "closing"
  | "custom_banner"
  | "custom_cards"
  | "custom_video";

export type CinematicLayoutPreset =
  | "velvet_majesty"
  | "botanical_couture"
  | "editorial_noir"
  | "celestial_soiree"
  | "serene_sanctuary"
  | "atelier_silk";

export type TemplateFontChoice =
  | "cormorant"
  | "jakarta"
  | "great_vibes"
  | "amiri"
  | "serif"
  | "sans";

export interface TemplateThemeConfig {
  layoutPreset?: CinematicLayoutPreset;
  ornamentStyle?: "royal" | "botanical" | "arch" | "minimal";
  stageDarkColor?: string;
  backgroundColor: string;
  surfaceColor: string;
  primaryColor: string;
  accentColor: string;
  textColor: string;
  fontStyle: "sans" | "serif";
  headingFont?: TemplateFontChoice;
  bodyFont?: TemplateFontChoice;
  scriptFont?: TemplateFontChoice;
  fontScale?: "compact" | "normal" | "editorial";
  photoFrameStyle?: "arch" | "oval" | "rounded" | "editorial";
  cardStyle?: "elevated" | "bordered" | "glass" | "minimal";
  buttonStyle?: "pill" | "sharp" | "outline" | "gold_gradient";
  coverKenBurns?: boolean;
  showOrnaments?: boolean;
  overlayOpacity?: number;
  animationPreset?: "cinematic" | "gentle" | "none";
  motionStyle?: MotionStyle;
  motionSpeed?: MotionSpeed;
  coverTransition?: CoverTransitionStyle;
  ambientEffect?: AmbientEffectStyle;
  customCss?: string;
  allowCustomerColorChange?: boolean;
  allowCustomerFontChange?: boolean;
  allowCustomerBackgroundChange?: boolean;
  allowCustomerSectionReorder?: boolean;
}

export interface TemplateVersionSchema {
  templateId: string;
  templateSlug: string;
  templateName: string;
  categorySlug: string;
  categoryName: string;
  version: string;
  versionNumber: number;
  designConfig: TemplateThemeConfig;
  sections: TemplateSectionDefinition[];
}

export interface InvitationSectionState {
  sectionKey: string;
  isVisible: boolean;
  sortOrder: number;
  styleConfig?: SectionStyleConfig;
}

export interface TemplateSwitchResult {
  mappedData: InvitationDataMap;
  preservedExtraData: InvitationDataMap;
  mappedKeys: string[];
  preservedKeys: string[];
  newDefaultKeys: string[];
  sectionStates: InvitationSectionState[];
}
