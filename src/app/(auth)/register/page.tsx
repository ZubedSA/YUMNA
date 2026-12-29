import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { GoogleAuthButton } from "@/components/auth/google-auth-button";
import { YumnaLogo } from "@/components/brand/yumna-logo";

export const metadata: Metadata = {
  title: "Daftar Akun",
  description:
    "Buat akun YUMNA gratis langsung dengan akun Google untuk menyimpan draft dan menerbitkan undangan digital Anda.",
};

export default function RegisterPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#faf8f5] px-4 py-12">
      <div className="w-full max-w-md rounded-3xl border border-stone-200 bg-white p-8 shadow-sm">
        <Link href="/" className="inline-flex items-center">
          <YumnaLogo size={40} tone="light" />
        </Link>
        <h1 className="mt-5 font-display text-3xl font-bold text-stone-900">
          Daftar dengan Google
        </h1>
        <p className="mt-1.5 text-sm leading-relaxed text-stone-600">
          Daftar gratis dalam 1 klik untuk menyimpan draft, mengunggah foto, dan menerbitkan undangan Anda.
        </p>

        <Suspense
          fallback={
            <div className="mt-6 h-12 animate-pulse rounded-xl bg-stone-100" />
          }
        >
          <GoogleAuthButton label="Daftar dengan Google" />
        </Suspense>

        <p className="mt-6 text-center text-xs text-stone-500">
          Sudah punya akun?{" "}
          <Link href="/login" className="font-semibold text-stone-900 hover:underline">
            Masuk di sini
          </Link>
        </p>
      </div>
    </main>
  );
}
