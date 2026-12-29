"use client";

import { memo, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import {
  BadgeCheck,
  BookOpen,
  Calendar,
  CalendarPlus,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  Disc3,
  ExternalLink,
  Gift,
  GraduationCap,
  Heart,
  MailOpen,
  MapPin,
  PartyPopper,
  Play,
  Send,
  Sparkles,
  VolumeX,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  AmbientDustOverlay,
  CinematicReveal,
  CornerFlourish,
  LuxuryDivider,
  MonogramCrest,
  OrnamentalBackdropPattern,
} from "@/components/ornaments/luxury-ornaments";
import { AmbientChimePlayer } from "@/components/invitation/ambient-audio";
import { CountdownClock } from "@/components/invitation/countdown-clock";
import { WhatsappFooterIcon } from "@/components/invitation/whatsapp-footer-icon";
import { isValidMediaSource, sanitizeCustomCss } from "../schema";
import { withTemplateAssetVersion } from "../asset-version";
import { resolveMotionProfile } from "../motion-profiles";
import { resolveSectionBackground } from "../section-backgrounds";
import type {
  InvitationDataMap,
  InvitationSectionState,
  SectionStyleConfig,
  TemplateFontChoice,
  TemplateThemeConfig,
  TemplateVersionSchema,
} from "../types";

export interface WishEntry {
  id: string;
  name: string;
  attendance: "HADIR" | "TIDAK_HADIR" | "MASIH_RAGU";
  guestCount: number;
  message: string;
  timeLabel: string;
}

export interface TemplateEntitlementLimits {
  maxPhotos?: number;
  maxVideos?: number;
  allowMusic?: boolean;
  allowDigitalGift?: boolean;
  allowVideo?: boolean;
}

export interface TemplateRendererProps {
  schema: TemplateVersionSchema;
  data: InvitationDataMap;
  sectionStates: InvitationSectionState[];
  themeConfig: TemplateThemeConfig;
  guestName?: string;
  mode?: "full" | "studio";
  initialOpened?: boolean;
  invitationSlug?: string;
  initialWishes?: WishEntry[];
  initialAttendanceCounts?: {
    hadir: number;
    tidakHadir: number;
    ragu: number;
  };
  entitlements?: TemplateEntitlementLimits;
  adminWhatsappNumber?: string;
}

function asString(value: unknown, fallback = ""): string {
  return typeof value === "string" && value.trim().length > 0 ? value : fallback;
}

function asBoolean(value: unknown, fallback = false): boolean {
  return typeof value === "boolean" ? value : fallback;
}

function asRepeater(value: unknown): Array<Record<string, string>> {
  return Array.isArray(value) ? (value as Array<Record<string, string>>) : [];
}

function resolveFontStack(choice?: TemplateFontChoice): string | undefined {
  switch (choice) {
    case "cormorant":
      return 'var(--font-cormorant), Georgia, serif';
    case "jakarta":
      return 'var(--font-plus-jakarta), ui-sans-serif, system-ui, sans-serif';
    case "great_vibes":
      return 'var(--font-great-vibes), cursive';
    case "amiri":
      return 'var(--font-amiri), Georgia, serif';
    case "serif":
      return 'Georgia, Cambria, "Times New Roman", serif';
    case "sans":
      return 'ui-sans-serif, system-ui, -apple-system, sans-serif';
    default:
      return undefined;
  }
}

function extractVideoEmbedUrl(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.replace(/^www\./, "").toLowerCase();
    if (host === "youtube.com" || host === "m.youtube.com") {
      if (parsed.pathname === "/watch") {
        const id = parsed.searchParams.get("v");
        return id ? `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}` : null;
      }
      if (parsed.pathname.startsWith("/live/") || parsed.pathname.startsWith("/embed/")) {
        const id = parsed.pathname.split("/")[2];
        return id ? `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}` : null;
      }
    }
    if (host === "youtu.be") {
      const id = parsed.pathname.replace(/^\//, "").split("/")[0];
      return id ? `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}` : null;
    }
    if (host === "vimeo.com") {
      const id = parsed.pathname.replace(/^\//, "").split("/")[0];
      if (id && /^\d+$/.test(id)) {
        return `https://player.vimeo.com/video/${id}`;
      }
    }
  } catch {
    return null;
  }
  return null;
}

function getPaddingClass(size?: SectionStyleConfig["paddingSize"]): string {
  if (size === "compact") return "px-5 py-10 sm:px-8 sm:py-12";
  if (size === "spacious") return "px-5 py-20 sm:px-8 sm:py-28";
  return "px-5 py-14 sm:px-8 sm:py-18";
}

function SectionBackgroundLayer({
  imageUrl,
  tintColor,
  opacity = 0.78,
}: {
  imageUrl: string;
  tintColor: string;
  opacity?: number;
}) {
  if (!imageUrl || !isValidMediaSource(imageUrl)) return null;
  const versionedUrl = withTemplateAssetVersion(imageUrl);

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {imageUrl.startsWith("/images/") ? (
        <Image
          src={versionedUrl}
          alt=""
          fill
          loading="lazy"
          sizes="(max-width: 640px) 100vw, 540px"
          className="object-cover object-center"
        />
      ) : (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          src={versionedUrl}
          alt=""
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover object-center"
        />
      )}
      <div
        className="absolute inset-0"
        style={{ backgroundColor: tintColor, opacity }}
      />
    </div>
  );
}

function buildGoogleCalendarUrl(title: string, isoDate: string, details: string, location: string) {
  const start = isoDate ? new Date(isoDate) : new Date(Date.now() + 86400000 * 30);
  const validStart = Number.isNaN(start.getTime()) ? new Date() : start;
  const end = new Date(validStart.getTime() + 3 * 60 * 60 * 1000);
  const fmt = (d: Date) =>
    d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: title,
    dates: `${fmt(validStart)}/${fmt(end)}`,
    details,
    location,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

const INITIAL_SAMPLE_WISHES: WishEntry[] = [
  {
    id: "wish-1",
    name: "Reza Andika Putra",
    attendance: "HADIR",
    guestCount: 2,
    message:
      "Selamat menempuh babak baru! Semoga senantiasa dilimpahi keberkahan, ketenteraman, dan kebahagiaan hingga menua bersama.",
    timeLabel: "2 jam yang lalu",
  },
  {
    id: "wish-2",
    name: "dr. Faizur Rohman & Keluarga",
    attendance: "HADIR",
    guestCount: 2,
    message:
      "InsyaAllah kami hadir tepat waktu. Terima kasih atas undangannya yang sangat berkesan dan hangat.",
    timeLabel: "5 jam yang lalu",
  },
  {
    id: "wish-3",
    name: "Siti Fatimatus Zahra, S.H.",
    attendance: "MASIH_RAGU",
    guestCount: 1,
    message:
      "Doa terbaik untuk kelancaran seluruh rangkaian acara dari awal hingga akhir. Semoga penuh keberkahan!",
    timeLabel: "1 hari yang lalu",
  },
];

export const TemplateRenderer = memo(function TemplateRenderer({
  schema,
  data: rawData,
  sectionStates,
  themeConfig,
  guestName = "Bapak/Ibu Tamu Undangan",
  mode = "studio",
  initialOpened,
  invitationSlug,
  initialWishes,
  initialAttendanceCounts,
  entitlements,
  adminWhatsappNumber,
}: TemplateRendererProps) {
  const data = useMemo<InvitationDataMap>(() => {
    const next: InvitationDataMap = {};
    for (const [k, v] of Object.entries(rawData)) {
      if (typeof v === "string") {
        next[k] = withTemplateAssetVersion(v);
      } else if (Array.isArray(v)) {
        next[k] = v.map((item) => {
          if (typeof item === "string") return withTemplateAssetVersion(item);
          if (item && typeof item === "object") {
            const copy: Record<string, string> = {};
            for (const [rk, rv] of Object.entries(item)) {
              copy[rk] =
                typeof rv === "string" ? withTemplateAssetVersion(rv) : rv;
            }
            return copy;
          }
          return item;
        }) as InvitationDataMap[string];
      } else {
        next[k] = v;
      }
    }
    return next;
  }, [rawData]);
  const allowMusic = entitlements?.allowMusic !== false;
  const allowDigitalGift = entitlements?.allowDigitalGift !== false;
  const allowVideo = entitlements?.allowVideo !== false;
  const maxVideoSlots =
    typeof entitlements?.maxVideos === "number" && entitlements.maxVideos >= 0
      ? entitlements.maxVideos
      : null;
  const maxGalleryPhotos =
    typeof entitlements?.maxPhotos === "number" && entitlements.maxPhotos > 0
      ? entitlements.maxPhotos
      : null;
  const [isOpened, setIsOpened] = useState(
    initialOpened !== undefined ? initialOpened : mode === "studio"
  );
  const [coverExiting, setCoverExiting] = useState(false);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [envelopeOpen, setEnvelopeOpen] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  // RSVP & Wishes live interactive state
  const [rsvpName, setRsvpName] = useState(guestName);
  const [rsvpAttendance, setRsvpAttendance] = useState<
    "HADIR" | "TIDAK_HADIR" | "MASIH_RAGU"
  >("HADIR");
  const [rsvpGuests, setRsvpGuests] = useState(2);
  const [rsvpMessage, setRsvpMessage] = useState("");
  const [rsvpSubmitting, setRsvpSubmitting] = useState(false);
  const [rsvpError, setRsvpError] = useState<string | null>(null);
  const [rsvpSubmittedNotice, setRsvpSubmittedNotice] = useState(false);
  const [wishes, setWishes] = useState<WishEntry[]>(
    () =>
      initialWishes ?? (invitationSlug ? [] : INITIAL_SAMPLE_WISHES)
  );
  const [liveCounts, setLiveCounts] = useState(
    () =>
      initialAttendanceCounts ??
      (invitationSlug
        ? { hadir: 0, tidakHadir: 0, ragu: 0 }
        : { hadir: 16, tidakHadir: 2, ragu: 2 })
  );

  const chimeRef = useRef<AmbientChimePlayer | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setRsvpName(guestName);
  }, [guestName]);

  useEffect(() => {
    return () => {
      chimeRef.current?.dispose();
    };
  }, []);

  const eventDatetimeIso = asString(data.event_datetime_iso, "2027-03-14T08:00");

  function toggleMusic(forcePlay?: boolean) {
    if (!allowMusic) return;
    if (!chimeRef.current) {
      chimeRef.current = new AmbientChimePlayer();
    }
    const nextState = forcePlay !== undefined ? forcePlay : !musicPlaying;
    if (nextState) {
      chimeRef.current.start();
      setMusicPlaying(true);
    } else {
      chimeRef.current.stop();
      setMusicPlaying(false);
    }
  }

  function handleOpenInvitation() {
    if (
      themeConfig.animationPreset !== "none" &&
      themeConfig.motionStyle !== "none"
    ) {
      setCoverExiting(true);
      setTimeout(() => setCoverExiting(false), 880);
    }
    setIsOpened(true);
    toggleMusic(true);
  }

  function handleCopyAccount(key: string, text: string) {
    navigator.clipboard?.writeText(text).catch(() => { });
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  }

  async function handleRsvpSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!rsvpName.trim()) return;
    setRsvpError(null);

    if (invitationSlug) {
      setRsvpSubmitting(true);
      try {
        const res = await fetch(
          `/api/public/invitations/${encodeURIComponent(invitationSlug)}/rsvp`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              guestName: rsvpName.trim(),
              status: rsvpAttendance,
              guestCount: rsvpAttendance === "HADIR" ? rsvpGuests : 0,
              message: rsvpMessage.trim() || undefined,
            }),
          }
        );
        const payload = (await res.json().catch(() => ({}))) as {
          error?: string;
        };
        if (!res.ok) {
          setRsvpError(payload.error ?? "Gagal mengirim RSVP.");
          setRsvpSubmitting(false);
          return;
        }
      } catch {
        setRsvpError("Koneksi terputus saat mengirim RSVP.");
        setRsvpSubmitting(false);
        return;
      }
      setRsvpSubmitting(false);
    }

    const entry: WishEntry = {
      id: `wish-${Date.now()}`,
      name: rsvpName.trim(),
      attendance: rsvpAttendance,
      guestCount: rsvpAttendance === "HADIR" ? rsvpGuests : 0,
      message:
        rsvpMessage.trim() ||
        "Selamat dan doa terbaik untuk kelancaran serta keberkahan acara.",
      timeLabel: "Baru saja",
    };
    setWishes((prev) => [entry, ...prev]);
    setLiveCounts((prev) => ({
      hadir: prev.hadir + (rsvpAttendance === "HADIR" ? 1 : 0),
      tidakHadir: prev.tidakHadir + (rsvpAttendance === "TIDAK_HADIR" ? 1 : 0),
      ragu: prev.ragu + (rsvpAttendance === "MASIH_RAGU" ? 1 : 0),
    }));
    setRsvpMessage("");
    setRsvpSubmittedNotice(true);
    setTimeout(() => setRsvpSubmittedNotice(false), 3500);
  }

  const orderedVisibleSections = useMemo(
    () =>
      [...sectionStates]
        .filter((s) => s.isVisible)
        .sort((a, b) => a.sortOrder - b.sortOrder)
        .map((state) => {
          const def = schema.sections.find(
            (sec) => sec.sectionKey === state.sectionKey
          );
          if (!def) return null;
          return state.styleConfig
            ? {
                ...def,
                styleConfig: {
                  ...(def.styleConfig ?? {}),
                  ...state.styleConfig,
                },
              }
            : def;
        })
        .filter((sec): sec is NonNullable<typeof sec> => Boolean(sec)),
    [sectionStates, schema.sections]
  );

  // Full-control customizable micro-labels (fall back to clean Indonesian defaults)
  const uiGreetingLabel = asString(
    data.ui_greeting_label,
    "Kepada Bapak / Ibu / Saudara/i"
  );
  const uiGreetingNote = asString(
    data.ui_greeting_note,
    "Mohon maaf apabila terdapat kesalahan penulisan nama & gelar"
  );
  const uiOpenButtonLabel = asString(data.ui_open_button_label, "Buka Undangan");
  const uiCalendarButtonLabel = asString(
    data.ui_calendar_button_label,
    "Simpan ke Google Calendar"
  );
  const uiMapsButtonLabel = asString(data.ui_maps_button_label, "Peta Lokasi");
  const uiRsvpSubmitLabel = asString(
    data.ui_rsvp_submit_label,
    "Kirim Konfirmasi & Doa"
  );
  const uiCdDaysLabel = asString(data.ui_cd_days, "Hari");
  const uiCdHoursLabel = asString(data.ui_cd_hours, "Jam");
  const uiCdMinutesLabel = asString(data.ui_cd_minutes, "Menit");
  const uiCdSecondsLabel = asString(data.ui_cd_seconds, "Detik");

  const hasGuestbookVisible = orderedVisibleSections.some(
    (s) => s.componentKey === "guestbook"
  );

  // Design Tokens derived from preset + themeConfig
  const preset = themeConfig.layoutPreset ?? "velvet_majesty";
  const ornamentVariant =
    themeConfig.ornamentStyle ??
    (preset === "botanical_couture"
      ? "botanical"
      : preset === "serene_sanctuary"
        ? "arch"
        : preset === "editorial_noir"
          ? "minimal"
          : "royal");

  const stageDark = themeConfig.stageDarkColor ?? "#1b130f";
  const accent = themeConfig.accentColor;
  const primary = themeConfig.primaryColor;
  const bgLight = themeConfig.backgroundColor;
  const surface = themeConfig.surfaceColor;
  const textMain = themeConfig.textColor;

  const coverKenBurns = themeConfig.coverKenBurns !== false;
  const showOrnaments = themeConfig.showOrnaments !== false;
  const overlayRatio = Math.min(0.9, Math.max(0.1, (themeConfig.overlayOpacity ?? 55) / 100));
  const resolvedMotion = useMemo(
    () =>
      resolveMotionProfile({
        motionStyle: themeConfig.motionStyle,
        motionSpeed: themeConfig.motionSpeed,
        coverTransition: themeConfig.coverTransition,
        ambientEffect: themeConfig.ambientEffect,
        animationPreset: themeConfig.animationPreset,
        layoutPreset: themeConfig.layoutPreset,
      }),
    [
      themeConfig.motionStyle,
      themeConfig.motionSpeed,
      themeConfig.coverTransition,
      themeConfig.ambientEffect,
      themeConfig.animationPreset,
      themeConfig.layoutPreset,
    ]
  );
  const animationPreset = resolvedMotion.motionStyle;
  const ambientEffect = resolvedMotion.ambientEffect;
  const fontScale = themeConfig.fontScale ?? "normal";
  const buttonStyle = themeConfig.buttonStyle ?? "pill";
  const cardStyle = themeConfig.cardStyle ?? "elevated";

  const headingFontStack =
    resolveFontStack(themeConfig.headingFont) ??
    (themeConfig.fontStyle === "sans"
      ? 'var(--font-plus-jakarta), ui-sans-serif, sans-serif'
      : 'var(--font-cormorant), Georgia, serif');
  const bodyFontStack =
    resolveFontStack(themeConfig.bodyFont) ??
    'var(--font-plus-jakarta), ui-sans-serif, sans-serif';
  const scriptFontStack =
    resolveFontStack(themeConfig.scriptFont) ??
    'var(--font-great-vibes), cursive';

  const templateCssVars = {
    "--yumna-heading-font": headingFontStack,
    "--yumna-body-font": bodyFontStack,
    "--yumna-script-font": scriptFontStack,
    "--yumna-motion-duration": `${resolvedMotion.durationMs}ms`,
    "--yumna-motion-ease": resolvedMotion.easing,
  } as React.CSSProperties;

  const safeCustomCss = useMemo(
    () => sanitizeCustomCss(themeConfig.customCss),
    [themeConfig.customCss]
  );

  const perSectionOverrideCss = useMemo(() => {
    const rules: string[] = [];
    for (const sec of orderedVisibleSections) {
      if (
        sec.componentKey === "custom_banner" ||
        sec.componentKey === "custom_cards" ||
        sec.componentKey === "custom_video"
      ) {
        continue;
      }
      const st = sec.styleConfig;
      if (!st) continue;
      const decls: string[] = [];
      if (st.backgroundColor && /^#[0-9a-fA-F]{6}$/.test(st.backgroundColor)) {
        decls.push(`background-color: ${st.backgroundColor} !important;`);
      } else if (st.themeTone === "dark") {
        decls.push(`background-color: ${stageDark} !important; color: #faf6ef !important;`);
      } else if (st.themeTone === "light") {
        decls.push(`background-color: ${bgLight} !important; color: ${textMain} !important;`);
      } else if (st.themeTone === "accent") {
        decls.push(`background-color: ${primary} !important; color: #faf6ef !important;`);
      }
      if (st.backgroundGradient && !/[<>]/.test(st.backgroundGradient)) {
        decls.push(`background-image: ${st.backgroundGradient} !important;`);
      }
      if (st.paddingSize === "compact") {
        decls.push("padding-top: 2.5rem !important; padding-bottom: 2.5rem !important;");
      } else if (st.paddingSize === "spacious") {
        decls.push("padding-top: 6rem !important; padding-bottom: 6rem !important;");
      }
      if (st.textAlign === "left") {
        decls.push("text-align: left !important;");
      }
      if (decls.length > 0) {
        const safeKey = sec.sectionKey.replace(/[^a-z0-9_]/gi, "");
        rules.push(`.yumna-template-root [data-yumna-sec="${safeKey}"] > section { ${decls.join(" ")} }`);
      }
    }
    return rules.join("\n");
  }, [orderedVisibleSections, stageDark, bgLight, textMain, primary]);

  const archCardRadius =
    cardStyle === "minimal"
      ? "rounded-xl"
      : cardStyle === "bordered"
        ? "rounded-2xl"
        : preset === "editorial_noir"
          ? "rounded-md"
          : preset === "atelier_silk"
            ? "rounded-[42px]"
            : preset === "velvet_majesty"
              ? "rounded-t-[110px] rounded-b-[28px]"
              : preset === "serene_sanctuary"
                ? "rounded-t-[90px] rounded-b-[24px]"
                : "rounded-[36px]";

  const portraitFrameRadius =
    themeConfig.photoFrameStyle === "oval"
      ? "rounded-full"
      : themeConfig.photoFrameStyle === "rounded"
        ? "rounded-3xl"
        : themeConfig.photoFrameStyle === "editorial"
          ? "rounded-sm"
          : themeConfig.photoFrameStyle === "arch"
            ? "rounded-t-full rounded-b-3xl"
            : preset === "editorial_noir"
              ? "rounded-sm"
              : preset === "celestial_soiree"
                ? "rounded-full"
                : "rounded-t-full rounded-b-3xl";

  const ctaButtonShape =
    buttonStyle === "sharp" ? "rounded-md" : "rounded-full";
  const ctaButtonStyle: React.CSSProperties =
    buttonStyle === "outline"
      ? {
        backgroundColor: "transparent",
        border: `1.5px solid ${accent}`,
        color: "#faf7f2",
      }
      : buttonStyle === "gold_gradient"
        ? {
          background: `linear-gradient(135deg, ${accent} 0%, #f0d79c 50%, ${accent} 100%)`,
          color: "#1a120b",
        }
        : {
          background: `linear-gradient(135deg, ${accent} 0%, #e5c687 50%, ${accent} 100%)`,
          color: "#1a120b",
        };

  const patternVariant =
    preset === "botanical_couture" || preset === "celestial_soiree"
      ? "botanical"
      : preset === "serene_sanctuary"
        ? "geometric"
        : "kawung";

  const coverSectionDef = schema.sections.find((s) => s.componentKey === "cover");
  const resolvedCoverBg = coverSectionDef
    ? resolveSectionBackground(coverSectionDef, data, schema.categorySlug)
    : null;
  const coverPhoto =
    resolvedCoverBg?.imageUrl ||
    asString(data.cover_photo_url, "/images/templates/wedding-royal-cover.jpg");
  const heroPhoto =
    (resolvedCoverBg?.source === "user" ? resolvedCoverBg.imageUrl : "") ||
    asString(data.hero_photo_url, coverPhoto);
  const eventTitle = asString(data.event_title, schema.templateName);
  const eyebrowText = asString(data.eyebrow_text, schema.categoryName);

  // Track which custom_video blocks fit within the active package maxVideos quota
  const allowedVideoSectionKeys = useMemo(() => {
    const keys = new Set<string>();
    const videoSections = schema.sections
      .filter((s) => s.componentKey === "custom_video")
      .sort((a, b) => a.sortOrder - b.sortOrder);
    const limit = maxVideoSlots === null ? videoSections.length : maxVideoSlots;
    for (let i = 0; i < Math.min(videoSections.length, limit); i++) {
      keys.add(videoSections[i].sectionKey);
    }
    return keys;
  }, [schema.sections, maxVideoSlots]);

  // Gallery items for Lightbox (respects active package maxPhotos when provided)
  const galleryItems = useMemo(() => {
    const valid = asRepeater(data.gallery_items).filter(
      (item) => item.imageUrl && isValidMediaSource(item.imageUrl)
    );
    return maxGalleryPhotos ? valid.slice(0, maxGalleryPhotos) : valid;
  }, [data.gallery_items, maxGalleryPhotos]);

  // Attendance counts
  const hadirCount = liveCounts.hadir;
  const tidakHadirCount = liveCounts.tidakHadir;
  const raguCount = liveCounts.ragu;

  function scrollToSection(id: string) {
    const el = containerRef.current?.querySelector(`#${id}`);
    el?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  // =========================================================================
  // 1. LOCKED FULL-SCREEN CINEMATIC COVER GATE
  // =========================================================================
  if (!isOpened && preset === "atelier_silk") {
    return (
      <div
        data-font-scale={fontScale}
        data-animation={animationPreset}
        className={cn(
          "yumna-template-root relative flex w-full flex-col justify-between overflow-hidden px-5 py-7 select-none sm:px-8 sm:py-9",
          mode === "full" ? "min-h-[calc(100vh-57px)]" : "min-h-[660px]"
        )}
        style={{ ...templateCssVars, backgroundColor: bgLight, color: textMain }}
      >
        {perSectionOverrideCss && <style>{perSectionOverrideCss}</style>}
        {safeCustomCss && <style>{safeCustomCss}</style>}

        {/* Outer Atelier Double Hairline Passepartout Frame */}
        <div
          className="pointer-events-none absolute inset-3 rounded-[28px] border sm:inset-4"
          style={{ borderColor: `${accent}45` }}
        />
        <AmbientDustOverlay color={accent} effect={ambientEffect} />
        <div
          className="pointer-events-none absolute inset-4.5 rounded-[22px] border sm:inset-6"
          style={{ borderColor: `${primary}14` }}
        />

        {/* Studio Quick Switch */}
        {mode === "studio" && (
          <div className="relative z-20 mb-2 flex justify-end">
            <button
              type="button"
              onClick={() => setIsOpened(true)}
              className="rounded-full border px-3 py-1 text-[11px] font-medium transition hover:opacity-80"
              style={{
                borderColor: `${primary}30`,
                backgroundColor: surface,
                color: primary,
              }}
            >
              Lewati ke Isi Undangan &rarr;
            </button>
          </div>
        )}

        {/* Top Asymmetric Atelier Header Bar */}
        <div
          className="relative z-10 mx-auto flex w-full max-w-sm items-center justify-between border-b pb-3"
          style={{ borderColor: `${accent}38` }}
        >
          <span
            className="text-[9px] font-semibold uppercase tracking-[0.28em]"
            style={{ color: accent }}
          >
            {eyebrowText}
          </span>
          <span
            className="font-mono text-[10px] tracking-[0.2em] opacity-70"
            style={{ color: primary }}
          >
            {asString(data.event_date_numeric, "2027")}
          </span>
        </div>

        {/* Center Cameo Portrait with Offset Atelier Border */}
        <div className="relative z-10 mx-auto my-6 flex flex-col items-center text-center">
          <div className="relative">
            <div
              className="pointer-events-none absolute -right-2.5 -bottom-2.5 inset-0 rounded-t-full rounded-b-[42px] border"
              style={{ borderColor: `${accent}70` }}
            />
            <div
              className="relative h-64 w-48 overflow-hidden rounded-t-full rounded-b-[42px] border-2 shadow-xl sm:h-72 sm:w-52"
              style={{ borderColor: surface, backgroundColor: stageDark }}
            >
              {isValidMediaSource(coverPhoto) && (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={coverPhoto}
                  alt={eventTitle}
                  decoding="async"
                  fetchPriority="high"
                  className={cn(
                    "h-full w-full object-cover object-top",
                    coverKenBurns && animationPreset !== "none" && "animate-ken-burns"
                  )}
                />
              )}
            </div>
          </div>

          <div className="mt-6">
            <h1
              className="font-display text-4xl font-semibold tracking-tight sm:text-5xl"
              style={{ color: primary }}
            >
              {eventTitle}
            </h1>
            {asString(data.event_date_label) && (
              <p
                className="mt-1.5 font-display text-sm italic tracking-wider"
                style={{ color: accent }}
              >
                {asString(data.event_date_label)}
              </p>
            )}
          </div>
        </div>

        {/* Bottom Parchment Guest Card & Sculpted Atelier Button */}
        <div className="relative z-10 mx-auto w-full max-w-xs text-center">
          <div
            className="rounded-2xl border px-5 py-3.5 shadow-sm"
            style={{
              backgroundColor: surface,
              borderColor: `${accent}40`,
            }}
          >
            <p className="text-[9px] font-semibold uppercase tracking-[0.24em] opacity-60">
              {uiGreetingLabel}
            </p>
            <p
              className="mt-1 font-display text-xl font-semibold"
              style={{ color: primary }}
            >
              {guestName}
            </p>
          </div>

          <button
            type="button"
            onClick={handleOpenInvitation}
            className={cn(
              "mt-5 inline-flex w-full items-center justify-center gap-2.5 px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] shadow-lg transition duration-300 hover:scale-[1.01]",
              ctaButtonShape
            )}
            style={{
              backgroundColor: primary,
              color: "#faf7f2",
              border: `1px solid ${accent}65`,
            }}
          >
            <MailOpen className="h-4 w-4" style={{ color: accent }} />
            {uiOpenButtonLabel}
          </button>
        </div>
      </div>
    );
  }

  if (!isOpened) {
    return (
      <div
        data-font-scale={fontScale}
        data-animation={animationPreset}
        className={cn(
          "yumna-template-root relative flex w-full flex-col justify-between overflow-hidden select-none",
          mode === "full" ? "min-h-[calc(100vh-57px)]" : "min-h-[640px]"
        )}
        style={{ ...templateCssVars, backgroundColor: stageDark, color: "#faf7f2" }}
      >
        {perSectionOverrideCss && <style>{perSectionOverrideCss}</style>}
        {safeCustomCss && <style>{safeCustomCss}</style>}
        {/* Full-bleed Ken Burns Portrait */}
        {isValidMediaSource(coverPhoto) && (
          <div className="absolute inset-0 overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={coverPhoto}
              alt={eventTitle}
              decoding="async"
              fetchPriority="high"
              className={cn(
                "h-full w-full object-cover object-top",
                coverKenBurns && animationPreset !== "none" && "animate-ken-burns"
              )}
            />
          </div>
        )}

        {/* Multi-layer Atmospheric Vignette */}
        <div
          className="absolute inset-0"
          style={{
            background: `linear-gradient(180deg, rgba(10,8,7,${overlayRatio}) 0%, rgba(10,8,7,${Math.max(0.1, overlayRatio * 0.3)}) 36%, rgba(10,8,7,${Math.min(0.92, overlayRatio + 0.2)}) 70%, ${stageDark} 100%)`,
          }}
        />

        {/* Subtle Inner Architectural Border Frame */}
        <div
          className="pointer-events-none absolute inset-3.5 rounded-2xl border sm:inset-5"
          style={{ borderColor: `${accent}45` }}
        />

        <AmbientDustOverlay color={accent} effect={ambientEffect} />

        {/* Studio Quick Switch Back to Body */}
        {mode === "studio" && (
          <div className="relative z-20 flex justify-end p-4">
            <button
              type="button"
              onClick={() => setIsOpened(true)}
              className="rounded-full border border-white/25 bg-black/45 px-3 py-1 text-[11px] font-medium text-white backdrop-blur-md hover:bg-black/65"
            >
              Lewati ke Isi Undangan &rarr;
            </button>
          </div>
        )}

        {/* Top Monogram & Eyebrow */}
        <div className="relative z-10 flex flex-col items-center px-6 pt-10 text-center">
          <MonogramCrest
            title={eventTitle}
            accentColor={accent}
            textColor="#fff8eb"
          />
          <p
            className="mt-4 text-[10px] font-semibold uppercase tracking-[0.32em]"
            style={{ color: "#f3dfb9" }}
          >
            {eyebrowText}
          </p>
        </div>

        {/* Bottom Calligraphic Title + Frosted Recipient Plaque + CTA */}
        <div className="relative z-10 px-6 pb-12 pt-16 text-center sm:px-10">
          <h1
            className={cn(
              "drop-shadow-[0_4px_20px_rgba(0,0,0,0.65)]",
              preset === "editorial_noir"
                ? "font-display text-4xl font-semibold italic tracking-wide text-white sm:text-5xl"
                : "font-script text-5xl leading-tight text-[#fffaf0] sm:text-6xl"
            )}
          >
            {eventTitle}
          </h1>

          {asString(data.event_date_label) && (
            <p className="mt-2 font-display text-sm italic tracking-wider text-white/80">
              {asString(data.event_date_label)}
            </p>
          )}

          {/* Glassmorphic Guest Plaque */}
          <div
            className="mx-auto mt-6 max-w-xs rounded-2xl border px-5 py-4 backdrop-blur-md"
            style={{
              backgroundColor: "rgba(20, 16, 14, 0.52)",
              borderColor: `${accent}55`,
            }}
          >
            <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-white/70">
              {uiGreetingLabel}
            </p>
            <p className="mt-1.5 font-display text-xl font-semibold tracking-wide text-white">
              {guestName}
            </p>
            <p className="mt-1 text-[10px] text-white/55">
              {uiGreetingNote}
            </p>
          </div>

          <button
            type="button"
            onClick={handleOpenInvitation}
            className={cn(
              "mt-6 inline-flex items-center gap-2.5 px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] shadow-xl transition duration-300 hover:scale-[1.02] active:scale-[0.99]",
              ctaButtonShape,
              animationPreset !== "none" && "animate-pulse-gold"
            )}
            style={ctaButtonStyle}
          >
            <MailOpen className="h-4 w-4" />
            {uiOpenButtonLabel}
          </button>
        </div>
      </div>
    );
  }

  // =========================================================================
  // 2. UNLOCKED FULL CINEMATIC INVITATION EXPERIENCE
  // =========================================================================
  return (
    <div
      ref={containerRef}
      data-font-scale={fontScale}
      data-animation={animationPreset}
      className="yumna-template-root relative w-full overflow-hidden select-none"
      style={{ ...templateCssVars, backgroundColor: bgLight, color: textMain }}
    >
      {perSectionOverrideCss && <style>{perSectionOverrideCss}</style>}
      {safeCustomCss && <style>{safeCustomCss}</style>}
      {coverExiting && resolvedMotion.motionStyle !== "none" && (
        <div
          aria-hidden="true"
          className={cn(
            "pointer-events-none inset-0 z-50 overflow-hidden",
            mode === "studio" ? "absolute" : "fixed"
          )}
        >
          {resolvedMotion.coverTransition === "split_doors" ? (
            <>
              <div
                className="yumna-door-exit-left absolute inset-y-0 left-0 w-1/2 border-r"
                style={{
                  backgroundColor: stageDark,
                  borderColor: `${accent}80`,
                }}
              />
              <div
                className="yumna-door-exit-right absolute inset-y-0 right-0 w-1/2 border-l"
                style={{
                  backgroundColor: stageDark,
                  borderColor: `${accent}80`,
                }}
              />
            </>
          ) : (
            <div
              className={cn(
                "absolute inset-0",
                resolvedMotion.coverTransition === "curtain_up"
                  ? "yumna-cover-exit-curtain_up border-b-2"
                  : resolvedMotion.coverTransition === "zoom_out"
                    ? "yumna-cover-exit-zoom_out"
                    : "yumna-cover-exit-fade"
              )}
              style={{
                backgroundColor: stageDark,
                borderColor: accent,
              }}
            />
          )}
        </div>
      )}
      {/* Studio Mode Cover Gate Switcher Bar */}
      {mode === "studio" && (
        <div
          className="flex items-center justify-between px-4 py-2 text-[11px]"
          style={{ backgroundColor: stageDark, color: "#e7dfd3" }}
        >
          <span className="inline-flex items-center gap-1.5 opacity-85">
            <Sparkles className="h-3 w-3" style={{ color: accent }} />
            Preset:{" "}
            <strong className="font-semibold uppercase tracking-wider">
              {preset.replace("_", " ")}
            </strong>
          </span>
          <button
            type="button"
            onClick={() => setIsOpened(false)}
            className="rounded-full border border-white/20 bg-white/10 px-2.5 py-0.5 text-[10px] font-semibold text-white transition hover:bg-white/20"
          >
            Lihat Gerbang Sampul
          </button>
        </div>
      )}

      {/* Render All Ordered Visible Sections */}
      <div>
        {orderedVisibleSections.map((section) => {
          const resolvedBg = resolveSectionBackground(
            section,
            data,
            schema.categorySlug
          );
          const resolvedBgOpacity = resolvedBg.overlayOpacity / 100;
          const renderedSection = (() => {
            switch (section.componentKey) {
              // ---------------------------------------------------------------
              // COVER / CINEMATIC HERO INTRO (Unlocked Top Stage)
              // ---------------------------------------------------------------
              case "cover": {
                const salutation = asString(data.salutation_arabic);
                const dateNumeric = asString(data.event_date_numeric);
                const isArabicSalutation = /[\u0600-\u06FF]/.test(salutation);

                return (
                  <section
                    key={section.sectionKey}
                    id="sec-cover"
                    className="relative overflow-hidden"
                    style={{ backgroundColor: stageDark, color: "#faf6ef" }}
                  >
                    {/* Top Editorial Portrait with Seamless Bottom Gradient Melt */}
                    <div className="relative h-[430px] w-full overflow-hidden sm:h-[490px]">
                      {isValidMediaSource(heroPhoto) && (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={heroPhoto}
                          alt={eventTitle}
                          decoding="async"
                          fetchPriority="high"
                          className="animate-ken-burns h-full w-full object-cover object-top"
                        />
                      )}
                      <div
                        className="absolute inset-0"
                        style={{
                          background: `linear-gradient(180deg, rgba(12,10,9,0.28) 0%, rgba(12,10,9,0.12) 48%, ${stageDark} 100%)`,
                        }}
                      />
                      <AmbientDustOverlay color={accent} />

                      {/* Top subtle crest */}
                      <div className="absolute inset-x-0 top-5 flex justify-center">
                        <span
                          className="rounded-full border px-3.5 py-1 text-[9px] font-semibold uppercase tracking-[0.28em] backdrop-blur-sm"
                          style={{
                            borderColor: `${accent}55`,
                            backgroundColor: "rgba(15,12,10,0.38)",
                            color: "#f5e6c8",
                          }}
                        >
                          {eyebrowText}
                        </span>
                      </div>

                      {/* Overlapping Script Title at the bottom of the portrait */}
                      <div className="absolute inset-x-0 bottom-4 px-6 text-center">
                        <h2
                          className={cn(
                            "drop-shadow-[0_4px_16px_rgba(0,0,0,0.6)]",
                            preset === "editorial_noir"
                              ? "font-display text-4xl font-semibold italic tracking-wide text-white sm:text-5xl"
                              : "font-script text-5xl text-[#fffaf0] sm:text-6xl"
                          )}
                        >
                          {eventTitle}
                        </h2>
                      </div>
                    </div>

                    {/* Greeting, Intro Narrative & Architectural Date Lockup */}
                    <CinematicReveal className="relative z-10 px-7 pb-14 pt-3 text-center sm:px-10">
                      <LuxuryDivider color={accent} variant={ornamentVariant === "minimal" ? "minimal" : "floral"} />

                      {salutation && (
                        <p
                          className={cn(
                            "mt-4",
                            isArabicSalutation
                              ? "font-arabic text-2xl leading-loose text-[#f5e4c3]"
                              : "font-display text-lg italic tracking-wide text-[#f5e4c3]"
                          )}
                        >
                          {salutation}
                        </p>
                      )}

                      {asString(data.event_subtitle) && (
                        <p className="mx-auto mt-3 max-w-md text-xs leading-relaxed text-white/80 sm:text-[13px]">
                          {asString(data.event_subtitle)}
                        </p>
                      )}

                      {(dateNumeric || asString(data.event_date_label)) && (
                        <div className="mt-7 inline-block border-y py-3 px-6" style={{ borderColor: `${accent}45` }}>
                          <p
                            className="font-display text-2xl font-medium tracking-[0.22em] sm:text-3xl"
                            style={{ color: "#fff8eb" }}
                          >
                            {dateNumeric || asString(data.event_date_label)}
                          </p>
                        </div>
                      )}
                    </CinematicReveal>
                  </section>
                );
              }

              // ---------------------------------------------------------------
              // COUPLE PROFILE — Arched Portraits, Botanical/Royal Filigree
              // ---------------------------------------------------------------
              case "couple_profile": {
                const bridePhoto = asString(
                  data.bride_photo_url,
                  "/images/templates/wedding-royal-bride.jpg"
                );
                const groomPhoto = asString(
                  data.groom_photo_url,
                  "/images/templates/wedding-royal-groom.jpg"
                );
                const brideIg = asString(data.bride_instagram);
                const groomIg = asString(data.groom_instagram);

                return (
                  <section
                    key={section.sectionKey}
                    id="sec-profile"
                    className="relative overflow-hidden px-5 py-14 sm:px-8"
                    style={{ backgroundColor: bgLight }}
                  >
                    <SectionBackgroundLayer
                      imageUrl={resolvedBg.imageUrl}
                      tintColor={bgLight}
                      opacity={resolvedBgOpacity}
                    />
                    {!resolvedBg.imageUrl && (
                      <OrnamentalBackdropPattern color={primary} variant={patternVariant} />
                    )}

                    <CinematicReveal
                      className={cn(
                        "relative mx-auto max-w-lg border px-6 py-12 text-center shadow-[0_20px_60px_rgba(0,0,0,0.07)] sm:px-10",
                        archCardRadius
                      )}
                    >
                      <div
                        className={cn("absolute inset-0 -z-10", archCardRadius)}
                        style={{ backgroundColor: surface }}
                      />
                      <div
                        className={cn(
                          "pointer-events-none absolute inset-2.5 border",
                          archCardRadius
                        )}
                        style={{ borderColor: `${accent}38` }}
                      />

                      {/* Corner Flourishes */}
                      {ornamentVariant !== "minimal" && (
                        <>
                          <div className="absolute left-2 top-2">
                            <CornerFlourish color={accent} position="tl" variant={ornamentVariant} />
                          </div>
                          <div className="absolute right-2 top-2">
                            <CornerFlourish color={accent} position="tr" variant={ornamentVariant} />
                          </div>
                          <div className="absolute bottom-2 left-2">
                            <CornerFlourish color={accent} position="bl" variant={ornamentVariant} />
                          </div>
                          <div className="absolute bottom-2 right-2">
                            <CornerFlourish color={accent} position="br" variant={ornamentVariant} />
                          </div>
                        </>
                      )}

                      <p
                        className="text-[10px] font-semibold uppercase tracking-[0.28em]"
                        style={{ color: accent }}
                      >
                        Mempelai Berbahagia
                      </p>
                      <LuxuryDivider color={accent} variant={ornamentVariant === "minimal" ? "minimal" : "floral"} />

                      {/* Bride */}
                      <CinematicReveal
                        variant="slide-left"
                        delayMs={80}
                        className="mt-6 flex flex-col items-center"
                      >
                        {isValidMediaSource(bridePhoto) && (
                          <div className="relative p-1.5">
                            <div
                              className={cn(
                                "pointer-events-none absolute inset-0 border",
                                portraitFrameRadius
                              )}
                              style={{ borderColor: accent }}
                            />
                            <div
                              className={cn(
                                "h-56 w-44 overflow-hidden shadow-md sm:h-64 sm:w-48",
                                portraitFrameRadius
                              )}
                            >
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={bridePhoto}
                                alt={asString(data.bride_full_name)}
                                loading="lazy"
                                decoding="async"
                                className="h-full w-full object-cover object-top transition duration-700 hover:scale-105"
                              />
                            </div>
                          </div>
                        )}

                        <h3
                          className="mt-5 font-display text-2xl font-bold tracking-tight sm:text-3xl"
                          style={{ color: primary }}
                        >
                          {asString(data.bride_full_name, "Nama Mempelai Wanita")}
                        </h3>
                        {asString(data.bride_parents) && (
                          <p className="mt-2 max-w-xs text-xs leading-relaxed opacity-80">
                            {asString(data.bride_parents)}
                          </p>
                        )}
                        {brideIg && (
                          <span
                            className="mt-3.5 inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[11px] font-medium text-white shadow-sm"
                            style={{ backgroundColor: primary }}
                          >
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-3 w-3"><rect x="2" y="2" width="20" height="20" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" /></svg>
                            {brideIg}
                          </span>
                        )}
                      </CinematicReveal>

                      {/* Ampersand Crest */}
                      <CinematicReveal
                        variant="zoom-in"
                        delayMs={120}
                        className="my-8 flex items-center justify-center gap-4"
                      >
                        <span className="h-px w-12 opacity-30" style={{ backgroundColor: accent }} />
                        <span
                          className="font-script text-4xl"
                          style={{ color: accent }}
                        >
                          &amp;
                        </span>
                        <span className="h-px w-12 opacity-30" style={{ backgroundColor: accent }} />
                      </CinematicReveal>

                      {/* Groom */}
                      <CinematicReveal
                        variant="slide-right"
                        delayMs={160}
                        className="flex flex-col items-center"
                      >
                        {isValidMediaSource(groomPhoto) && (
                          <div className="relative p-1.5">
                            <div
                              className={cn(
                                "pointer-events-none absolute inset-0 border",
                                portraitFrameRadius
                              )}
                              style={{ borderColor: accent }}
                            />
                            <div
                              className={cn(
                                "h-56 w-44 overflow-hidden shadow-md sm:h-64 sm:w-48",
                                portraitFrameRadius
                              )}
                            >
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={groomPhoto}
                                alt={asString(data.groom_full_name)}
                                loading="lazy"
                                decoding="async"
                                className="h-full w-full object-cover object-top transition duration-700 hover:scale-105"
                              />
                            </div>
                          </div>
                        )}

                        <h3
                          className="mt-5 font-display text-2xl font-bold tracking-tight sm:text-3xl"
                          style={{ color: primary }}
                        >
                          {asString(data.groom_full_name, "Nama Mempelai Pria")}
                        </h3>
                        {asString(data.groom_parents) && (
                          <p className="mt-2 max-w-xs text-xs leading-relaxed opacity-80">
                            {asString(data.groom_parents)}
                          </p>
                        )}
                        {groomIg && (
                          <span
                            className="mt-3.5 inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[11px] font-medium text-white shadow-sm"
                            style={{ backgroundColor: primary }}
                          >
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-3 w-3"><rect x="2" y="2" width="20" height="20" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" /></svg>
                            {groomIg}
                          </span>
                        )}
                      </CinematicReveal>
                    </CinematicReveal>
                  </section>
                );
              }

              // ---------------------------------------------------------------
              // MULTI-CATEGORY PROFILES (Birthday, Pengajian, Aqiqah, Khitan, Wisuda)
              // ---------------------------------------------------------------
              case "birthday_profile":
              case "pengajian_info":
              case "aqiqah_profile":
              case "khitan_profile":
              case "graduation_profile": {
                const profilePhoto = asString(data.profile_photo_url, coverPhoto);

                return (
                  <section
                    key={section.sectionKey}
                    id="sec-profile"
                    className="relative overflow-hidden px-5 py-14 sm:px-8"
                    style={{ backgroundColor: bgLight }}
                  >
                    <SectionBackgroundLayer
                      imageUrl={resolvedBg.imageUrl}
                      tintColor={bgLight}
                      opacity={resolvedBgOpacity}
                    />
                    {!resolvedBg.imageUrl && (
                      <OrnamentalBackdropPattern color={primary} variant={patternVariant} />
                    )}
                    <CinematicReveal
                      className={cn(
                        "relative mx-auto max-w-lg border px-6 py-11 text-center shadow-[0_18px_50px_rgba(0,0,0,0.06)] sm:px-10",
                        archCardRadius
                      )}
                    >
                      <div
                        className={cn("absolute inset-0 -z-10", archCardRadius)}
                        style={{ backgroundColor: surface }}
                      />
                      <div
                        className={cn(
                          "pointer-events-none absolute inset-2.5 border",
                          archCardRadius
                        )}
                        style={{ borderColor: `${accent}38` }}
                      />

                      {section.componentKey === "birthday_profile" && (
                        <>
                          <PartyPopper className="mx-auto h-5 w-5" style={{ color: accent }} />
                          {isValidMediaSource(profilePhoto) && (
                            <div className="mx-auto mt-4 h-44 w-44 overflow-hidden rounded-full border-2 p-1" style={{ borderColor: accent }}>
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img src={profilePhoto} alt={asString(data.celebrant_name)} loading="lazy" decoding="async" className="h-full w-full rounded-full object-cover" />
                            </div>
                          )}
                          <h3 className="mt-5 font-display text-3xl font-bold" style={{ color: primary }}>
                            {asString(data.celebrant_name)}
                          </h3>
                          {data.celebrant_age !== undefined && data.celebrant_age !== "" && (
                            <p className="mt-1.5 font-display text-base italic font-semibold" style={{ color: accent }}>
                              Merayakan Usia ke-{String(data.celebrant_age)} Tahun
                            </p>
                          )}
                          <LuxuryDivider color={accent} />
                          <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
                            <div className="rounded-2xl border p-3.5" style={{ backgroundColor: bgLight, borderColor: `${accent}30` }}>
                              <p className="text-[10px] uppercase tracking-widest opacity-60">Tema Soirée</p>
                              <p className="mt-1 font-semibold">{asString(data.party_theme, "-")}</p>
                            </div>
                            <div className="rounded-2xl border p-3.5" style={{ backgroundColor: bgLight, borderColor: `${accent}30` }}>
                              <p className="text-[10px] uppercase tracking-widest opacity-60">Dress Code</p>
                              <p className="mt-1 font-semibold">{asString(data.dress_code, "-")}</p>
                            </div>
                          </div>
                        </>
                      )}

                      {section.componentKey === "pengajian_info" && (
                        <>
                          <BookOpen className="mx-auto h-5 w-5" style={{ color: accent }} />
                          <p className="mt-2 text-[10px] font-semibold uppercase tracking-[0.26em]" style={{ color: accent }}>
                            Tausiyah &amp; Majelis Ilmu
                          </p>
                          {isValidMediaSource(profilePhoto) && (
                            <div className="mx-auto mt-4 h-36 w-36 overflow-hidden rounded-t-full rounded-b-2xl border p-1" style={{ borderColor: accent }}>
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img src={profilePhoto} alt={asString(data.speaker_name)} loading="lazy" decoding="async" className="h-full w-full rounded-t-full rounded-b-xl object-cover" />
                            </div>
                          )}
                          <h3 className="mt-3 font-display text-2xl font-bold sm:text-3xl" style={{ color: primary }}>
                            {asString(data.speaker_name)}
                          </h3>
                          <LuxuryDivider color={accent} />
                          <p className="mt-2 font-display text-lg italic leading-relaxed" style={{ color: primary }}>
                            &ldquo;{asString(data.kajian_topic)}&rdquo;
                          </p>
                          {asString(data.organizer_name) && (
                            <p className="mt-4 text-xs opacity-80">
                              Shahibul Hajat: <strong>{asString(data.organizer_name)}</strong>
                            </p>
                          )}
                          {asString(data.contact_phone) && (
                            <p className="mt-1 text-xs opacity-70">
                              Narahubung: {asString(data.contact_phone)}
                            </p>
                          )}
                        </>
                      )}

                      {section.componentKey === "aqiqah_profile" && (
                        <>
                          <p className="text-[10px] font-semibold uppercase tracking-[0.28em]" style={{ color: accent }}>
                            Alhamdulillah Telah Lahir
                          </p>
                          {isValidMediaSource(profilePhoto) && (
                            <div className="mx-auto mt-4 h-40 w-40 overflow-hidden rounded-full border p-1" style={{ borderColor: accent }}>
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img src={profilePhoto} alt={asString(data.baby_name)} loading="lazy" decoding="async" className="h-full w-full rounded-full object-cover" />
                            </div>
                          )}
                          <h3 className="mt-4 font-display text-3xl font-bold" style={{ color: primary }}>
                            {asString(data.baby_name)}
                          </h3>
                          {asString(data.baby_birth_date) && (
                            <p className="mt-1.5 text-xs font-medium opacity-75">
                              {asString(data.baby_birth_date)}
                            </p>
                          )}
                          <LuxuryDivider color={accent} />
                          <p className="mx-auto mt-2 max-w-sm text-xs italic leading-relaxed opacity-85">
                            &ldquo;{asString(data.baby_name_meaning)}&rdquo;
                          </p>
                          {(asString(data.parents_names) || asString(data.baby_parents)) && (
                            <p className="mt-4 text-xs font-semibold" style={{ color: primary }}>
                              Buah Hati dari {asString(data.parents_names) || asString(data.baby_parents)}
                            </p>
                          )}
                        </>
                      )}

                      {section.componentKey === "khitan_profile" && (
                        <>
                          <p className="text-[10px] font-semibold uppercase tracking-[0.28em]" style={{ color: accent }}>
                            Putra Kebanggaan Kami
                          </p>
                          {isValidMediaSource(profilePhoto) && (
                            <div className="mx-auto mt-4 h-44 w-36 overflow-hidden rounded-t-full rounded-b-2xl border p-1" style={{ borderColor: accent }}>
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img src={profilePhoto} alt={asString(data.child_name)} loading="lazy" decoding="async" className="h-full w-full rounded-t-full rounded-b-xl object-cover object-top" />
                            </div>
                          )}
                          <h3 className="mt-4 font-display text-3xl font-bold" style={{ color: primary }}>
                            {asString(data.child_name)}
                          </h3>
                          {asString(data.child_parents) && (
                            <p className="mt-1.5 text-xs font-medium opacity-80">
                              Putra dari {asString(data.child_parents)}
                            </p>
                          )}
                          <LuxuryDivider color={accent} />
                          {asString(data.child_prayer) && (
                            <p className="mx-auto mt-2 max-w-sm text-xs leading-relaxed opacity-85">
                              {asString(data.child_prayer)}
                            </p>
                          )}
                        </>
                      )}

                      {section.componentKey === "graduation_profile" && (
                        <>
                          <GraduationCap className="mx-auto h-6 w-6" style={{ color: accent }} />
                          <p className="mt-2 text-[10px] font-semibold uppercase tracking-[0.26em]" style={{ color: accent }}>
                            Syukuran Kelulusan
                          </p>
                          {isValidMediaSource(profilePhoto) && (
                            <div className="mx-auto mt-4 h-44 w-36 overflow-hidden rounded-t-full rounded-b-2xl border p-1" style={{ borderColor: accent }}>
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img src={profilePhoto} alt={asString(data.graduate_name)} loading="lazy" decoding="async" className="h-full w-full rounded-t-full rounded-b-xl object-cover object-top" />
                            </div>
                          )}
                          <h3 className="mt-4 font-display text-3xl font-bold" style={{ color: primary }}>
                            {asString(data.graduate_name)}
                          </h3>
                          <p className="mt-1.5 font-display text-base italic font-semibold" style={{ color: accent }}>
                            {asString(data.study_program)}
                          </p>
                          <LuxuryDivider color={accent} />
                          <p className="mx-auto mt-2 max-w-sm text-xs leading-relaxed opacity-85">
                            {asString(data.graduation_note)}
                          </p>
                        </>
                      )}
                    </CinematicReveal>
                  </section>
                );
              }

              // ---------------------------------------------------------------
              // COUNTDOWN — Sculpted Velvet/Gold Medallions & Save to Calendar
              // ---------------------------------------------------------------
              case "countdown": {
                const calendarUrl = buildGoogleCalendarUrl(
                  eventTitle,
                  eventDatetimeIso,
                  asString(data.event_subtitle, `Undangan ${eventTitle}`),
                  asString(data.venue_name, "Lokasi Acara")
                );

                return (
                  <section
                    key={section.sectionKey}
                    className="relative overflow-hidden px-5 py-12 text-center"
                    style={{ backgroundColor: surface }}
                  >
                    <SectionBackgroundLayer
                      imageUrl={resolvedBg.imageUrl}
                      tintColor={surface}
                      opacity={resolvedBgOpacity}
                    />
                    <CinematicReveal className="relative z-10 mx-auto max-w-md">
                      <h3
                        className={cn(
                          preset === "editorial_noir"
                            ? "font-display text-3xl font-semibold italic"
                            : "font-script text-4xl sm:text-5xl"
                        )}
                        style={{ color: primary }}
                      >
                        {asString(data.countdown_heading, "Simpan Tanggalnya")}
                      </h3>

                      <CountdownClock
                        targetIso={eventDatetimeIso}
                        stageDark={stageDark}
                        accent={accent}
                        labels={{
                          days: uiCdDaysLabel,
                          hours: uiCdHoursLabel,
                          minutes: uiCdMinutesLabel,
                          seconds: uiCdSecondsLabel,
                        }}
                      />

                      <div className="mt-6">
                        <a
                          href={calendarUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-2 rounded-full border px-5 py-2 text-[11px] font-semibold uppercase tracking-wider transition hover:opacity-85"
                          style={{
                            borderColor: `${primary}35`,
                            color: primary,
                          }}
                        >
                          <CalendarPlus className="h-3.5 w-3.5" style={{ color: accent }} />
                          {uiCalendarButtonLabel}
                        </a>
                      </div>
                    </CinematicReveal>
                  </section>
                );
              }

              // ---------------------------------------------------------------
              // EVENT DETAILS — Architectural Date Spine & Per-Session Maps
              // ---------------------------------------------------------------
              case "event_details": {
                const sessions = asRepeater(data.event_sessions);
                return (
                  <section
                    key={section.sectionKey}
                    id="sec-events"
                    className="relative overflow-hidden px-5 py-14 sm:px-8"
                    style={{ backgroundColor: bgLight }}
                  >
                    <SectionBackgroundLayer
                      imageUrl={resolvedBg.imageUrl}
                      tintColor={bgLight}
                      opacity={resolvedBgOpacity}
                    />
                    {!resolvedBg.imageUrl && (
                      <OrnamentalBackdropPattern color={primary} variant={patternVariant} />
                    )}

                    <CinematicReveal
                      className={cn(
                        "relative mx-auto max-w-lg border px-6 py-12 shadow-[0_20px_60px_rgba(0,0,0,0.07)] sm:px-9",
                        archCardRadius
                      )}
                    >
                      <div
                        className={cn("absolute inset-0 -z-10", archCardRadius)}
                        style={{ backgroundColor: surface }}
                      />
                      <div
                        className={cn(
                          "pointer-events-none absolute inset-2.5 border",
                          archCardRadius
                        )}
                        style={{ borderColor: `${accent}40` }}
                      />

                      {ornamentVariant !== "minimal" && (
                        <>
                          <div className="absolute left-2 top-2">
                            <CornerFlourish color={accent} position="tl" variant={ornamentVariant} />
                          </div>
                          <div className="absolute right-2 top-2">
                            <CornerFlourish color={accent} position="tr" variant={ornamentVariant} />
                          </div>
                        </>
                      )}

                      <div className="space-y-8">
                        {sessions.map((item, idx) => {
                          const dayNum =
                            item.dayNumber ||
                            asString(data.event_date_numeric).split(/[|·/]/)[0]?.trim() ||
                            String(idx + 1).padStart(2, "0");

                          return (
                            <div key={idx}>
                              {idx > 0 && (
                                <div className="mb-8 flex items-center justify-center gap-3">
                                  <span
                                    className="h-px flex-1 opacity-25"
                                    style={{ backgroundColor: primary }}
                                  />
                                  <Heart
                                    className="h-3.5 w-3.5 fill-current"
                                    style={{ color: accent }}
                                  />
                                  <span
                                    className="h-px flex-1 opacity-25"
                                    style={{ backgroundColor: primary }}
                                  />
                                </div>
                              )}

                              <h3
                                className={cn(
                                  "text-center",
                                  preset === "editorial_noir"
                                    ? "font-display text-3xl font-semibold italic"
                                    : "font-script text-4xl sm:text-5xl"
                                )}
                                style={{ color: primary }}
                              >
                                {item.label || `Sesi Acara ${idx + 1}`}
                              </h3>

                              <div className="mt-5 flex items-stretch gap-4 sm:gap-5">
                                {/* Left Architectural Date Numeral Column */}
                                <div
                                  className="flex w-16 shrink-0 flex-col items-center justify-center border-r pr-4"
                                  style={{ borderColor: `${accent}55` }}
                                >
                                  <span
                                    className="font-display text-4xl font-bold leading-none"
                                    style={{ color: primary }}
                                  >
                                    {dayNum}
                                  </span>
                                </div>

                                {/* Right Details */}
                                <div className="flex-1 space-y-2 text-left text-xs">
                                  <div className="flex items-start gap-2">
                                    <Calendar
                                      className="mt-0.5 h-3.5 w-3.5 shrink-0"
                                      style={{ color: accent }}
                                    />
                                    <span className="font-medium">
                                      {item.dateText || asString(data.event_date_label)}
                                    </span>
                                  </div>
                                  {item.time && (
                                    <div className="flex items-start gap-2">
                                      <Clock
                                        className="mt-0.5 h-3.5 w-3.5 shrink-0"
                                        style={{ color: accent }}
                                      />
                                      <span>{item.time}</span>
                                    </div>
                                  )}
                                  {(item.venue || item.detail) && (
                                    <div className="flex items-start gap-2">
                                      <MapPin
                                        className="mt-0.5 h-3.5 w-3.5 shrink-0"
                                        style={{ color: accent }}
                                      />
                                      <div>
                                        <p className="font-semibold" style={{ color: primary }}>
                                          {item.venue || item.detail}
                                        </p>
                                        {item.address && (
                                          <p className="mt-0.5 leading-relaxed opacity-75">
                                            {item.address}
                                          </p>
                                        )}
                                      </div>
                                    </div>
                                  )}

                                  <div className="pt-2">
                                    <a
                                      href={
                                        item.mapsUrl && /^https?:\/\/.+/.test(item.mapsUrl)
                                          ? item.mapsUrl
                                          : asString(data.maps_url, "https://maps.google.com")
                                      }
                                      target="_blank"
                                      rel="noreferrer"
                                      className="inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-[11px] font-semibold text-white shadow-sm transition hover:opacity-90"
                                      style={{ backgroundColor: stageDark }}
                                    >
                                      <MapPin className="h-3 w-3" style={{ color: accent }} />
                                      {uiMapsButtonLabel}
                                    </a>
                                  </div>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </CinematicReveal>
                  </section>
                );
              }

              // ---------------------------------------------------------------
              // STANDALONE LOCATION (When toggled visible by user)
              // ---------------------------------------------------------------
              case "location": {
                const mapsUrl = asString(data.maps_url);
                return (
                  <section
                    key={section.sectionKey}
                    className="relative overflow-hidden px-5 py-10 text-center"
                    style={{ backgroundColor: surface }}
                  >
                    <SectionBackgroundLayer
                      imageUrl={resolvedBg.imageUrl}
                      tintColor={surface}
                      opacity={resolvedBgOpacity}
                    />
                    <CinematicReveal className="relative z-10 mx-auto max-w-md rounded-3xl border p-6" >
                      <MapPin className="mx-auto h-5 w-5" style={{ color: accent }} />
                      <h3 className="mt-2 font-display text-2xl font-bold" style={{ color: primary }}>
                        {asString(data.venue_name, "Lokasi Acara")}
                      </h3>
                      <p className="mt-2 text-xs leading-relaxed opacity-80">
                        {asString(data.venue_address)}
                      </p>
                      {mapsUrl && /^https?:\/\/.+/.test(mapsUrl) && (
                        <a
                          href={mapsUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-4 inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-xs font-semibold text-white"
                          style={{ backgroundColor: stageDark }}
                        >
                          Buka Google Maps
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      )}
                    </CinematicReveal>
                  </section>
                );
              }

              // ---------------------------------------------------------------
              // GALLERY — Dark Theater Editorial Grid + Fullscreen Lightbox
              // ---------------------------------------------------------------
              case "gallery": {
                const allRawItems = asRepeater(data.gallery_items);
                const rawItems = maxGalleryPhotos
                  ? allRawItems.slice(0, maxGalleryPhotos)
                  : allRawItems;
                if (rawItems.length === 0) return null;

                return (
                  <section
                    key={section.sectionKey}
                    id="sec-gallery"
                    className="relative overflow-hidden px-4 py-14 sm:px-7"
                    style={{ backgroundColor: stageDark, color: "#faf6ef" }}
                  >
                    <SectionBackgroundLayer
                      imageUrl={resolvedBg.imageUrl}
                      tintColor={stageDark}
                      opacity={resolvedBgOpacity}
                    />
                    <CinematicReveal variant="blur-in" className="relative z-10 text-center">
                      <h3 className="font-display text-2xl font-semibold tracking-wide text-white sm:text-3xl">
                        {asString(data.gallery_heading, "Momen-momen")}
                      </h3>
                      <p
                        className="mt-1 font-script text-3xl sm:text-4xl"
                        style={{ color: "#f3dfb9" }}
                      >
                        {asString(data.gallery_subtitle, eventTitle)}
                      </p>
                    </CinematicReveal>

                    <div className="mt-8 grid grid-cols-2 gap-2.5 sm:gap-3.5">
                      {rawItems.map((item, idx) => {
                        const hasImg =
                          item.imageUrl && isValidMediaSource(item.imageUrl);
                        const validIndex = hasImg
                          ? galleryItems.findIndex(
                            (g) =>
                              g.imageUrl === item.imageUrl &&
                              g.caption === item.caption
                          )
                          : -1;

                        return (
                          <CinematicReveal
                            key={idx}
                            delayMs={(idx % 4) * 110}
                            variant="zoom-in"
                          >
                            <button
                              type="button"
                              onClick={() => {
                                if (validIndex >= 0) setLightboxIndex(validIndex);
                              }}
                              className="group relative block aspect-[3/4] w-full overflow-hidden rounded-xl border text-left focus:outline-none"
                              style={{
                                borderColor: `${accent}35`,
                                backgroundColor: "rgba(255,255,255,0.05)",
                              }}
                            >
                              {hasImg ? (
                                /* eslint-disable-next-line @next/next/no-img-element */
                                <img
                                  src={item.imageUrl}
                                  alt={item.caption || `Momen ${idx + 1}`}
                                  loading="lazy"
                                  decoding="async"
                                  className="h-full w-full object-cover object-top transition duration-700 group-hover:scale-105"
                                />
                              ) : (
                                <div className="flex h-full items-center justify-center p-4 text-center text-xs text-white/50">
                                  {item.caption || `Foto ${idx + 1}`}
                                </div>
                              )}
                              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent p-3 opacity-90 transition group-hover:opacity-100">
                                <p className="font-display text-xs italic tracking-wide text-white/95">
                                  {item.caption || `Momen ${idx + 1}`}
                                </p>
                              </div>
                            </button>
                          </CinematicReveal>
                        );
                      })}
                    </div>
                  </section>
                );
              }

              // ---------------------------------------------------------------
              // LOVE STORY / JOURNEY TIMELINE
              // ---------------------------------------------------------------
              case "love_story": {
                const rawChapters = asRepeater(data.story_chapters);
                const chapters =
                  rawChapters.length > 0 ? rawChapters : asRepeater(data.love_stories);
                if (chapters.length === 0) return null;

                return (
                  <section
                    key={section.sectionKey}
                    className="relative overflow-hidden px-5 py-14 sm:px-8"
                    style={{ backgroundColor: bgLight }}
                  >
                    <SectionBackgroundLayer
                      imageUrl={resolvedBg.imageUrl}
                      tintColor={bgLight}
                      opacity={resolvedBgOpacity}
                    />
                    {!resolvedBg.imageUrl && (
                      <OrnamentalBackdropPattern color={primary} variant={patternVariant} />
                    )}

                    <CinematicReveal variant="blur-in" className="relative text-center">
                      <h3
                        className="font-display text-3xl font-bold tracking-tight"
                        style={{ color: primary }}
                      >
                        {asString(data.story_heading, "Kisah Cinta")}
                      </h3>
                      <LuxuryDivider color={accent} />
                    </CinematicReveal>

                    <CinematicReveal
                      variant="zoom-in"
                      className="relative mx-auto mt-6 max-w-lg rounded-3xl border px-6 py-10 text-center shadow-[0_18px_50px_rgba(0,0,0,0.06)] sm:px-9"
                    >
                      <div
                        className="absolute inset-0 -z-10 rounded-3xl"
                        style={{ backgroundColor: surface }}
                      />
                      <div
                        className="pointer-events-none absolute inset-2.5 rounded-2xl border"
                        style={{ borderColor: `${accent}35` }}
                      />

                      <div className="space-y-8">
                        {chapters.map((chapter, idx) => (
                          <CinematicReveal
                            key={idx}
                            variant={idx % 2 === 0 ? "slide-left" : "slide-right"}
                            delayMs={idx * 100}
                            className="relative"
                          >
                            {idx > 0 && (
                              <div
                                className="mx-auto mb-6 h-7 w-px opacity-40"
                                style={{ backgroundColor: accent }}
                              />
                            )}
                            {chapter.period && (
                              <span
                                className="inline-block rounded-full px-3 py-0.5 text-[10px] font-semibold uppercase tracking-[0.2em]"
                                style={{
                                  backgroundColor: bgLight,
                                  color: accent,
                                }}
                              >
                                {chapter.period}
                              </span>
                            )}
                            <h4
                              className="mt-2 font-display text-2xl font-semibold italic"
                              style={{ color: primary }}
                            >
                              {chapter.title || `Babak ${idx + 1}`}
                            </h4>
                            <p className="mt-2.5 text-xs leading-relaxed opacity-85 sm:text-[13px]">
                              {chapter.story}
                            </p>
                          </CinematicReveal>
                        ))}
                      </div>
                    </CinematicReveal>
                  </section>
                );
              }

              // ---------------------------------------------------------------
              // UNIFIED RSVP & LIVE WISHES SUITE
              // ---------------------------------------------------------------
              case "rsvp": {
                const allowMaybe = asBoolean(data.rsvp_allow_maybe, true);
                const maxGuests = Number(data.rsvp_max_guests ?? 4) || 4;

                return (
                  <section
                    key={section.sectionKey}
                    id="sec-rsvp"
                    className="relative overflow-hidden px-4 py-14 sm:px-7"
                    style={{ backgroundColor: bgLight }}
                  >
                    <SectionBackgroundLayer
                      imageUrl={resolvedBg.imageUrl}
                      tintColor={bgLight}
                      opacity={resolvedBgOpacity}
                    />
                    <CinematicReveal
                      className="relative z-10 mx-auto max-w-lg overflow-hidden rounded-3xl border px-5 py-10 shadow-2xl sm:px-8"
                    >
                      <div
                        className="-mx-5 -my-10 px-5 py-10 sm:-mx-8 sm:px-8"
                        style={{ backgroundColor: stageDark, color: "#faf6ef" }}
                      >
                        <div className="text-center">
                          <h3 className="font-display text-3xl font-bold text-white">
                            {asString(data.rsvp_heading, "Ucapan & RSVP")}
                          </h3>
                          <p className="mx-auto mt-2 max-w-sm text-xs leading-relaxed text-white/75">
                            {asString(
                              data.rsvp_subheading,
                              "Sampaikan doa tulus serta konfirmasi kehadiran Anda untuk hari bahagia kami."
                            )}
                          </p>
                          <p
                            className="mt-4 text-[11px] font-semibold uppercase tracking-[0.2em]"
                            style={{ color: accent }}
                          >
                            {wishes.length} Ucapan Terverifikasi
                          </p>
                        </div>

                        {/* Sculpted Attendance Scoreboard */}
                        <div
                          className={cn(
                            "mt-5 grid gap-2.5",
                            allowMaybe ? "grid-cols-3" : "grid-cols-2"
                          )}
                        >
                          <div className="rounded-2xl border border-emerald-400/30 bg-emerald-500/15 px-3 py-3 text-center backdrop-blur-sm">
                            <p className="font-display text-2xl font-bold text-emerald-300">
                              {hadirCount}
                            </p>
                            <p className="mt-0.5 text-[11px] font-medium text-emerald-100/90">
                              Hadir
                            </p>
                          </div>
                          <div className="rounded-2xl border border-rose-400/30 bg-rose-500/15 px-3 py-3 text-center backdrop-blur-sm">
                            <p className="font-display text-2xl font-bold text-rose-300">
                              {tidakHadirCount}
                            </p>
                            <p className="mt-0.5 text-[11px] font-medium text-rose-100/90">
                              Berhalangan
                            </p>
                          </div>
                          {allowMaybe && (
                            <div className="rounded-2xl border border-amber-300/30 bg-amber-500/15 px-3 py-3 text-center backdrop-blur-sm">
                              <p className="font-display text-2xl font-bold text-amber-200">
                                {raguCount}
                              </p>
                              <p className="mt-0.5 text-[11px] font-medium text-amber-100/90">
                                Masih Ragu
                              </p>
                            </div>
                          )}
                        </div>

                        {/* Interactive Form */}
                        <form onSubmit={handleRsvpSubmit} className="mt-6 space-y-3">
                          <input
                            type="text"
                            required
                            value={rsvpName}
                            onChange={(e) => setRsvpName(e.target.value)}
                            placeholder="Nama Lengkap Anda"
                            className="w-full rounded-xl border border-white/15 bg-white/95 px-3.5 py-2.5 text-xs font-medium text-stone-900 placeholder:text-stone-400 focus:outline-none"
                          />
                          <textarea
                            rows={3}
                            value={rsvpMessage}
                            onChange={(e) => setRsvpMessage(e.target.value)}
                            placeholder="Tuliskan ucapan & doa restu..."
                            className="w-full rounded-xl border border-white/15 bg-white/95 px-3.5 py-2.5 text-xs text-stone-900 placeholder:text-stone-400 focus:outline-none"
                          />
                          <div className="grid grid-cols-2 gap-2.5">
                            <select
                              value={rsvpAttendance}
                              onChange={(e) =>
                                setRsvpAttendance(
                                  e.target.value as
                                  | "HADIR"
                                  | "TIDAK_HADIR"
                                  | "MASIH_RAGU"
                                )
                              }
                              className="w-full rounded-xl border border-white/15 bg-white/95 px-3 py-2.5 text-xs font-medium text-stone-900 focus:outline-none"
                            >
                              <option value="HADIR">InsyaAllah Hadir</option>
                              <option value="TIDAK_HADIR">Maaf Berhalangan</option>
                              {allowMaybe && (
                                <option value="MASIH_RAGU">Masih Ragu</option>
                              )}
                            </select>

                            <select
                              value={rsvpGuests}
                              disabled={rsvpAttendance !== "HADIR"}
                              onChange={(e) => setRsvpGuests(Number(e.target.value))}
                              className="w-full rounded-xl border border-white/15 bg-white/95 px-3 py-2.5 text-xs font-medium text-stone-900 disabled:opacity-50 focus:outline-none"
                            >
                              {Array.from({ length: maxGuests }).map((_, idx) => (
                                <option key={idx + 1} value={idx + 1}>
                                  {idx + 1} Orang
                                </option>
                              ))}
                            </select>
                          </div>

                          <button
                            type="submit"
                            disabled={rsvpSubmitting}
                            className="inline-flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-xs font-bold uppercase tracking-wider shadow-lg transition hover:opacity-95 disabled:opacity-60"
                            style={{
                              background: `linear-gradient(135deg, ${accent} 0%, #e5c687 50%, ${accent} 100%)`,
                              color: "#1a120b",
                            }}
                          >
                            <Send className="h-3.5 w-3.5" />
                            {rsvpSubmitting ? "Mengirim..." : uiRsvpSubmitLabel}
                          </button>
                        </form>

                        {rsvpError && (
                          <p className="mt-3 rounded-xl border border-rose-400/30 bg-rose-500/15 px-3 py-2 text-center text-xs text-rose-200">
                            {rsvpError}
                          </p>
                        )}

                        {rsvpSubmittedNotice && (
                          <p className="mt-3 rounded-xl border border-emerald-400/30 bg-emerald-500/15 px-3 py-2 text-center text-xs text-emerald-200">
                            Terima kasih! Konfirmasi dan doa Anda telah tercatat.
                          </p>
                        )}

                        {/* Verified Guest Wishes Feed */}
                        {hasGuestbookVisible && (
                          <div className="luxury-scrollbar mt-7 max-h-72 space-y-3 overflow-y-auto border-t border-white/10 pt-5 pr-1">
                            {wishes.map((w) => (
                              <div
                                key={w.id}
                                className="rounded-2xl border border-white/10 bg-white/[0.06] p-3.5"
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-white">
                                    {w.name}
                                    <BadgeCheck className="h-3.5 w-3.5 text-emerald-400" />
                                  </span>
                                  <span
                                    className={cn(
                                      "rounded-full px-2 py-0.5 text-[10px] font-semibold",
                                      w.attendance === "HADIR"
                                        ? "bg-emerald-500/20 text-emerald-200"
                                        : w.attendance === "TIDAK_HADIR"
                                          ? "bg-rose-500/20 text-rose-200"
                                          : "bg-amber-500/20 text-amber-200"
                                    )}
                                  >
                                    {w.attendance === "HADIR"
                                      ? "Hadir"
                                      : w.attendance === "TIDAK_HADIR"
                                        ? "Berhalangan"
                                        : "Masih Ragu"}
                                  </span>
                                </div>
                                <p className="mt-1.5 text-xs leading-relaxed text-white/85">
                                  {w.message}
                                </p>
                                <p className="mt-2 text-[10px] text-white/45">
                                  {w.timeLabel}
                                </p>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </CinematicReveal>
                  </section>
                );
              }

              // Guestbook is integrated seamlessly inside RSVP suite when RSVP is visible;
              // render standalone only if RSVP was hidden by the user!
              case "guestbook": {
                const rsvpAlsoVisible = orderedVisibleSections.some(
                  (s) => s.componentKey === "rsvp"
                );
                if (rsvpAlsoVisible) return null;

                return (
                  <section
                    key={section.sectionKey}
                    className="px-5 py-10"
                    style={{ backgroundColor: surface }}
                  >
                    <div className="mx-auto max-w-md space-y-3">
                      <h3
                        className="text-center font-display text-2xl font-bold"
                        style={{ color: primary }}
                      >
                        {asString(data.guestbook_heading, "Doa & Restu Sahabat")}
                      </h3>
                      {wishes.map((w) => (
                        <div
                          key={w.id}
                          className="rounded-2xl border p-4 text-xs"
                          style={{ backgroundColor: bgLight, borderColor: `${accent}30` }}
                        >
                          <p className="font-semibold">{w.name}</p>
                          <p className="mt-1 opacity-80">{w.message}</p>
                        </div>
                      ))}
                    </div>
                  </section>
                );
              }

              // ---------------------------------------------------------------
              // OPENING QUOTE / SACRED VERSE MEDALLION
              // ---------------------------------------------------------------
              case "opening_quote": {
                const arabic = asString(data.quote_arabic);
                const quote = asString(data.opening_quote) || asString(data.quote_text);
                const source = asString(data.quote_source);

                return (
                  <section
                    key={section.sectionKey}
                    className="relative overflow-hidden px-6 py-16 text-center sm:px-10"
                    style={{ backgroundColor: stageDark, color: "#f6efe4" }}
                  >
                    <SectionBackgroundLayer
                      imageUrl={resolvedBg.imageUrl}
                      tintColor={stageDark}
                      opacity={resolvedBgOpacity}
                    />
                    <AmbientDustOverlay color={accent} effect={ambientEffect} />
                    <CinematicReveal variant="blur-in" className="relative z-10 mx-auto max-w-md">
                      <LuxuryDivider color={accent} />

                      {arabic && (
                        <p
                          dir="rtl"
                          className="mt-5 font-arabic text-2xl leading-[2.1] text-[#f5e3bf] sm:text-[26px]"
                        >
                          {arabic}
                        </p>
                      )}

                      {quote && (
                        <p className="mt-5 font-display text-base italic leading-relaxed text-white/85 sm:text-lg">
                          &ldquo;{quote}&rdquo;
                        </p>
                      )}

                      {source && (
                        <p
                          className="mt-5 font-script text-2xl sm:text-3xl"
                          style={{ color: "#f3dfb9" }}
                        >
                          - {source} -
                        </p>
                      )}
                    </CinematicReveal>
                  </section>
                );
              }

              // ---------------------------------------------------------------
              // DIGITAL GIFT — Interactive Drawer & Embossed Gold ATM Cards
              // ---------------------------------------------------------------
              case "digital_gift": {
                if (!allowDigitalGift || !asBoolean(data.enable_digital_gift, true)) {
                  return null;
                }
                const bank1 = asString(data.gift_bank_name, "BCA");
                const num1 = asString(data.gift_account_number);
                const holder = asString(data.gift_account_holder, eventTitle);
                const bank2 = asString(data.gift_secondary_bank);
                const num2 = asString(data.gift_secondary_number);

                const accounts = [
                  ...(num1 ? [{ key: "acc-1", bank: bank1, number: num1, holder }] : []),
                  ...(bank2 && num2
                    ? [{ key: "acc-2", bank: bank2, number: num2, holder }]
                    : []),
                ];

                return (
                  <section
                    key={section.sectionKey}
                    className="relative overflow-hidden px-5 py-14 sm:px-8"
                    style={{ backgroundColor: surface }}
                  >
                    <SectionBackgroundLayer
                      imageUrl={resolvedBg.imageUrl}
                      tintColor={surface}
                      opacity={resolvedBgOpacity}
                    />
                    <CinematicReveal
                      variant="zoom-in"
                      className="relative z-10 mx-auto max-w-lg rounded-3xl border px-6 py-10 text-center shadow-xl sm:px-9"
                    >
                      <div
                        className="-mx-6 -my-10 rounded-3xl px-6 py-10 sm:-mx-9 sm:px-9"
                        style={{ backgroundColor: stageDark, color: "#faf6ef" }}
                      >
                        <h3 className="font-display text-3xl font-bold text-white">
                          Amplop Digital
                        </h3>
                        <p className="mx-auto mt-3 max-w-sm text-xs leading-relaxed text-white/80">
                          {asString(
                            data.gift_intro,
                            "Tanpa mengurangi rasa hormat, bagi Bapak/Ibu/Saudara/i yang ingin memberikan tanda kasih dapat melalui rekening berikut:"
                          )}
                        </p>

                        <button
                          type="button"
                          onClick={() => setEnvelopeOpen((prev) => !prev)}
                          className="mt-6 inline-flex items-center gap-2 rounded-full bg-white px-6 py-2.5 text-xs font-bold text-stone-900 shadow-md transition hover:bg-stone-100"
                        >
                          <Gift className="h-3.5 w-3.5" style={{ color: primary }} />
                          {envelopeOpen ? "Tutup Amplop Digital" : "Klik di sini"}
                        </button>

                        {envelopeOpen && accounts.length > 0 && (
                          <div className="mt-7 space-y-4 text-left">
                            {accounts.map((acc) => (
                              <div
                                key={acc.key}
                                className="relative overflow-hidden rounded-2xl border p-5 shadow-lg"
                                style={{
                                  borderColor: `${accent}60`,
                                  background:
                                    "linear-gradient(135deg, rgba(255,255,255,0.12) 0%, rgba(255,255,255,0.03) 100%)",
                                }}
                              >
                                <div className="flex items-center justify-between">
                                  {/* Metallic Chip SVG */}
                                  <span
                                    className="inline-block h-7 w-9 rounded-md border"
                                    style={{
                                      borderColor: `${accent}80`,
                                      background: `linear-gradient(135deg, #e8cfa0 0%, ${accent} 100%)`,
                                    }}
                                  />
                                  <span
                                    className="font-display text-lg font-bold tracking-wider"
                                    style={{ color: "#f5e3bf" }}
                                  >
                                    {acc.bank}
                                  </span>
                                </div>

                                <p className="mt-5 font-mono text-lg font-bold tracking-[0.16em] text-white">
                                  {acc.number}
                                </p>
                                <div className="mt-3 flex items-center justify-between gap-2">
                                  <div>
                                    <p className="text-[9px] uppercase tracking-widest text-white/50">
                                      Atas Nama
                                    </p>
                                    <p className="text-xs font-semibold text-white/90">
                                      {acc.holder}
                                    </p>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleCopyAccount(acc.key, acc.number)
                                    }
                                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-3 py-1.5 text-[11px] font-semibold text-white transition hover:bg-white/20"
                                  >
                                    {copiedKey === acc.key ? (
                                      <>
                                        <Check className="h-3.5 w-3.5 text-emerald-400" />
                                        Tersalin
                                      </>
                                    ) : (
                                      <>
                                        <Copy className="h-3.5 w-3.5" />
                                        Salin
                                      </>
                                    )}
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </CinematicReveal>
                  </section>
                );
              }

              // ---------------------------------------------------------------
              // CLOSING — Full-Bleed Portrait Melt & YUMNA Boutique Credit
              // ---------------------------------------------------------------
              case "closing": {
                const closingPhoto =
                  resolvedBg.source === "none"
                    ? ""
                    : resolvedBg.imageUrl || asString(data.closing_photo_url, coverPhoto);
                const signature = asString(data.closing_signature, eventTitle);

                return (
                  <section
                    key={section.sectionKey}
                    className="relative overflow-hidden pb-20"
                    style={{ backgroundColor: stageDark, color: "#faf6ef" }}
                  >
                    {isValidMediaSource(closingPhoto) && (
                      <div className="relative h-[400px] w-full overflow-hidden sm:h-[460px]">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={closingPhoto}
                          alt={signature}
                          loading="lazy"
                          decoding="async"
                          className="h-full w-full object-cover object-top"
                        />
                        <div
                          className="absolute inset-0"
                          style={{
                            background: `linear-gradient(180deg, rgba(12,10,9,${(resolvedBgOpacity * 0.35).toFixed(2)}) 0%, rgba(12,10,9,${(resolvedBgOpacity * 0.65).toFixed(2)}) 55%, ${stageDark} 100%)`,
                          }}
                        />
                        <div className="absolute inset-x-0 bottom-5 px-6 text-center">
                          <p
                            className={cn(
                              "drop-shadow-[0_4px_16px_rgba(0,0,0,0.65)]",
                              preset === "editorial_noir"
                                ? "font-display text-4xl font-semibold italic text-white"
                                : "font-script text-5xl text-[#fffaf0]"
                            )}
                          >
                            {signature}
                          </p>
                        </div>
                      </div>
                    )}

                    <CinematicReveal variant="blur-in" className="px-7 pt-4 text-center sm:px-10">
                      <p className="mx-auto max-w-md text-xs leading-relaxed text-white/80 sm:text-[13px]">
                        &ldquo;{asString(data.closing_message)}&rdquo;
                      </p>

                      <div className="mt-10 flex flex-col items-center border-t border-white/10 pt-8">
                        <MonogramCrest
                          title={eventTitle}
                          accentColor={accent}
                          textColor="#f5e3bf"
                          className="h-12 w-12"
                        />
                        <p className="mt-4 text-[10px] uppercase tracking-[0.26em] text-white/50">
                          Dibuat dengan Cinta melalui
                        </p>
                        <p
                          className="mt-1 font-display text-lg font-bold tracking-[0.24em]"
                          style={{ color: "#f5e3bf" }}
                        >
                          YUMNA
                        </p>
                      </div>
                    </CinematicReveal>
                  </section>
                );
              }

              // ---------------------------------------------------------------
              // CUSTOM FLEXIBLE BLOCK: BANNER (TEXT + IMAGE + CTA)
              // ---------------------------------------------------------------
              case "custom_banner": {
                const prefix = section.sectionKey;
                const styleCfg = section.styleConfig;
                const isDarkTone = styleCfg?.themeTone === "dark";
                const isAccentTone = styleCfg?.themeTone === "accent";
                const sectionBg =
                  styleCfg?.backgroundColor ||
                  (isDarkTone ? stageDark : isAccentTone ? primary : bgLight);
                const sectionText =
                  isDarkTone || isAccentTone ? "#faf6ef" : textMain;
                const eyebrow = asString(data[`${prefix}_eyebrow`]);
                const title = asString(data[`${prefix}_title`], section.label);
                const body = asString(data[`${prefix}_body`]);
                const imageUrl = asString(data[`${prefix}_image`]);
                const ctaLabel = asString(data[`${prefix}_cta_label`]);
                const ctaUrl = asString(data[`${prefix}_cta_url`]);
                const alignClass =
                  styleCfg?.textAlign === "left" ? "text-left" : "text-center";

                return (
                  <section
                    key={section.sectionKey}
                    id={`sec-${section.sectionKey}`}
                    className={cn(
                      "relative overflow-hidden",
                      getPaddingClass(styleCfg?.paddingSize)
                    )}
                    style={{
                      backgroundColor: sectionBg,
                      backgroundImage: styleCfg?.backgroundGradient || undefined,
                      color: sectionText,
                    }}
                  >
                    {resolvedBg.imageUrl && (
                      <SectionBackgroundLayer
                        imageUrl={resolvedBg.imageUrl}
                        tintColor={sectionBg}
                        opacity={resolvedBgOpacity}
                      />
                    )}
                    <CinematicReveal className={cn("relative z-10 mx-auto max-w-2xl", alignClass)}>
                      {eyebrow && (
                        <p
                          className="text-[10px] font-semibold uppercase tracking-[0.26em]"
                          style={{ color: accent }}
                        >
                          {eyebrow}
                        </p>
                      )}
                      <h2 className="mt-2 font-display text-3xl font-semibold sm:text-4xl">
                        {title}
                      </h2>
                      {showOrnaments && styleCfg?.showOrnament !== false && (
                        <LuxuryDivider
                          color={accent}
                          variant={
                            ornamentVariant === "arch"
                              ? "arch"
                              : ornamentVariant === "minimal"
                                ? "minimal"
                                : "floral"
                          }
                          className="my-5"
                        />
                      )}
                      {imageUrl && isValidMediaSource(imageUrl) && (
                        <div
                          className={cn(
                            "mx-auto my-6 max-w-md overflow-hidden border shadow-xl",
                            portraitFrameRadius
                          )}
                          style={{ borderColor: `${accent}45` }}
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={imageUrl}
                            alt={title}
                            loading="lazy"
                            decoding="async"
                            className="aspect-[4/3] w-full object-cover"
                          />
                        </div>
                      )}
                      {body && (
                        <p className="whitespace-pre-line text-sm leading-relaxed opacity-85 sm:text-base">
                          {body}
                        </p>
                      )}
                      {ctaLabel && ctaUrl && /^https?:\/\//i.test(ctaUrl) && (
                        <div className="mt-6">
                          <a
                            href={ctaUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={cn(
                              "inline-flex items-center gap-2 px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] shadow-lg transition hover:opacity-90",
                              ctaButtonShape
                            )}
                            style={ctaButtonStyle}
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                            {ctaLabel}
                          </a>
                        </div>
                      )}
                    </CinematicReveal>
                  </section>
                );
              }

              // ---------------------------------------------------------------
              // CUSTOM FLEXIBLE BLOCK: CARDS / GRID (RUNDOWN, FAQ, DLL)
              // ---------------------------------------------------------------
              case "custom_cards": {
                const prefix = section.sectionKey;
                const styleCfg = section.styleConfig;
                const isDarkTone = styleCfg?.themeTone === "dark";
                const isAccentTone = styleCfg?.themeTone === "accent";
                const sectionBg =
                  styleCfg?.backgroundColor ||
                  (isDarkTone ? stageDark : isAccentTone ? primary : surface);
                const sectionText =
                  isDarkTone || isAccentTone ? "#faf6ef" : textMain;
                const eyebrow = asString(data[`${prefix}_eyebrow`]);
                const title = asString(data[`${prefix}_title`], section.label);
                const subtitle = asString(data[`${prefix}_subtitle`]);
                const items = asRepeater(data[`${prefix}_items`]);

                return (
                  <section
                    key={section.sectionKey}
                    id={`sec-${section.sectionKey}`}
                    className={cn(
                      "relative overflow-hidden",
                      getPaddingClass(styleCfg?.paddingSize)
                    )}
                    style={{
                      backgroundColor: sectionBg,
                      backgroundImage: styleCfg?.backgroundGradient || undefined,
                      color: sectionText,
                    }}
                  >
                    {resolvedBg.imageUrl && (
                      <SectionBackgroundLayer
                        imageUrl={resolvedBg.imageUrl}
                        tintColor={sectionBg}
                        opacity={resolvedBgOpacity}
                      />
                    )}
                    <CinematicReveal className="relative z-10 mx-auto max-w-3xl text-center">
                      {eyebrow && (
                        <p
                          className="text-[10px] font-semibold uppercase tracking-[0.26em]"
                          style={{ color: accent }}
                        >
                          {eyebrow}
                        </p>
                      )}
                      <h2 className="mt-2 font-display text-3xl font-semibold sm:text-4xl">
                        {title}
                      </h2>
                      {subtitle && (
                        <p className="mx-auto mt-2 max-w-xl text-sm opacity-80">
                          {subtitle}
                        </p>
                      )}
                      {showOrnaments && styleCfg?.showOrnament !== false && (
                        <LuxuryDivider
                          color={accent}
                          variant={
                            ornamentVariant === "arch"
                              ? "arch"
                              : ornamentVariant === "minimal"
                                ? "minimal"
                                : "floral"
                          }
                          className="my-5"
                        />
                      )}
                      <div className="mt-6 grid gap-4 text-left sm:grid-cols-2">
                        {items.map((item, idx) => (
                          <div
                            key={idx}
                            className={cn(
                              "rounded-2xl border p-5 transition",
                              cardStyle === "glass"
                                ? "backdrop-blur-md"
                                : cardStyle === "elevated"
                                  ? "shadow-md"
                                  : ""
                            )}
                            style={{
                              backgroundColor:
                                isDarkTone || isAccentTone
                                  ? "rgba(255,255,255,0.06)"
                                  : cardStyle === "glass"
                                    ? "rgba(255,255,255,0.68)"
                                    : bgLight,
                              borderColor: `${accent}35`,
                            }}
                          >
                            {item.badge && (
                              <span
                                className="inline-block rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.16em]"
                                style={{
                                  backgroundColor: `${accent}20`,
                                  color: accent,
                                }}
                              >
                                {item.badge}
                              </span>
                            )}
                            {item.title && (
                              <h3 className="mt-2 font-display text-lg font-semibold">
                                {item.title}
                              </h3>
                            )}
                            {item.description && (
                              <p className="mt-1.5 whitespace-pre-line text-xs leading-relaxed opacity-80">
                                {item.description}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    </CinematicReveal>
                  </section>
                );
              }

              // ---------------------------------------------------------------
              // CUSTOM FLEXIBLE BLOCK: VIDEO & LIVE STREAMING
              // ---------------------------------------------------------------
              case "custom_video": {
                if (!allowVideo || !allowedVideoSectionKeys.has(section.sectionKey)) {
                  return null;
                }
                const prefix = section.sectionKey;
                const styleCfg = section.styleConfig;
                const isDarkTone = styleCfg?.themeTone !== "light";
                const sectionBg =
                  styleCfg?.backgroundColor || (isDarkTone ? stageDark : bgLight);
                const sectionText = isDarkTone ? "#faf6ef" : textMain;
                const eyebrow = asString(data[`${prefix}_eyebrow`]);
                const title = asString(data[`${prefix}_title`], section.label);
                const description = asString(data[`${prefix}_description`]);
                const videoUrl = asString(data[`${prefix}_video_url`]);
                const ctaLabel = asString(
                  data[`${prefix}_cta_label`],
                  "Buka Siaran Langsung"
                );
                const embedUrl = extractVideoEmbedUrl(videoUrl);

                return (
                  <section
                    key={section.sectionKey}
                    id={`sec-${section.sectionKey}`}
                    className={cn(
                      "relative overflow-hidden",
                      getPaddingClass(styleCfg?.paddingSize)
                    )}
                    style={{
                      backgroundColor: sectionBg,
                      backgroundImage: styleCfg?.backgroundGradient || undefined,
                      color: sectionText,
                    }}
                  >
                    {resolvedBg.imageUrl && (
                      <SectionBackgroundLayer
                        imageUrl={resolvedBg.imageUrl}
                        tintColor={sectionBg}
                        opacity={resolvedBgOpacity}
                      />
                    )}
                    <CinematicReveal className="relative z-10 mx-auto max-w-2xl text-center">
                      {eyebrow && (
                        <p
                          className="text-[10px] font-semibold uppercase tracking-[0.26em]"
                          style={{ color: accent }}
                        >
                          {eyebrow}
                        </p>
                      )}
                      <h2 className="mt-2 font-display text-3xl font-semibold sm:text-4xl">
                        {title}
                      </h2>
                      {description && (
                        <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed opacity-80">
                          {description}
                        </p>
                      )}
                      {embedUrl ? (
                        <div
                          className="mt-6 aspect-video w-full overflow-hidden rounded-2xl border shadow-2xl"
                          style={{ borderColor: `${accent}45` }}
                        >
                          <iframe
                            src={embedUrl}
                            title={title}
                            className="h-full w-full"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen
                          />
                        </div>
                      ) : (
                        <div
                          className="mt-6 flex flex-col items-center justify-center rounded-2xl border border-dashed px-6 py-10"
                          style={{ borderColor: `${accent}45` }}
                        >
                          <Play className="h-8 w-8 opacity-60" style={{ color: accent }} />
                          <p className="mt-2 text-xs opacity-70">
                            Masukkan tautan YouTube / Vimeo untuk menampilkan pemutar video.
                          </p>
                        </div>
                      )}
                      {videoUrl && /^https?:\/\//i.test(videoUrl) && (
                        <div className="mt-5">
                          <a
                            href={videoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={cn(
                              "inline-flex items-center gap-2 px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] shadow-lg transition hover:opacity-90",
                              ctaButtonShape
                            )}
                            style={ctaButtonStyle}
                          >
                            <Play className="h-3.5 w-3.5" />
                            {ctaLabel}
                          </a>
                        </div>
                      )}
                    </CinematicReveal>
                  </section>
                );
              }

              default:
                return null;
            }
          })();
          if (!renderedSection) return null;
          return (
            <div
              key={section.sectionKey}
              data-yumna-sec={section.sectionKey}
              className="relative"
            >
              {renderedSection}
            </div>
          );
        })}
      </div>

      {/* Minimal Icon-Only Admin WhatsApp Link at the Bottom of Every Invitation */}
      <WhatsappFooterIcon
        whatsappNumber={adminWhatsappNumber}
        accentColor={accent}
        backgroundColor={stageDark}
        className={mode === "full" ? "pt-6 pb-24" : "py-6"}
      />

      {/* Floating Audio Vinyl Button */}
      {allowMusic && (
        <div
          className={cn(
            mode === "full"
              ? "fixed bottom-16 right-4 z-30 sm:right-6"
              : "pointer-events-none sticky bottom-4 z-20 flex justify-end px-4 pb-2"
          )}
        >
          <button
            type="button"
            onClick={() => toggleMusic()}
            aria-label={musicPlaying ? "Matikan musik latar" : "Putar musik latar"}
            className="pointer-events-auto flex h-10 w-10 items-center justify-center rounded-full border shadow-xl backdrop-blur-md transition hover:scale-105"
            style={{
              backgroundColor: "rgba(18, 14, 12, 0.84)",
              borderColor: `${accent}80`,
              color: "#fff8eb",
            }}
          >
            {musicPlaying ? (
              <Disc3 className="animate-spin-vinyl h-5 w-5" style={{ color: accent }} />
            ) : (
              <VolumeX className="h-4 w-4 text-white/70" />
            )}
          </button>
        </div>
      )}

      {/* Sleek Floating Quick Section Navigation Dock (Full Demo Mode) */}
      {mode === "full" && (
        <nav
          aria-label="Navigasi bagian undangan"
          className="fixed bottom-3 left-1/2 z-30 flex -translate-x-1/2 items-center gap-1 rounded-full border px-2 py-1.5 shadow-2xl backdrop-blur-md"
          style={{
            backgroundColor: "rgba(18, 14, 12, 0.82)",
            borderColor: `${accent}50`,
          }}
        >
          {[
            { id: "sec-cover", label: "Sampul" },
            { id: "sec-profile", label: "Profil" },
            { id: "sec-events", label: "Acara" },
            ...(galleryItems.length > 0
              ? [{ id: "sec-gallery", label: "Galeri" }]
              : []),
            { id: "sec-rsvp", label: "RSVP" },
          ].map((nav) => (
            <button
              key={nav.id}
              type="button"
              onClick={() => scrollToSection(nav.id)}
              className="rounded-full px-3 py-1 text-[11px] font-medium text-white/85 transition hover:bg-white/15 hover:text-white"
            >
              {nav.label}
            </button>
          ))}
        </nav>
      )}

      {/* Fullscreen Interactive Gallery Lightbox */}
      {lightboxIndex !== null && galleryItems[lightboxIndex] && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/92 p-4 backdrop-blur-md"
        >
          <div className="flex w-full max-w-2xl items-center justify-between pb-3 text-xs text-white/80">
            <span>
              {lightboxIndex + 1} / {galleryItems.length} &middot;{" "}
              {galleryItems[lightboxIndex].caption}
            </span>
            <button
              type="button"
              onClick={() => setLightboxIndex(null)}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="relative flex max-h-[76vh] w-full max-w-xl items-center justify-center overflow-hidden rounded-2xl border border-white/15">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={galleryItems[lightboxIndex].imageUrl}
              alt={galleryItems[lightboxIndex].caption || "Foto Galeri"}
              className="max-h-[76vh] w-auto object-contain"
            />
          </div>

          {galleryItems.length > 1 && (
            <div className="mt-4 flex items-center gap-3">
              <button
                type="button"
                onClick={() =>
                  setLightboxIndex(
                    (lightboxIndex - 1 + galleryItems.length) %
                    galleryItems.length
                  )
                }
                className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-medium text-white hover:bg-white/20"
              >
                <ChevronLeft className="h-4 w-4" />
                Sebelumnya
              </button>
              <button
                type="button"
                onClick={() =>
                  setLightboxIndex((lightboxIndex + 1) % galleryItems.length)
                }
                className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-medium text-white hover:bg-white/20"
              >
                Berikutnya
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
});
