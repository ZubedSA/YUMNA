import Image from "next/image";
import Link from "next/link";
import { Eye, Music, Sparkles } from "lucide-react";
import { formatRupiah } from "@/lib/utils";
import type { CatalogTemplate } from "@/modules/catalog/types";
import { withTemplateAssetVersion } from "@/modules/templates/asset-version";

interface TemplateCardProps {
  template: CatalogTemplate;
  startingPrice?: number;
}

export function TemplateCard({ template, startingPrice }: TemplateCardProps) {
  const { demoData } = template;
  const coverSrc = withTemplateAssetVersion(
    template.thumbnailUrl || demoData.coverImageUrl || ""
  );
  const darkStage = demoData.stageDarkColor || "#18120e";

  return (
    <article className="group flex flex-col overflow-hidden rounded-3xl border border-stone-200/90 bg-white shadow-sm transition duration-500 hover:-translate-y-1 hover:border-stone-300 hover:shadow-2xl">
      {/* Cinematic Vertical Poster Preview */}
      <Link
        href={`/templates/${template.slug}/demo`}
        className="relative block aspect-[4/5] overflow-hidden"
        style={{ backgroundColor: darkStage }}
      >
        {coverSrc &&
          (coverSrc.startsWith("/images/") ? (
            <Image
              src={coverSrc}
              alt={template.name}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              className="object-cover object-top transition duration-700 ease-out group-hover:scale-105"
            />
          ) : (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={coverSrc}
              alt={template.name}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover object-top transition duration-700 ease-out group-hover:scale-105"
            />
          ))}

        {/* Atmospheric Cinematic Vignette */}
        <div
          className="absolute inset-0"
          style={{
            background: `linear-gradient(180deg, rgba(12,10,8,0.38) 0%, rgba(12,10,8,0.08) 38%, rgba(12,10,8,0.72) 74%, ${darkStage} 100%)`,
          }}
        />

        {/* Delicate Inner Gold Hairline Frame */}
        <div
          className="pointer-events-none absolute inset-3 rounded-2xl border transition duration-500 group-hover:inset-2.5"
          style={{ borderColor: `${demoData.themeAccent}55` }}
        />

        {/* Top Badges */}
        <div className="absolute inset-x-4 top-4 flex items-center justify-between gap-2">
          {template.isFeatured ? (
            <span className="inline-flex items-center gap-1 rounded-full border border-amber-300/40 bg-black/55 px-2.5 py-1 text-[10px] font-semibold tracking-wide text-amber-200 backdrop-blur-md">
              <Sparkles className="h-3 w-3 text-amber-300" />
              Koleksi Signature
            </span>
          ) : (
            <span className="rounded-full border border-white/20 bg-black/45 px-2.5 py-1 text-[10px] font-medium text-white/85 backdrop-blur-md">
              {template.categoryName}
            </span>
          )}

          {demoData.hasMusic && (
            <span
              title="Dilengkapi Musik Latar Sinematik"
              className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-white/20 bg-black/45 text-amber-200 backdrop-blur-md"
            >
              <Music className="h-3 w-3" />
            </span>
          )}
        </div>

        {/* Bottom Calligraphic Overlay */}
        <div className="absolute inset-x-5 bottom-5 text-center text-white">
          <p className="text-[9px] font-semibold uppercase tracking-[0.26em] text-amber-200/90">
            {demoData.eyebrow}
          </p>
          <p className="mt-1.5 font-script text-4xl leading-none text-[#fffaf0] drop-shadow">
            {demoData.title}
          </p>
          <p className="mt-2 font-display text-xs italic tracking-wider text-white/75">
            {demoData.dateLabel}
          </p>
        </div>
      </Link>

      {/* Boutique Card Details */}
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-amber-800">
              {demoData.styleLabel || template.categoryName}
            </span>
            <h3 className="mt-0.5 font-display text-xl font-bold tracking-tight text-stone-900">
              <Link
                href={`/templates/${template.slug}`}
                className="hover:text-amber-800"
              >
                {template.name}
              </Link>
            </h3>
          </div>
          <span className="shrink-0 rounded-full bg-stone-100 px-2.5 py-1 text-[11px] font-bold text-stone-900">
            {typeof startingPrice === "number" && startingPrice > 0
              ? `Mulai ${formatRupiah(startingPrice)}`
              : "Sesuai Paket"}
          </span>
        </div>

        {template.description && (
          <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-stone-600">
            {template.description}
          </p>
        )}

        <div className="mt-auto flex items-center gap-2 pt-5">
          <Link
            href={`/templates/${template.slug}/demo`}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-stone-300 bg-white px-3 py-2.5 text-xs font-semibold text-stone-800 transition hover:border-stone-900 hover:bg-stone-50"
          >
            <Eye className="h-3.5 w-3.5" />
            Demo Sinematik
          </Link>
          <Link
            href={`/studio?template=${template.slug}`}
            className="inline-flex flex-1 items-center justify-center rounded-xl bg-stone-900 px-3 py-2.5 text-xs font-semibold text-amber-100 transition hover:bg-stone-800"
          >
            Gunakan Desain
          </Link>
        </div>
      </div>
    </article>
  );
}
