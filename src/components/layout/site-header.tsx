"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/", label: "Beranda" },
  { href: "/categories", label: "Kategori" },
  { href: "/templates", label: "Template" },
  { href: "/pricing", label: "Harga" },
  { href: "/about", label: "Tentang" },
];

interface SessionSummary {
  user?: {
    id?: string;
    role?: string;
  };
}

export function SiteHeader() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [authState, setAuthState] = useState<{
    checked: boolean;
    loggedIn: boolean;
    isAdmin: boolean;
  }>({ checked: false, loggedIn: false, isAdmin: false });

  useEffect(() => {
    let active = true;
    fetch("/api/auth/session", { cache: "no-store" })
      .then((res) => (res.ok ? (res.json() as Promise<SessionSummary>) : null))
      .then((data) => {
        if (!active) return;
        const userId = data?.user?.id;
        setAuthState({
          checked: true,
          loggedIn: Boolean(userId),
          isAdmin: data?.user?.role === "ADMIN",
        });
      })
      .catch(() => {
        if (active) setAuthState({ checked: true, loggedIn: false, isAdmin: false });
      });
    return () => {
      active = false;
    };
  }, [pathname]);

  const accountHref = authState.isAdmin ? "/admin" : "/dashboard";
  const accountLabel = authState.isAdmin ? "Panel Admin" : "Dashboard";

  return (
    <header className="sticky top-0 z-40 border-b border-stone-200/80 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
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
          {navItems.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "rounded-lg px-3 py-2 text-sm font-medium transition",
                  isActive
                    ? "bg-stone-100 text-stone-900"
                    : "text-stone-600 hover:bg-stone-50 hover:text-stone-900"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2.5 md:flex">
          {authState.loggedIn ? (
            <Link
              href={accountHref}
              className="rounded-lg px-3.5 py-2 text-sm font-semibold text-stone-800 transition hover:bg-stone-100"
            >
              {accountLabel}
            </Link>
          ) : (
            <Link
              href="/login"
              className="rounded-lg px-3.5 py-2 text-sm font-medium text-stone-700 transition hover:bg-stone-100 hover:text-stone-900"
            >
              Masuk
            </Link>
          )}
          <Link
            href="/templates"
            className="rounded-lg bg-stone-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-stone-800"
          >
            Buat Undangan
          </Link>
        </div>

        <button
          type="button"
          aria-label={mobileOpen ? "Tutup menu" : "Buka menu"}
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-stone-200 text-stone-700 md:hidden"
        >
          {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-stone-200 bg-white px-4 py-4 md:hidden">
          <nav className="flex flex-col gap-1">
            {navItems.map((item) => {
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "rounded-lg px-3 py-2.5 text-sm font-medium",
                    isActive
                      ? "bg-stone-100 text-stone-900"
                      : "text-stone-700 hover:bg-stone-50"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
          <div className="mt-4 flex flex-col gap-2 border-t border-stone-200 pt-4">
            {authState.loggedIn ? (
              <Link
                href={accountHref}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg border border-stone-300 px-4 py-2.5 text-center text-sm font-semibold text-stone-900"
              >
                {accountLabel}
              </Link>
            ) : (
              <Link
                href="/login"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg border border-stone-300 px-4 py-2.5 text-center text-sm font-medium text-stone-800"
              >
                Masuk
              </Link>
            )}
            <Link
              href="/templates"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg bg-stone-900 px-4 py-2.5 text-center text-sm font-semibold text-white"
            >
              Buat Undangan
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
