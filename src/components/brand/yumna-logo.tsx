import Image from "next/image";
import { cn } from "@/lib/utils";

interface YumnaLogoProps {
  /** Pixel square size of the official gold emblem. */
  size?: number;
  /** Optional subtitle next to YUMNA (e.g. "Admin"). */
  suffix?: string;
  /** Visual surface tone behind the logo. */
  tone?: "light" | "dark";
  /** Show the YUMNA wordmark beside the emblem. */
  showWordmark?: boolean;
  /** Render the emblem inside a subtle obsidian rounded badge for crisp contrast. */
  framed?: boolean;
  className?: string;
}

export function YumnaLogo({
  size = 32,
  suffix,
  tone = "light",
  showWordmark = true,
  framed = true,
  className,
}: YumnaLogoProps) {
  const innerSize = framed ? Math.round(size * 0.78) : size;

  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <span
        className={cn(
          "inline-flex shrink-0 items-center justify-center overflow-hidden",
          framed &&
            (tone === "dark"
              ? "rounded-lg border border-[#d4af6a]/30 bg-[#1e1712] shadow-sm"
              : "rounded-lg border border-[#d4af6a]/25 bg-[#14100d] shadow-sm")
        )}
        style={{ width: size, height: size }}
      >
        <Image
          src="/images/brand/yumna-logo.png"
          alt="Logo resmi YUMNA"
          width={innerSize}
          height={innerSize}
          priority
          className="h-auto w-auto object-contain"
          style={{ width: innerSize, height: innerSize }}
        />
      </span>
      {showWordmark && (
        <span
          className={cn(
            "text-lg font-bold tracking-tight",
            tone === "dark" ? "text-white" : "text-stone-900"
          )}
        >
          YUMNA
          {suffix ? (
            <span
              className={cn(
                "ml-1.5 font-semibold",
                tone === "dark" ? "text-amber-300" : "text-amber-700"
              )}
            >
              {suffix}
            </span>
          ) : null}
        </span>
      )}
    </span>
  );
}
