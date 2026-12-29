import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { GoogleAuthButton } from "@/components/auth/google-auth-button";
import { YumnaLogo } from "@/components/brand/yumna-logo";

export const metadata: Metadata = {
  title: "Masuk",
  description:
    "Masuk ke akun YUMNA menggunakan akun Google Anda untuk mengelola undangan digital dan pesanan.",
};

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#faf8f5] px-4 py-12">
      <div className="w-full max-w-md rounded-3xl border border-stone-200 bg-white p-8 shadow-sm">
        <Link href="/" className="inline-flex items-center">
          <YumnaLogo size={40} tone="light" />
        </Link>
        <h1 className="mt-5 font-display text-3xl font-bold text-stone-900">
          Masuk ke Akun
        </h1>
        <p className="mt-1.5 text-sm leading-relaxed text-stone-600">
          Gunakan akun Google Anda untuk masuk atau otomatis membuat akun baru di YUMNA.
        </p>

        <Suspense
          fallback={
            <div className="mt-6 h-12 animate-pulse rounded-xl bg-stone-100" />
          }
        >
          <GoogleAuthButton label="Lanjutkan dengan Google" />
        </Suspense>

        <p className="mt-6 text-center text-xs text-stone-500">
          Dengan melanjutkan, Anda menyetujui{" "}
          <Link href="/terms" className="font-medium text-stone-800 hover:underline">
            Syarat &amp; Ketentuan
          </Link>{" "}
          dan{" "}
          <Link href="/privacy" className="font-medium text-stone-800 hover:underline">
            Kebijakan Privasi
          </Link>{" "}
          YUMNA.
        </p>
      </div>
    </main>
  );
}
