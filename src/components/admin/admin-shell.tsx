"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  FileText,
  FolderKanban,
  LayoutDashboard,
  LayoutTemplate,
  LifeBuoy,
  Newspaper,
  Package,
  QrCode,
  Receipt,
  Trash2,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";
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

  return (
    <div className="min-h-screen bg-stone-100 text-stone-900">
      <header className="sticky top-0 z-30 border-b border-stone-800 bg-[#14100d] text-stone-100">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <Link
              href="/admin"
              className="flex items-center gap-2 text-base font-bold tracking-tight text-white"
            >
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-amber-400 text-xs font-bold text-stone-950">
                Y
              </span>
              <span>YUMNA Admin</span>
            </Link>
            {adminEmail && (
              <span className="hidden rounded-full border border-white/15 bg-white/5 px-2.5 py-0.5 text-[11px] text-stone-300 sm:inline">
                {adminEmail}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/"
              className="rounded-lg border border-white/20 px-3 py-1.5 text-xs font-medium text-stone-200 hover:bg-white/10"
            >
              Lihat Website
            </Link>
            <SignOutButton />
          </div>
        </div>

        <nav className="border-t border-white/10 bg-[#1b1511]">
          <div className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-4 py-2 sm:px-6">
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

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">{children}</main>
    </div>
  );
}
