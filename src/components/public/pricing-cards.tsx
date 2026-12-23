import Link from "next/link";
import { Check, X } from "lucide-react";
import { formatRupiah, cn } from "@/lib/utils";
import type { CatalogPackage } from "@/modules/catalog/types";

interface PricingCardsProps {
  packages: CatalogPackage[];
}

export function PricingCards({ packages }: PricingCardsProps) {
  return (
    <div className="grid gap-6 lg:grid-cols-3">
      {packages.map((pkg) => (
        <div
          key={pkg.id}
          className={cn(
            "relative flex flex-col rounded-2xl border bg-white p-7",
            pkg.isPopular
              ? "border-amber-500 shadow-lg ring-1 ring-amber-500/20"
              : "border-stone-200"
          )}
        >
          {pkg.isPopular && (
            <span className="absolute -top-3 left-6 rounded-full bg-amber-600 px-3 py-0.5 text-xs font-semibold text-white">
              Paling Populer
            </span>
          )}

          <div>
            <h3 className="text-lg font-bold text-stone-900">{pkg.name}</h3>
            {pkg.description && (
              <p className="mt-1.5 text-sm text-stone-600">{pkg.description}</p>
            )}
          </div>

          <div className="mt-6 flex items-baseline gap-1">
            <span className="text-3xl font-bold tracking-tight text-stone-900">
              {formatRupiah(pkg.price)}
            </span>
            <span className="text-xs text-stone-500">
              / {pkg.activeDays} hari
            </span>
          </div>

          <ul className="mt-6 space-y-3 text-sm">
            {pkg.features.map((feat) => (
              <li
                key={feat.featureKey}
                className={cn(
                  "flex items-center gap-2.5",
                  feat.isEnabled ? "text-stone-700" : "text-stone-400"
                )}
              >
                {feat.isEnabled ? (
                  <Check className="h-4 w-4 shrink-0 text-emerald-600" />
                ) : (
                  <X className="h-4 w-4 shrink-0 text-stone-300" />
                )}
                <span>
                  {feat.label}
                  {feat.value ? (
                    <span className="font-semibold text-stone-900">
                      {" "}
                      ({feat.value})
                    </span>
                  ) : null}
                </span>
              </li>
            ))}
          </ul>

          <Link
            href={`/templates?package=${pkg.slug}`}
            className={cn(
              "mt-8 inline-flex items-center justify-center rounded-lg px-4 py-2.5 text-sm font-semibold transition",
              pkg.isPopular
                ? "bg-stone-900 text-white hover:bg-stone-800"
                : "border border-stone-300 bg-white text-stone-800 hover:bg-stone-50"
            )}
          >
            Pilih Paket {pkg.name}
          </Link>
        </div>
      ))}
    </div>
  );
}
