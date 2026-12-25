import { TEMPLATE_VERSION_PRESETS } from "./presets";
import {
  SECTION_REGISTRY,
  getDefaultFieldsForComponent,
} from "./section-registry";
import type {
  SectionComponentKey,
  TemplateSectionDefinition,
  TemplateThemeConfig,
} from "./types";

export interface AdminThemePreset {
  id: string;
  name: string;
  tagline: string;
  swatches: [string, string, string];
  designConfig: TemplateThemeConfig;
}

export const ADMIN_THEME_PRESETS: AdminThemePreset[] = [
  {
    id: "aurelia-obsidian-couture",
    name: "Aurelia Obsidian Couture",
    tagline: "Aura mahal quiet luxury: obsidian pekat, sutra gading & liquid champagne gold",
    swatches: ["#0d0b0a", "#f7f2ea", "#d4af6a"],
    designConfig: {
      layoutPreset: "velvet_majesty",
      ornamentStyle: "royal",
      stageDarkColor: "#0d0b0a",
      backgroundColor: "#f7f2ea",
      surfaceColor: "#fffdf9",
      primaryColor: "#171311",
      accentColor: "#d4af6a",
      textColor: "#231d19",
      fontStyle: "serif",
      headingFont: "cormorant",
      bodyFont: "jakarta",
      scriptFont: "great_vibes",
      fontScale: "editorial",
      photoFrameStyle: "arch",
      cardStyle: "elevated",
      buttonStyle: "gold_gradient",
      coverKenBurns: true,
      showOrnaments: true,
      overlayOpacity: 58,
      animationPreset: "cinematic",
      allowCustomerColorChange: true,
      allowCustomerFontChange: true,
      allowCustomerBackgroundChange: true,
      allowCustomerSectionReorder: true,
    },
  },
  {
    id: "royal-velvet-gold",
    name: "Royal Velvet Gold",
    tagline: "Mewah klasik dengan panggung espresso, krem hangat & foil emas",
    swatches: ["#1b130f", "#f6f0e6", "#c59b52"],
    designConfig: {
      layoutPreset: "velvet_majesty",
      ornamentStyle: "royal",
      stageDarkColor: "#1b130f",
      backgroundColor: "#f6f0e6",
      surfaceColor: "#fffdf9",
      primaryColor: "#2d1e16",
      accentColor: "#c59b52",
      textColor: "#2b211b",
      fontStyle: "serif",
      headingFont: "cormorant",
      bodyFont: "jakarta",
      scriptFont: "great_vibes",
      fontScale: "normal",
      photoFrameStyle: "arch",
      cardStyle: "elevated",
      buttonStyle: "gold_gradient",
      coverKenBurns: true,
      showOrnaments: true,
      overlayOpacity: 55,
      animationPreset: "cinematic",
      allowCustomerColorChange: true,
      allowCustomerFontChange: true,
      allowCustomerBackgroundChange: true,
      allowCustomerSectionReorder: true,
    },
  },
  {
    id: "sage-botanical",
    name: "Sage Botanical Garden",
    tagline: "Nuansa taman elegan hijau sage lembut & aksen emas antik",
    swatches: ["#18241d", "#f3f6f1", "#b08d57"],
    designConfig: {
      layoutPreset: "botanical_couture",
      ornamentStyle: "botanical",
      stageDarkColor: "#18241d",
      backgroundColor: "#f3f6f1",
      surfaceColor: "#ffffff",
      primaryColor: "#273b2f",
      accentColor: "#b08d57",
      textColor: "#233028",
      fontStyle: "serif",
      headingFont: "cormorant",
      bodyFont: "jakarta",
      scriptFont: "great_vibes",
      fontScale: "normal",
      photoFrameStyle: "arch",
      cardStyle: "glass",
      buttonStyle: "pill",
      coverKenBurns: true,
      showOrnaments: true,
      overlayOpacity: 50,
      animationPreset: "cinematic",
      allowCustomerColorChange: true,
      allowCustomerFontChange: true,
      allowCustomerBackgroundChange: true,
      allowCustomerSectionReorder: true,
    },
  },
  {
    id: "vogue-editorial-noir",
    name: "Vogue Editorial Noir",
    tagline: "Monokrom modern ala majalah fashion dengan bingkai tegas",
    swatches: ["#111111", "#f8f7f4", "#c8a96a"],
    designConfig: {
      layoutPreset: "editorial_noir",
      ornamentStyle: "minimal",
      stageDarkColor: "#111111",
      backgroundColor: "#f8f7f4",
      surfaceColor: "#ffffff",
      primaryColor: "#171717",
      accentColor: "#c8a96a",
      textColor: "#1c1917",
      fontStyle: "serif",
      headingFont: "cormorant",
      bodyFont: "jakarta",
      scriptFont: "great_vibes",
      fontScale: "editorial",
      photoFrameStyle: "editorial",
      cardStyle: "bordered",
      buttonStyle: "sharp",
      coverKenBurns: true,
      showOrnaments: false,
      overlayOpacity: 60,
      animationPreset: "gentle",
      allowCustomerColorChange: true,
      allowCustomerFontChange: true,
      allowCustomerBackgroundChange: true,
      allowCustomerSectionReorder: true,
    },
  },
  {
    id: "midnight-celestial",
    name: "Midnight Celestial",
    tagline: "Biru malam pekat dengan kilau bintang emas untuk pesta malam",
    swatches: ["#0f172a", "#f5f6fa", "#d4af37"],
    designConfig: {
      layoutPreset: "celestial_soiree",
      ornamentStyle: "royal",
      stageDarkColor: "#0f172a",
      backgroundColor: "#f5f6fa",
      surfaceColor: "#ffffff",
      primaryColor: "#1e293b",
      accentColor: "#d4af37",
      textColor: "#1e293b",
      fontStyle: "serif",
      headingFont: "cormorant",
      bodyFont: "jakarta",
      scriptFont: "great_vibes",
      fontScale: "normal",
      photoFrameStyle: "oval",
      cardStyle: "elevated",
      buttonStyle: "gold_gradient",
      coverKenBurns: true,
      showOrnaments: true,
      overlayOpacity: 55,
      animationPreset: "cinematic",
      allowCustomerColorChange: true,
      allowCustomerFontChange: true,
      allowCustomerBackgroundChange: true,
      allowCustomerSectionReorder: true,
    },
  },
  {
    id: "emerald-islamic",
    name: "Emerald Sanctuary",
    tagline: "Khidmat & anggun untuk pengajian, aqiqah, khitanan & akad",
    swatches: ["#0f2922", "#f6f5ef", "#c9a252"],
    designConfig: {
      layoutPreset: "serene_sanctuary",
      ornamentStyle: "arch",
      stageDarkColor: "#0f2922",
      backgroundColor: "#f6f5ef",
      surfaceColor: "#fffefb",
      primaryColor: "#134e4a",
      accentColor: "#c9a252",
      textColor: "#1f2e2a",
      fontStyle: "serif",
      headingFont: "amiri",
      bodyFont: "jakarta",
      scriptFont: "great_vibes",
      fontScale: "normal",
      photoFrameStyle: "arch",
      cardStyle: "elevated",
      buttonStyle: "pill",
      coverKenBurns: true,
      showOrnaments: true,
      overlayOpacity: 55,
      animationPreset: "gentle",
      allowCustomerColorChange: true,
      allowCustomerFontChange: true,
      allowCustomerBackgroundChange: true,
      allowCustomerSectionReorder: true,
    },
  },
  {
    id: "blush-rose-couture",
    name: "Blush Rose Couture",
    tagline: "Romantis lembut bernuansa burgundy, blush pink & rose gold",
    swatches: ["#331820", "#fbf4f5", "#c98a7b"],
    designConfig: {
      layoutPreset: "botanical_couture",
      ornamentStyle: "botanical",
      stageDarkColor: "#331820",
      backgroundColor: "#fbf4f5",
      surfaceColor: "#ffffff",
      primaryColor: "#5c2735",
      accentColor: "#c98a7b",
      textColor: "#382228",
      fontStyle: "serif",
      headingFont: "cormorant",
      bodyFont: "jakarta",
      scriptFont: "great_vibes",
      fontScale: "normal",
      photoFrameStyle: "arch",
      cardStyle: "elevated",
      buttonStyle: "pill",
      coverKenBurns: true,
      showOrnaments: true,
      overlayOpacity: 50,
      animationPreset: "cinematic",
      allowCustomerColorChange: true,
      allowCustomerFontChange: true,
      allowCustomerBackgroundChange: true,
      allowCustomerSectionReorder: true,
    },
  },
  {
    id: "terracotta-sunset",
    name: "Terracotta Sunset",
    tagline: "Hangat & artistik dengan palet tanah liat, linen & perunggu",
    swatches: ["#3b2016", "#faf3ec", "#c47d4e"],
    designConfig: {
      layoutPreset: "velvet_majesty",
      ornamentStyle: "botanical",
      stageDarkColor: "#3b2016",
      backgroundColor: "#faf3ec",
      surfaceColor: "#fffcf9",
      primaryColor: "#7c3f26",
      accentColor: "#c47d4e",
      textColor: "#3a251c",
      fontStyle: "serif",
      headingFont: "cormorant",
      bodyFont: "jakarta",
      scriptFont: "great_vibes",
      fontScale: "normal",
      photoFrameStyle: "rounded",
      cardStyle: "bordered",
      buttonStyle: "pill",
      coverKenBurns: true,
      showOrnaments: true,
      overlayOpacity: 50,
      animationPreset: "gentle",
      allowCustomerColorChange: true,
      allowCustomerFontChange: true,
      allowCustomerBackgroundChange: true,
      allowCustomerSectionReorder: true,
    },
  },
  {
    id: "wonderland-pastel-dream",
    name: "Wonderland Pastel Dream",
    tagline: "Butik pastel hangat blush-cream & emas lembut untuk ulang tahun anak elegan",
    swatches: ["#2c2226", "#fbf6f2", "#c89666"],
    designConfig: {
      layoutPreset: "botanical_couture",
      ornamentStyle: "botanical",
      stageDarkColor: "#2c2226",
      backgroundColor: "#fbf6f2",
      surfaceColor: "#ffffff",
      primaryColor: "#3e2d34",
      accentColor: "#c89666",
      textColor: "#3a2c31",
      fontStyle: "serif",
      headingFont: "cormorant",
      bodyFont: "jakarta",
      scriptFont: "great_vibes",
      fontScale: "normal",
      photoFrameStyle: "rounded",
      cardStyle: "elevated",
      buttonStyle: "pill",
      coverKenBurns: true,
      showOrnaments: true,
      overlayOpacity: 48,
      animationPreset: "cinematic",
      allowCustomerColorChange: true,
      allowCustomerFontChange: true,
      allowCustomerBackgroundChange: true,
      allowCustomerSectionReorder: true,
    },
  },
  {
    id: "oxford-sovereign-navy",
    name: "Oxford Sovereign Navy",
    tagline: "Prestise akademik: biru Oxford pekat, parchment gading & emas antik",
    swatches: ["#0c1628", "#f7f4ee", "#c9a252"],
    designConfig: {
      layoutPreset: "velvet_majesty",
      ornamentStyle: "arch",
      stageDarkColor: "#0c1628",
      backgroundColor: "#f7f4ee",
      surfaceColor: "#ffffff",
      primaryColor: "#0f1e3a",
      accentColor: "#c9a252",
      textColor: "#1c2230",
      fontStyle: "serif",
      headingFont: "cormorant",
      bodyFont: "jakarta",
      scriptFont: "great_vibes",
      fontScale: "editorial",
      photoFrameStyle: "arch",
      cardStyle: "elevated",
      buttonStyle: "gold_gradient",
      coverKenBurns: true,
      showOrnaments: true,
      overlayOpacity: 56,
      animationPreset: "cinematic",
      allowCustomerColorChange: true,
      allowCustomerFontChange: true,
      allowCustomerBackgroundChange: true,
      allowCustomerSectionReorder: true,
    },
  },
  {
    id: "sienna-atelier-silk",
    name: "Sienna Atelier Silk (Baru)",
    tagline: "Gaya baru passepartout linen, terracotta-bronze hangat & potret cameo",
    swatches: ["#2c1914", "#faf4ee", "#c27d56"],
    designConfig: {
      layoutPreset: "atelier_silk",
      ornamentStyle: "botanical",
      stageDarkColor: "#2c1914",
      backgroundColor: "#faf4ee",
      surfaceColor: "#fffcf9",
      primaryColor: "#3b2019",
      accentColor: "#c27d56",
      textColor: "#31201a",
      fontStyle: "serif",
      headingFont: "cormorant",
      bodyFont: "jakarta",
      scriptFont: "great_vibes",
      fontScale: "editorial",
      photoFrameStyle: "arch",
      cardStyle: "bordered",
      buttonStyle: "pill",
      coverKenBurns: true,
      showOrnaments: true,
      overlayOpacity: 50,
      animationPreset: "cinematic",
      allowCustomerColorChange: true,
      allowCustomerFontChange: true,
      allowCustomerBackgroundChange: true,
      allowCustomerSectionReorder: true,
    },
  },
  {
    id: "little-safari-sage",
    name: "Little Safari Sage",
    tagline: "Ulang tahun anak hangat & estetik: forest sage, krem linen & honey gold",
    swatches: ["#1e3329", "#f8f4ec", "#c9974c"],
    designConfig: {
      layoutPreset: "atelier_silk",
      ornamentStyle: "botanical",
      stageDarkColor: "#1e3329",
      backgroundColor: "#f8f4ec",
      surfaceColor: "#fffdf9",
      primaryColor: "#1e3329",
      accentColor: "#c9974c",
      textColor: "#233029",
      fontStyle: "serif",
      headingFont: "cormorant",
      bodyFont: "jakarta",
      scriptFont: "great_vibes",
      fontScale: "normal",
      photoFrameStyle: "rounded",
      cardStyle: "elevated",
      buttonStyle: "pill",
      coverKenBurns: true,
      showOrnaments: true,
      overlayOpacity: 48,
      animationPreset: "cinematic",
      allowCustomerColorChange: true,
      allowCustomerFontChange: true,
      allowCustomerBackgroundChange: true,
      allowCustomerSectionReorder: true,
    },
  },
  {
    id: "cloud-storybook-sky",
    name: "Cloud Storybook Sky",
    tagline: "Nuansa awan lembut & bintang emas manis untuk pesta balita & anak",
    swatches: ["#1e3044", "#f4f7fb", "#c8a76d"],
    designConfig: {
      layoutPreset: "botanical_couture",
      ornamentStyle: "minimal",
      stageDarkColor: "#1e3044",
      backgroundColor: "#f4f7fb",
      surfaceColor: "#ffffff",
      primaryColor: "#1e3044",
      accentColor: "#c8a76d",
      textColor: "#212d3b",
      fontStyle: "serif",
      headingFont: "cormorant",
      bodyFont: "jakarta",
      scriptFont: "great_vibes",
      fontScale: "normal",
      photoFrameStyle: "oval",
      cardStyle: "elevated",
      buttonStyle: "pill",
      coverKenBurns: true,
      showOrnaments: true,
      overlayOpacity: 46,
      animationPreset: "cinematic",
      allowCustomerColorChange: true,
      allowCustomerFontChange: true,
      allowCustomerBackgroundChange: true,
      allowCustomerSectionReorder: true,
    },
  },
  {
    id: "ivory-minimalist",
    name: "Ivory Clean Modern",
    tagline: "Bersih, ringan & modern dengan tipografi sans-serif rapi",
    swatches: ["#262422", "#fafaf9", "#a68a5b"],
    designConfig: {
      layoutPreset: "editorial_noir",
      ornamentStyle: "minimal",
      stageDarkColor: "#262422",
      backgroundColor: "#fafaf9",
      surfaceColor: "#ffffff",
      primaryColor: "#292524",
      accentColor: "#a68a5b",
      textColor: "#292524",
      fontStyle: "sans",
      headingFont: "jakarta",
      bodyFont: "jakarta",
      scriptFont: "great_vibes",
      fontScale: "normal",
      photoFrameStyle: "rounded",
      cardStyle: "minimal",
      buttonStyle: "pill",
      coverKenBurns: false,
      showOrnaments: false,
      overlayOpacity: 45,
      animationPreset: "gentle",
      allowCustomerColorChange: true,
      allowCustomerFontChange: true,
      allowCustomerBackgroundChange: true,
      allowCustomerSectionReorder: true,
    },
  },
];

export function getAdminThemePresetById(id?: string): AdminThemePreset | null {
  if (!id) return null;
  return ADMIN_THEME_PRESETS.find((p) => p.id === id) ?? null;
}

/**
 * Builds a complete, ready-to-render section with all matching fieldKeys and rich default values
 * so admins never have to manually guess fieldKeys when adding a section.
 */
export function buildCompleteStarterSection(
  componentKey: SectionComponentKey,
  existingKeys: string[] = [],
  sortOrder = 50
): TemplateSectionDefinition {
  const existingSet = new Set(existingKeys);

  // For built-in sections, clone the richest definition from TEMPLATE_VERSION_PRESETS
  if (
    componentKey !== "custom_banner" &&
    componentKey !== "custom_cards" &&
    componentKey !== "custom_video"
  ) {
    for (const preset of TEMPLATE_VERSION_PRESETS) {
      const match = preset.sections.find(
        (s) => s.componentKey === componentKey
      );
      if (match) {
        let candidateKey = match.sectionKey;
        if (existingSet.has(candidateKey)) {
          candidateKey = `${match.sectionKey}_${existingKeys.length + 1}`;
        }
        return {
          ...match,
          sectionKey: candidateKey,
          sortOrder,
          allowCustomerHide: !match.isRequired,
          styleConfig: match.styleConfig ? { ...match.styleConfig } : {},
          fields: match.fields.map((f) => ({
            ...f,
            isCustomerEditable: f.isCustomerEditable ?? true,
            options: f.options ? f.options.map((o) => ({ ...o })) : undefined,
            subFields: f.subFields
              ? f.subFields.map((sf) => ({ ...sf }))
              : undefined,
          })),
        };
      }
    }
  }

  // Custom flexible sections (custom_banner, custom_cards, custom_video) or fallback
  const meta = SECTION_REGISTRY[componentKey];
  let candidateKey: string = componentKey;
  let counter = existingKeys.length + 1;
  while (existingSet.has(candidateKey)) {
    candidateKey = `${componentKey}_${counter}`;
    counter++;
  }

  return {
    sectionKey: candidateKey,
    componentKey,
    label: meta?.label ?? "Bagian Baru",
    description: meta?.description,
    isRequired: false,
    isDefaultVisible: true,
    isReorderable: true,
    allowCustomerHide: true,
    styleConfig: {},
    sortOrder,
    fields: getDefaultFieldsForComponent(componentKey, candidateKey),
  };
}

export function getRecommendedComponentsForCategory(
  categorySlug?: string
): SectionComponentKey[] {
  const slug = (categorySlug ?? "").toLowerCase();
  if (slug.includes("ulang") || slug.includes("birthday")) {
    return [
      "cover",
      "birthday_profile",
      "countdown",
      "event_details",
      "location",
      "gallery",
      "rsvp",
      "closing",
    ];
  }
  if (slug.includes("pengajian") || slug.includes("kajian")) {
    return [
      "cover",
      "opening_quote",
      "pengajian_info",
      "countdown",
      "event_details",
      "location",
      "rsvp",
      "closing",
    ];
  }
  if (slug.includes("aqiqah")) {
    return [
      "cover",
      "opening_quote",
      "aqiqah_profile",
      "countdown",
      "event_details",
      "location",
      "gallery",
      "rsvp",
      "closing",
    ];
  }
  if (slug.includes("khitan")) {
    return [
      "cover",
      "opening_quote",
      "khitan_profile",
      "countdown",
      "event_details",
      "location",
      "rsvp",
      "closing",
    ];
  }
  if (slug.includes("wisuda") || slug.includes("graduation")) {
    return [
      "cover",
      "graduation_profile",
      "countdown",
      "event_details",
      "location",
      "gallery",
      "rsvp",
      "closing",
    ];
  }
  // Default: Pernikahan / Umum
  return [
    "cover",
    "opening_quote",
    "couple_profile",
    "love_story",
    "countdown",
    "event_details",
    "location",
    "gallery",
    "digital_gift",
    "rsvp",
    "closing",
  ];
}
