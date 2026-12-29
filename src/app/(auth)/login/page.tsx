import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { LoginForm } from "@/components/auth/login-form";
import { YumnaLogo } from "@/components/brand/yumna-logo";

export const metadata: Metadata = {
  title: "Masuk",
  description: "Masuk ke akun YUMNA Anda untuk mengelola undangan digital dan pesanan.",
};

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-stone-50 px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-stone-200 bg-white p-8 shadow-sm">
        <Link href="/" className="inline-flex items-center">
          <YumnaLogo size={38} tone="light" />
        </Link>
        <h1 className="mt-4 text-2xl font-bold text-stone-900">Masuk ke Akun</h1>
        <p className="mt-1 text-sm text-stone-600">
          Kelola undangan digital, tamu RSVP, dan pesanan Anda.
        </p>

        <Suspense
          fallback={<div className="mt-6 h-48 animate-pulse rounded-lg bg-stone-100" />}
        >
          <LoginForm />
        </Suspense>

        <p className="mt-6 text-center text-sm text-stone-600">
          Belum punya akun?{" "}
          <Link href="/register" className="font-semibold text-stone-900 hover:underline">
            Daftar gratis
          </Link>
        </p>
      </div>
    </main>
  );
}
