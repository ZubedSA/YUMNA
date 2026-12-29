import type { Metadata } from "next";
import Link from "next/link";
import { RegisterForm } from "@/components/auth/register-form";
import { YumnaLogo } from "@/components/brand/yumna-logo";

export const metadata: Metadata = {
  title: "Daftar Akun",
  description: "Buat akun YUMNA gratis untuk menyimpan draft dan menerbitkan undangan digital Anda.",
};

export default function RegisterPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-stone-50 px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-stone-200 bg-white p-8 shadow-sm">
        <Link href="/" className="inline-flex items-center">
          <YumnaLogo size={38} tone="light" />
        </Link>
        <h1 className="mt-4 text-2xl font-bold text-stone-900">Buat Akun Baru</h1>
        <p className="mt-1 text-sm text-stone-600">
          Daftar gratis untuk menyimpan draft dan menerbitkan undangan Anda.
        </p>

        <RegisterForm />

        <p className="mt-6 text-center text-sm text-stone-600">
          Sudah punya akun?{" "}
          <Link href="/login" className="font-semibold text-stone-900 hover:underline">
            Masuk
          </Link>
        </p>
      </div>
    </main>
  );
}
