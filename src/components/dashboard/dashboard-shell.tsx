"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell,
  FileText,
  HelpCircle,
  ImageIcon,
  LayoutDashboard,
  Plus,
  Receipt,
  ShieldCheck,
  User,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { SignOutButton } from "@/components/auth/sign-out-button";

const navLinks = [
  { href: "/dashboard", label: "Undangan", icon: LayoutDashboard },
  { href: "/dashboard/media", label: "Media Saya", icon: ImageIcon },
  { href: "/dashboard/orders", label: "Pesanan", icon: Receipt },
  { href: "/dashboard/notifications", label: "Notifikasi", icon: Bell },
  { href: "/dashboard/profile", label: "Profil", icon: User },
  { href: "/contact", label: "Bantuan", icon: HelpCircle },
];

export function DashboardShell({
  userEmail,
  isAdmin = false,
  children,
}: {
  userEmail?: string | null;
  isAdmin?: boolean;
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-[#faf8f5] text-stone-900">
      <header className="sticky top-0 z-30 border-b border-stone-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-6">
            <Link
              href="/"
              className="flex items-center gap-2 text-lg font-bold tracking-tight text-stone-900"
            >
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-stone-900 text-xs font-bold text-amber-300">
                Y
              </span>
              <span>YUMNA</span>
            </Link>

            <nav className="hidden items-center gap-1 md:flex">
              {navLinks.map(({ href, label, icon: Icon }) => {
                const isActive =
                  href === "/dashboard"
                    ? pathname === "/dashboard"
                    : pathname.startsWith(href);
                return (
                  <Link
                    key={href}
                    href={href}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition",
                      isActive
                        ? "bg-stone-900 text-white"
                        : "text-stone-600 hover:bg-stone-100 hover:text-stone-900"
                    )}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {label}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-2.5">
            {userEmail && (
              <span className="hidden text-xs text-stone-500 lg:inline">
                {userEmail}
              </span>
            )}
            {isAdmin && (
              <Link
                href="/admin"
                className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-900 transition hover:bg-amber-100"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                Panel Admin
              </Link>
            )}
            <Link
              href="/templates"
              className="inline-flex items-center gap-1.5 rounded-lg bg-stone-900 px-3.5 py-2 text-xs font-semibold text-amber-100 transition hover:bg-stone-800"
            >
              <Plus className="h-3.5 w-3.5" />
              Buat Undangan
            </Link>
            <SignOutButton />
          </div>
        </div>

        {/* Mobile Nav Bar */}
        <div className="flex gap-1 overflow-x-auto border-t border-stone-200 px-4 py-2 md:hidden">
          {navLinks.map(({ href, label, icon: Icon }) => {
            const isActive =
              href === "/dashboard"
                ? pathname === "/dashboard"
                : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold",
                  isActive
                    ? "bg-stone-900 text-white"
                    : "bg-stone-100 text-stone-700"
                )}
              >
                <Icon className="h-3.5 w-3.5" />
                {label}
              </Link>
            );
          })}
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        {children}
      </main>
    </div>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    DRAFT: "bg-stone-100 text-stone-700 border-stone-200",
    READY: "bg-amber-50 text-amber-800 border-amber-200",
    PUBLISHED: "bg-emerald-50 text-emerald-800 border-emerald-200",
    EXPIRED: "bg-rose-50 text-rose-700 border-rose-200",
    SUSPENDED: "bg-red-50 text-red-700 border-red-200",
    ARCHIVED: "bg-stone-100 text-stone-500 border-stone-200",
  };

  const labels: Record<string, string> = {
    DRAFT: "Draft",
    READY: "Menunggu Persetujuan",
    PUBLISHED: "Aktif",
    EXPIRED: "Kedaluwarsa",
    SUSPENDED: "Ditangguhkan",
    ARCHIVED: "Diarsipkan",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold",
        styles[status] ?? styles.DRAFT
      )}
    >
      <FileText className="h-3 w-3" />
      {labels[status] ?? status}
    </span>
  );
}
