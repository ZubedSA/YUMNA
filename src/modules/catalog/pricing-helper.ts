/**
 * Returns the lowest active package price to display consistently across
 * catalog cards, template detail pages, and WhatsApp order messages.
 */
export function getStartingPackagePrice(
  packages: ReadonlyArray<{ price: number }>
): number {
  let lowest = Number.POSITIVE_INFINITY;
  for (const pkg of packages) {
    if (typeof pkg.price === "number" && Number.isFinite(pkg.price) && pkg.price >= 0) {
      if (pkg.price < lowest) lowest = pkg.price;
    }
  }
  return Number.isFinite(lowest) ? lowest : 0;
}
