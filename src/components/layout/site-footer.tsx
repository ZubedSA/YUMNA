import Link from "next/link";

const productLinks = [
  { href: "/categories", label: "Kategori Acara" },
  { href: "/templates", label: "Katalog Template" },
  { href: "/pricing", label: "Paket & Harga" },
  { href: "/faq", label: "FAQ" },
];

const companyLinks = [
  { href: "/about", label: "Tentang YUMNA" },
  { href: "/contact", label: "Hubungi Kami" },
  { href: "/privacy", label: "Kebijakan Privasi" },
  { href: "/terms", label: "Ketentuan Layanan" },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-stone-200 bg-white">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-lg font-bold tracking-tight text-stone-900"
            >
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-stone-900 text-xs font-bold text-amber-300">
                Y
              </span>
              <span>YUMNA</span>
            </Link>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-stone-600">
              Platform undangan digital multi-kategori untuk membantu siapa pun
              membuat undangan profesional yang responsif, aman, dan mudah
              dibagikan.
            </p>
            <p className="mt-4 text-xs text-stone-500">
              Email: halo@yumna.id &middot; Indonesia
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-stone-900">Produk</h3>
            <ul className="mt-3 space-y-2.5 text-sm text-stone-600">
              {productLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="hover:text-stone-900">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-stone-900">Informasi</h3>
            <ul className="mt-3 space-y-2.5 text-sm text-stone-600">
              {companyLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="hover:text-stone-900">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-stone-200 pt-6 text-xs text-stone-500 sm:flex-row sm:items-center">
          <p>&copy; {new Date().getFullYear()} YUMNA. Hak cipta dilindungi.</p>
          <div className="flex items-center gap-4">
            <Link href="/privacy" className="hover:text-stone-800">
              Privasi
            </Link>
            <Link href="/terms" className="hover:text-stone-800">
              Ketentuan
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
