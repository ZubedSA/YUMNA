"use client";

import { memo, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export type CinematicRevealVariant =
  | "fade-up"
  | "slide-left"
  | "slide-right"
  | "zoom-in"
  | "blur-in"
  | "scale"
  | "fade";

// Singleton IntersectionObserver shared across all CinematicReveal instances on a page
// (1 observer instead of 20-30 separate observers per invitation!)
let sharedObserver: IntersectionObserver | null = null;
const revealCallbacks = new Map<Element, () => void>();

function getSharedRevealObserver(): IntersectionObserver | null {
  if (typeof window === "undefined" || typeof IntersectionObserver === "undefined") {
    return null;
  }
  if (!sharedObserver) {
    sharedObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const cb = revealCallbacks.get(entry.target);
            if (cb) {
              cb();
              revealCallbacks.delete(entry.target);
            }
            sharedObserver?.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -16px 0px" }
    );
  }
  return sharedObserver;
}

/**
 * Smooth scroll-triggered cinematic reveal wrapper using a single shared
 * IntersectionObserver, GPU-friendly transitions, and automatic cleanup of
 * `will-change` after reveal completes to keep mobile RAM low.
 */
export function CinematicReveal({
  children,
  className,
  delayMs = 0,
  durationMs = 850,
  variant = "fade-up",
}: {
  children: React.ReactNode;
  className?: string;
  delayMs?: number;
  durationMs?: number;
  variant?: CinematicRevealVariant;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    if (
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    ) {
      setVisible(true);
      return;
    }

    const observer = getSharedRevealObserver();
    if (!observer) {
      setVisible(true);
      return;
    }

    revealCallbacks.set(node, () => setVisible(true));
    observer.observe(node);

    return () => {
      revealCallbacks.delete(node);
      observer.unobserve(node);
    };
  }, []);

  const hiddenClass =
    variant === "slide-left"
      ? "opacity-0 -translate-x-8"
      : variant === "slide-right"
        ? "opacity-0 translate-x-8"
        : variant === "zoom-in"
          ? "opacity-0 scale-[0.9]"
          : variant === "blur-in"
            ? "opacity-0 scale-[0.97] translate-y-3"
            : variant === "scale"
              ? "opacity-0 scale-95"
              : variant === "fade"
                ? "opacity-0"
                : "opacity-0 translate-y-6";

  return (
    <div
      ref={ref}
      style={
        visible
          ? {
              transitionDelay: `${delayMs}ms`,
              transitionDuration: `${durationMs}ms`,
              transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
            }
          : {
              transitionDelay: `${delayMs}ms`,
              transitionDuration: `${durationMs}ms`,
              transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
            }
      }
      className={cn(
        "transition-[transform,opacity]",
        visible
          ? "translate-x-0 translate-y-0 scale-100 opacity-100"
          : cn("will-change-transform", hiddenClass),
        className
      )}
    >
      {children}
    </div>
  );
}

/**
 * Extracts 1 or 2 initials from an event title (e.g., "Nayla & Rofii" -> "N & R").
 */
export function extractMonogram(title: string): string {
  const trimmed = title.trim();
  if (!trimmed) return "Y";
  if (trimmed.includes("&")) {
    const parts = trimmed.split("&").map((p) => p.trim());
    const left = parts[0]?.[0]?.toUpperCase() ?? "Y";
    const right = parts[1]?.[0]?.toUpperCase() ?? "M";
    return `${left} & ${right}`;
  }
  const words = trimmed.split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return `${words[0][0].toUpperCase()}${words[1][0].toUpperCase()}`;
  }
  return words[0][0].toUpperCase();
}

/**
 * Double-ring luxury wax/gold monogram crest.
 */
export const MonogramCrest = memo(function MonogramCrest({
  title,
  accentColor,
  textColor,
  className,
}: {
  title: string;
  accentColor: string;
  textColor?: string;
  className?: string;
}) {
  const initials = extractMonogram(title);
  return (
    <div
      className={cn(
        "relative inline-flex h-16 w-16 items-center justify-center rounded-full",
        className
      )}
    >
      <svg
        viewBox="0 0 100 100"
        className="absolute inset-0 h-full w-full"
        fill="none"
      >
        <circle
          cx="50"
          cy="50"
          r="46"
          stroke={accentColor}
          strokeWidth="1"
          strokeDasharray="3 3"
          opacity="0.65"
        />
        <circle
          cx="50"
          cy="50"
          r="40"
          stroke={accentColor}
          strokeWidth="1.2"
          opacity="0.9"
        />
        <path
          d="M50 4 L53 10 L50 13 L47 10 Z M50 87 L53 90 L50 96 L47 90 Z"
          fill={accentColor}
          opacity="0.85"
        />
      </svg>
      <span
        className="font-display text-sm font-semibold tracking-widest"
        style={{ color: textColor ?? accentColor }}
      >
        {initials}
      </span>
    </div>
  );
});

/**
 * Delicate symmetrical filigree divider with Nusantara diamond/floral motif.
 */
export const LuxuryDivider = memo(function LuxuryDivider({
  color,
  variant = "floral",
  className,
}: {
  color: string;
  variant?: "floral" | "arch" | "minimal";
  className?: string;
}) {
  if (variant === "minimal") {
    return (
      <div className={cn("flex items-center justify-center gap-3 py-2", className)}>
        <span className="h-px w-12 opacity-40" style={{ backgroundColor: color }} />
        <span
          className="inline-block h-1.5 w-1.5 rotate-45"
          style={{ backgroundColor: color }}
        />
        <span className="h-px w-12 opacity-40" style={{ backgroundColor: color }} />
      </div>
    );
  }

  return (
    <div className={cn("flex items-center justify-center py-2", className)}>
      <svg
        width="180"
        height="22"
        viewBox="0 0 180 22"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="overflow-visible"
      >
        <line
          x1="8"
          y1="11"
          x2="66"
          y2="11"
          stroke={color}
          strokeOpacity="0.45"
          strokeWidth="1"
        />
        <line
          x1="114"
          y1="11"
          x2="172"
          y2="11"
          stroke={color}
          strokeOpacity="0.45"
          strokeWidth="1"
        />
        <path
          d="M74 11C78 7 82 7 85 11C82 15 78 15 74 11Z"
          stroke={color}
          strokeOpacity="0.75"
          strokeWidth="1"
        />
        <path
          d="M106 11C102 7 98 7 95 11C98 15 102 15 106 11Z"
          stroke={color}
          strokeOpacity="0.75"
          strokeWidth="1"
        />
        <path
          d="M90 3L94.5 11L90 19L85.5 11L90 3Z"
          fill={color}
          fillOpacity="0.85"
        />
      </svg>
    </div>
  );
});

/**
 * Bespoke fine-line botanical & Nusantara filigree corner flourish SVG.
 */
export const CornerFlourish = memo(function CornerFlourish({
  color,
  position,
  variant = "botanical",
}: {
  color: string;
  position: "tl" | "tr" | "bl" | "br";
  variant?: "botanical" | "royal" | "arch";
}) {
  const rotateMap = {
    tl: "rotate-0",
    tr: "scale-x-[-1]",
    bl: "scale-y-[-1]",
    br: "scale-[-1]",
  };

  return (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      className={cn(
        "pointer-events-none h-20 w-20 sm:h-24 sm:w-24",
        rotateMap[position]
      )}
    >
      {variant === "royal" ? (
        <g stroke={color} strokeWidth="1.15" opacity="0.55">
          <path d="M8 92V26C8 16.0589 16.0589 8 26 8H92" />
          <path d="M15 76V29C15 21.268 21.268 15 29 15H76" strokeOpacity="0.6" />
          <path
            d="M8 26C22 26 26 22 26 8"
            fill={color}
            fillOpacity="0.12"
          />
          <circle cx="25" cy="25" r="3" fill={color} />
          <path d="M36 15C40 24 34 33 25 33C25 24 29 18 36 15Z" />
          <path d="M15 36C24 40 33 34 33 25C24 25 18 29 15 36Z" />
        </g>
      ) : variant === "arch" ? (
        <g stroke={color} strokeWidth="1.1" opacity="0.5">
          <path d="M10 100V18L18 10H100" />
          <path d="M18 80V24L24 18H80" strokeDasharray="3 3" />
          <polygon points="18,18 26,18 18,26" fill={color} fillOpacity="0.4" />
        </g>
      ) : (
        <g stroke={color} strokeWidth="1.15" opacity="0.55">
          <path d="M10 96C12 52 36 20 94 10" />
          <path
            d="M22 68C14 58 17 44 29 41C31 53 28 63 22 68Z"
            fill={color}
            fillOpacity="0.12"
          />
          <path
            d="M35 50C47 49 56 56 55 66C44 65 37 59 35 50Z"
            fill={color}
            fillOpacity="0.12"
          />
          <path
            d="M44 34C39 24 44 13 55 12C56 23 51 31 44 34Z"
            fill={color}
            fillOpacity="0.12"
          />
          <path
            d="M62 24C72 25 80 32 78 41C68 39 63 32 62 24Z"
            fill={color}
            fillOpacity="0.12"
          />
          <circle cx="28" cy="28" r="2" fill={color} />
        </g>
      )}
    </svg>
  );
});

/**
 * Subtle Nusantara Kawung / Botanical SVG background texture for light parchment stages.
 */
export const OrnamentalBackdropPattern = memo(function OrnamentalBackdropPattern({
  color,
  variant = "kawung",
}: {
  color: string;
  variant?: "kawung" | "botanical" | "geometric";
}) {
  const encoded = encodeURIComponent(color);

  const svgDataUri =
    variant === "geometric"
      ? `data:image/svg+xml,%3Csvg width='64' height='64' viewBox='0 0 64 64' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' stroke='${encoded}' stroke-opacity='0.09' stroke-width='1'%3E%3Cpath d='M32 4L44 20L60 32L44 44L32 60L20 44L4 32L20 20Z'/%3E%3Ccircle cx='32' cy='32' r='8'/%3E%3C/g%3E%3C/svg%3E`
      : variant === "botanical"
        ? `data:image/svg+xml,%3Csvg width='80' height='80' viewBox='0 0 80 80' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' stroke='${encoded}' stroke-opacity='0.08' stroke-width='1'%3E%3Cpath d='M40 12C48 24 48 36 40 48C32 36 32 24 40 12Z'/%3E%3Cpath d='M12 40C24 32 36 32 48 40C36 48 24 48 12 40Z'/%3E%3Ccircle cx='40' cy='40' r='3'/%3E%3C/g%3E%3C/svg%3E`
        : `data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' stroke='${encoded}' stroke-opacity='0.08' stroke-width='1'%3E%3Cpath d='M30 0C30 16.5685 16.5685 30 0 30C16.5685 30 30 43.4315 30 60C30 43.4315 43.4315 30 60 30C43.4315 30 30 16.5685 30 0Z'/%3E%3Ccircle cx='30' cy='30' r='4'/%3E%3C/g%3E%3C/svg%3E`;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0"
      style={{ backgroundImage: `url("${svgDataUri}")` }}
    />
  );
});

/**
 * Floating ambient golden dust / starlight particles for cinematic cover & dark sections.
 */
const DUST_DOTS = [
  { left: "12%", top: "18%", size: 3, delay: "0s", duration: "6s" },
  { left: "26%", top: "68%", size: 4, delay: "1.2s", duration: "7.5s" },
  { left: "44%", top: "28%", size: 2.5, delay: "2.4s", duration: "5.5s" },
  { left: "63%", top: "16%", size: 3.5, delay: "0.8s", duration: "6.8s" },
  { left: "78%", top: "58%", size: 3, delay: "1.9s", duration: "7.2s" },
  { left: "88%", top: "32%", size: 4, delay: "3.1s", duration: "6.4s" },
  { left: "18%", top: "82%", size: 2.5, delay: "2.7s", duration: "5.9s" },
  { left: "72%", top: "84%", size: 3.5, delay: "0.4s", duration: "8s" },
];

export const AmbientDustOverlay = memo(function AmbientDustOverlay({
  color = "#f5deb3",
}: {
  color?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {DUST_DOTS.map((dot, idx) => (
        <span
          key={idx}
          className="animate-float-dust absolute rounded-full will-change-transform"
          style={{
            left: dot.left,
            top: dot.top,
            width: `${dot.size}px`,
            height: `${dot.size}px`,
            backgroundColor: color,
            animationDelay: dot.delay,
            animationDuration: dot.duration,
          }}
        />
      ))}
    </div>
  );
});
