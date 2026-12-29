"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  ExternalLink,
  FileText,
  FolderKanban,
  LayoutDashboard,
  LayoutTemplate,
  LifeBuoy,
  Menu,
  Newspaper,
  Package,
  QrCode,
  Receipt,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { YumnaLogo } from "@/components/brand/yumna-logo";
import { SignOutButton } from "@/components/auth/sign-out-button";

const adminNav = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/categories", label: "Kategori", icon: FolderKanban },
  { href: "/admin/templates", label: "Template", icon: LayoutTemplate },
  { href: "/admin/packages", label: "Paket & Kupon", icon: Package },
  { href: "/admin/payments", label: "Bayar & WA", icon: QrCode },
  { href: "/admin/users", label: "Pelanggan", icon: Users },
  { href: "/admin/invitations", label: "Undangan", icon: FileText },
  { href: "/admin/orders", label: "Pesanan", icon: Receipt },
  { href: "/admin/content", label: "Konten", icon: Newspaper },
  { href: "/admin/support", label: "Bantuan", icon: LifeBuoy },
  { href: "/admin/cleanup", label: "Pembersihan", icon: Trash2 },
  { href: "/admin/audit-logs", label: "Audit Log", icon: Activity },
];

export function AdminShell({
  adminEmail,
  children,
}: {
  adminEmail?: string | null;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const activeNavItem =
    adminNav.find((item) =>
      item.href === "/admin"
        ? pathname === "/admin"
        : pathname.startsWith(item.href)
    ) ?? adminNav[0];
  const ActiveIcon = activeNavItem.icon;

  return (
    <div className="min-h-screen overflow-x-clip bg-stone-100 text-stone-900">
      <header className="sticky top-0 z-30 border-b border-stone-800 bg-[#14100d] text-stone-100">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-2.5 sm:gap-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <Link href="/admin" className="inline-flex shrink-0 items-center">
              <YumnaLogo size={28} suffix="Admin" tone="dark" />
            </Link>
            {adminEmail && (
              <span className="hidden rounded-full border border-white/15 bg-white/5 px-2.5 py-0.5 text-[11px] text-stone-300 lg:inline">
                {adminEmail}
              </span>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
            <Link
              href="/"
              title="Lihat Website"
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 px-2.5 py-1.5 text-xs font-medium text-stone-200 hover:bg-white/10"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Lihat Website</span>
            </Link>
            <div className="hidden sm:block">
              <SignOutButton />
            </div>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? "Tutup menu admin" : "Buka menu admin"}
              className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/50 bg-amber-400/15 px-2.5 py-1.5 text-xs font-semibold text-amber-200 transition hover:bg-amber-400/25 md:hidden"
            >
              {mobileMenuOpen ? (
                <X className="h-4 w-4" />
              ) : (
                <Menu className="h-4 w-4" />
              )}
              <span>Menu</span>
            </button>
          </div>
        </div>

        {/* Mobile active page bar (compact) */}
        <div className="flex items-center justify-between border-t border-white/10 bg-[#1b1511] px-3 py-1.5 text-xs md:hidden">
          <span className="inline-flex min-w-0 items-center gap-1.5 font-semibold text-amber-300">
            <ActiveIcon className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{activeNavItem.label}</span>
          </span>
          <span className="shrink-0 text-[10px] text-stone-400">
            {mobileMenuOpen ? "Pilih menu di bawah" : "Tap Menu untuk pindah halaman"}
          </span>
        </div>

        {/* Mobile expandable full menu grid (all 12 routes visible at once) */}
        {mobileMenuOpen && (
          <nav
            aria-label="Menu Admin Mobile"
            className="border-t border-white/10 bg-[#1b1511] px-3 pb-3 pt-2 md:hidden"
          >
            <div className="grid grid-cols-2 gap-1.5">
              {adminNav.map(({ href, label, icon: Icon }) => {
                const isActive =
                  href === "/admin"
                    ? pathname === "/admin"
                    : pathname.startsWith(href);
                return (
                  <Link
                    key={href}
                    href={href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={cn(
                      "inline-flex min-w-0 items-center gap-2 rounded-xl px-3 py-2.5 text-xs font-semibold transition",
                      isActive
                        ? "bg-amber-400 text-stone-950"
                        : "border border-white/10 bg-white/5 text-stone-200 hover:bg-white/10"
                    )}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className="truncate">{label}</span>
                  </Link>
                );
              })}
            </div>
            <div className="mt-3 flex items-center justify-between gap-2 border-t border-white/10 pt-2.5">
              {adminEmail ? (
                <span className="min-w-0 truncate text-[11px] text-stone-400">
                  {adminEmail}
                </span>
              ) : (
                <span />
              )}
              <SignOutButton />
            </div>
          </nav>
        )}

        {/* Desktop horizontal nav */}
        <nav className="hidden border-t border-white/10 bg-[#1b1511] md:block">
          <div className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-4 py-1.5 [scrollbar-width:none] sm:px-6 [&::-webkit-scrollbar]:hidden">
            {adminNav.map(({ href, label, icon: Icon }) => {
              const isActive =
                href === "/admin"
                  ? pathname === "/admin"
                  : pathname.startsWith(href);
              return (
                <Link
                  key={href}
                  href={href}
                  className={cn(
                    "inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition",
                    isActive
                      ? "bg-amber-400 text-stone-950"
                      : "text-stone-300 hover:bg-white/10 hover:text-white"
                  )}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {label}
                </Link>
              );
            })}
          </div>
        </nav>
      </header>

      <main className="mx-auto max-w-7xl px-3 py-5 sm:px-6 sm:py-8">
        {children}
      </main>
    </div>
  );
}
