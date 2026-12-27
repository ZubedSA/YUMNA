export type MotionStyle =
  | "royal_curtain"
  | "botanical_drift"
  | "editorial_shutter"
  | "celestial_sparkle"
  | "cloud_storybook"
  | "playful_spring"
  | "serene_arch"
  | "silk_ribbon"
  | "paper_fold"
  | "cinema_pan"
  | "velvet_bloom"
  | "golden_glide"
  | "prism_flip"
  | "none";

export type MotionSpeed = "slow" | "normal" | "brisk";

export type CoverTransitionStyle =
  | "fade"
  | "curtain_up"
  | "split_doors"
  | "zoom_out";

export type AmbientEffectStyle =
  | "none"
  | "gold_dust"
  | "petals"
  | "sparkles"
  | "bubbles";

export interface MotionProfileMeta {
  id: MotionStyle;
  label: string;
  tagline: string;
  defaultSpeed: MotionSpeed;
  defaultCoverTransition: CoverTransitionStyle;
  defaultAmbient: AmbientEffectStyle;
  durationMs: number;
  easing: string;
}

export const MOTION_STYLE_LIST: MotionProfileMeta[] = [
  {
    id: "royal_curtain",
    label: "Royal Curtain",
    tagline: "Tirai emas megah & kilau lambat berkelas",
    defaultSpeed: "slow",
    defaultCoverTransition: "split_doors",
    defaultAmbient: "gold_dust",
    durationMs: 1050,
    easing: "cubic-bezier(0.22, 1, 0.36, 1)",
  },
  {
    id: "botanical_drift",
    label: "Botanical Drift",
    tagline: "Sapuan diagonal lembut & kelopak melayang",
    defaultSpeed: "slow",
    defaultCoverTransition: "fade",
    defaultAmbient: "petals",
    durationMs: 1000,
    easing: "cubic-bezier(0.25, 0.9, 0.35, 1)",
  },
  {
    id: "editorial_shutter",
    label: "Editorial Shutter",
    tagline: "Bukaan tajam bergaya rana kamera majalah",
    defaultSpeed: "brisk",
    defaultCoverTransition: "curtain_up",
    defaultAmbient: "none",
    durationMs: 780,
    easing: "cubic-bezier(0.16, 1, 0.3, 1)",
  },
  {
    id: "celestial_sparkle",
    label: "Celestial Sparkle",
    tagline: "Zoom-out sinematik & kilau bintang malam",
    defaultSpeed: "normal",
    defaultCoverTransition: "zoom_out",
    defaultAmbient: "sparkles",
    durationMs: 900,
    easing: "cubic-bezier(0.22, 1, 0.36, 1)",
  },
  {
    id: "cloud_storybook",
    label: "Cloud Storybook",
    tagline: "Mengambang halus bak halaman buku cerita",
    defaultSpeed: "slow",
    defaultCoverTransition: "fade",
    defaultAmbient: "bubbles",
    durationMs: 980,
    easing: "cubic-bezier(0.2, 0.85, 0.3, 1)",
  },
  {
    id: "playful_spring",
    label: "Playful Spring",
    tagline: "Pantulan ceria & energi ringan ramah anak",
    defaultSpeed: "brisk",
    defaultCoverTransition: "zoom_out",
    defaultAmbient: "bubbles",
    durationMs: 760,
    easing: "cubic-bezier(0.34, 1.4, 0.64, 1)",
  },
  {
    id: "serene_arch",
    label: "Serene Arch",
    tagline: "Membuka tenang dari tengah penuh khidmat",
    defaultSpeed: "slow",
    defaultCoverTransition: "split_doors",
    defaultAmbient: "gold_dust",
    durationMs: 1100,
    easing: "cubic-bezier(0.22, 1, 0.36, 1)",
  },
  {
    id: "silk_ribbon",
    label: "Silk Ribbon",
    tagline: "Sapuan horizontal halus bergaya kain sutra",
    defaultSpeed: "normal",
    defaultCoverTransition: "curtain_up",
    defaultAmbient: "petals",
    durationMs: 920,
    easing: "cubic-bezier(0.24, 1, 0.32, 1)",
  },
  {
    id: "paper_fold",
    label: "Paper Fold 3D",
    tagline: "Lipatan 3D elegan bak membuka kartu katun tebal",
    defaultSpeed: "normal",
    defaultCoverTransition: "curtain_up",
    defaultAmbient: "gold_dust",
    durationMs: 980,
    easing: "cubic-bezier(0.22, 1, 0.36, 1)",
  },
  {
    id: "cinema_pan",
    label: "Cinema Pan",
    tagline: "Geseran kamera layar lebar & dolly halus",
    defaultSpeed: "normal",
    defaultCoverTransition: "zoom_out",
    defaultAmbient: "sparkles",
    durationMs: 960,
    easing: "cubic-bezier(0.19, 1, 0.22, 1)",
  },
  {
    id: "velvet_bloom",
    label: "Velvet Bloom",
    tagline: "Bukaan melingkar lembut bak kelopak mekar",
    defaultSpeed: "slow",
    defaultCoverTransition: "fade",
    defaultAmbient: "petals",
    durationMs: 1120,
    easing: "cubic-bezier(0.22, 1, 0.36, 1)",
  },
  {
    id: "golden_glide",
    label: "Golden Glide",
    tagline: "Luncuran vertikal anggun & ekspansi halus",
    defaultSpeed: "slow",
    defaultCoverTransition: "split_doors",
    defaultAmbient: "gold_dust",
    durationMs: 1080,
    easing: "cubic-bezier(0.22, 1, 0.36, 1)",
  },
  {
    id: "prism_flip",
    label: "Prism Flip 3D",
    tagline: "Putaran 3D tipis ala membalik lembar lookbook",
    defaultSpeed: "normal",
    defaultCoverTransition: "split_doors",
    defaultAmbient: "bubbles",
    durationMs: 940,
    easing: "cubic-bezier(0.2, 0.85, 0.3, 1)",
  },
  {
    id: "none",
    label: "Tanpa Animasi",
    tagline: "Tampil instan tanpa efek gerak",
    defaultSpeed: "normal",
    defaultCoverTransition: "fade",
    defaultAmbient: "none",
    durationMs: 0,
    easing: "linear",
  },
];

export const MOTION_STYLE_MAP: Record<MotionStyle, MotionProfileMeta> =
  Object.fromEntries(MOTION_STYLE_LIST.map((m) => [m.id, m])) as Record<
    MotionStyle,
    MotionProfileMeta
  >;

export const MOTION_SPEED_OPTIONS: Array<{
  id: MotionSpeed;
  label: string;
  multiplier: number;
}> = [
  { id: "slow", label: "Syahdu", multiplier: 1.25 },
  { id: "normal", label: "Normal", multiplier: 1.0 },
  { id: "brisk", label: "Lincah", multiplier: 0.72 },
];

export const COVER_TRANSITION_OPTIONS: Array<{
  id: CoverTransitionStyle;
  label: string;
}> = [
  { id: "split_doors", label: "Belah Kiri-Kanan" },
  { id: "curtain_up", label: "Tirai Naik" },
  { id: "zoom_out", label: "Zoom Sinematik" },
  { id: "fade", label: "Pudar Halus" },
];

export const AMBIENT_EFFECT_OPTIONS: Array<{
  id: AmbientEffectStyle;
  label: string;
}> = [
  { id: "none", label: "Mati" },
  { id: "gold_dust", label: "Debu Emas" },
  { id: "petals", label: "Kelopak Bunga" },
  { id: "sparkles", label: "Kilau Bintang" },
  { id: "bubbles", label: "Gelembung Lembut" },
];

export interface TemplateMotionAssignment {
  motionStyle: MotionStyle;
  motionSpeed: MotionSpeed;
  coverTransition: CoverTransitionStyle;
  ambientEffect: AmbientEffectStyle;
}

/**
 * Curated bespoke motion signature for each of the 27 templates.
 */
export const TEMPLATE_MOTION_ASSIGNMENTS: Record<
  string,
  TemplateMotionAssignment
> = {
  // Pernikahan (4)
  "aurelia-obsidian": {
    motionStyle: "royal_curtain",
    motionSpeed: "slow",
    coverTransition: "split_doors",
    ambientEffect: "gold_dust",
  },
  "sakinah-ivory": {
    motionStyle: "royal_curtain",
    motionSpeed: "slow",
    coverTransition: "curtain_up",
    ambientEffect: "gold_dust",
  },
  "senja-botanical": {
    motionStyle: "botanical_drift",
    motionSpeed: "slow",
    coverTransition: "fade",
    ambientEffect: "petals",
  },
  "nadia-minimalis": {
    motionStyle: "editorial_shutter",
    motionSpeed: "brisk",
    coverTransition: "curtain_up",
    ambientEffect: "none",
  },

  // Lamaran & Tunangan (2)
  "sienna-atelier-lamaran": {
    motionStyle: "silk_ribbon",
    motionSpeed: "normal",
    coverTransition: "curtain_up",
    ambientEffect: "petals",
  },
  "camellia-atelier-tunangan": {
    motionStyle: "paper_fold",
    motionSpeed: "slow",
    coverTransition: "curtain_up",
    ambientEffect: "petals",
  },

  // Ulang Tahun (5)
  "lumiere-noir-birthday": {
    motionStyle: "celestial_sparkle",
    motionSpeed: "normal",
    coverTransition: "zoom_out",
    ambientEffect: "sparkles",
  },
  "wonderland-pastel-birthday": {
    motionStyle: "cloud_storybook",
    motionSpeed: "slow",
    coverTransition: "fade",
    ambientEffect: "bubbles",
  },
  "ceria-festive": {
    motionStyle: "cinema_pan",
    motionSpeed: "brisk",
    coverTransition: "zoom_out",
    ambientEffect: "sparkles",
  },
  "little-safari-birthday": {
    motionStyle: "playful_spring",
    motionSpeed: "brisk",
    coverTransition: "zoom_out",
    ambientEffect: "bubbles",
  },
  "cloud-storybook-birthday": {
    motionStyle: "cloud_storybook",
    motionSpeed: "slow",
    coverTransition: "curtain_up",
    ambientEffect: "bubbles",
  },

  // Wisuda (3)
  "oxford-sovereign-wisuda": {
    motionStyle: "editorial_shutter",
    motionSpeed: "normal",
    coverTransition: "split_doors",
    ambientEffect: "gold_dust",
  },
  "laurel-ivory-wisuda": {
    motionStyle: "paper_fold",
    motionSpeed: "normal",
    coverTransition: "curtain_up",
    ambientEffect: "petals",
  },
  "karya-wisuda": {
    motionStyle: "prism_flip",
    motionSpeed: "brisk",
    coverTransition: "zoom_out",
    ambientEffect: "sparkles",
  },

  // Aqiqah (3)
  "rahma-aqiqah": {
    motionStyle: "silk_ribbon",
    motionSpeed: "slow",
    coverTransition: "fade",
    ambientEffect: "petals",
  },
  "aqiqah-pearl-sanctuary": {
    motionStyle: "velvet_bloom",
    motionSpeed: "slow",
    coverTransition: "fade",
    ambientEffect: "gold_dust",
  },
  "aqiqah-sage-garden": {
    motionStyle: "botanical_drift",
    motionSpeed: "slow",
    coverTransition: "curtain_up",
    ambientEffect: "petals",
  },

  // Khitanan (3)
  "farhan-khitan": {
    motionStyle: "serene_arch",
    motionSpeed: "normal",
    coverTransition: "split_doors",
    ambientEffect: "gold_dust",
  },
  "khitan-andalusia-emerald": {
    motionStyle: "serene_arch",
    motionSpeed: "slow",
    coverTransition: "split_doors",
    ambientEffect: "sparkles",
  },
  "khitan-heritage-velvet": {
    motionStyle: "golden_glide",
    motionSpeed: "slow",
    coverTransition: "curtain_up",
    ambientEffect: "gold_dust",
  },

  // Pengajian (3)
  "nur-kajian": {
    motionStyle: "serene_arch",
    motionSpeed: "slow",
    coverTransition: "fade",
    ambientEffect: "gold_dust",
  },
  "pengajian-majelis-ivory": {
    motionStyle: "serene_arch",
    motionSpeed: "slow",
    coverTransition: "curtain_up",
    ambientEffect: "none",
  },
  "pengajian-qalbu-midnight": {
    motionStyle: "celestial_sparkle",
    motionSpeed: "slow",
    coverTransition: "split_doors",
    ambientEffect: "sparkles",
  },

  // Baby Shower (2)
  "baby-shower-cloud-pearl": {
    motionStyle: "velvet_bloom",
    motionSpeed: "slow",
    coverTransition: "fade",
    ambientEffect: "bubbles",
  },
  "baby-shower-sage-linen": {
    motionStyle: "botanical_drift",
    motionSpeed: "normal",
    coverTransition: "curtain_up",
    ambientEffect: "petals",
  },

  // Acara Keluarga (2)
  "keluarga-pendopo-heritage": {
    motionStyle: "golden_glide",
    motionSpeed: "slow",
    coverTransition: "split_doors",
    ambientEffect: "gold_dust",
  },
  "keluarga-maison-ivory": {
    motionStyle: "prism_flip",
    motionSpeed: "slow",
    coverTransition: "fade",
    ambientEffect: "gold_dust",
  },
};

export function resolveMotionProfile(input?: {
  motionStyle?: MotionStyle;
  motionSpeed?: MotionSpeed;
  coverTransition?: CoverTransitionStyle;
  ambientEffect?: AmbientEffectStyle;
  animationPreset?: "cinematic" | "gentle" | "none";
  layoutPreset?: string;
}): {
  motionStyle: MotionStyle;
  motionSpeed: MotionSpeed;
  coverTransition: CoverTransitionStyle;
  ambientEffect: AmbientEffectStyle;
  durationMs: number;
  easing: string;
  dataAnimation: string;
} {
  if (input?.animationPreset === "none" || input?.motionStyle === "none") {
    return {
      motionStyle: "none",
      motionSpeed: "normal",
      coverTransition: "fade",
      ambientEffect: "none",
      durationMs: 0,
      easing: "linear",
      dataAnimation: "none",
    };
  }

  const inferredStyle: MotionStyle =
    input?.motionStyle ??
    (input?.layoutPreset === "botanical_couture"
      ? "botanical_drift"
      : input?.layoutPreset === "editorial_noir"
        ? "editorial_shutter"
        : input?.layoutPreset === "celestial_soiree"
          ? "celestial_sparkle"
          : input?.layoutPreset === "serene_sanctuary"
            ? "serene_arch"
            : input?.layoutPreset === "atelier_silk"
              ? "silk_ribbon"
              : "royal_curtain");

  const meta = MOTION_STYLE_MAP[inferredStyle] ?? MOTION_STYLE_MAP.royal_curtain;
  const speed = input?.motionSpeed ?? meta.defaultSpeed;
  const speedMult =
    MOTION_SPEED_OPTIONS.find((s) => s.id === speed)?.multiplier ?? 1;

  return {
    motionStyle: meta.id,
    motionSpeed: speed,
    coverTransition: input?.coverTransition ?? meta.defaultCoverTransition,
    ambientEffect: input?.ambientEffect ?? meta.defaultAmbient,
    durationMs: Math.round(meta.durationMs * speedMult),
    easing: meta.easing,
    dataAnimation: meta.id,
  };
}
