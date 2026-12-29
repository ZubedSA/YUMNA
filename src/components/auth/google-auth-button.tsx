"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useSearchParams } from "next/navigation";
import { AlertCircle, Loader2, ShieldCheck } from "lucide-react";
import { sanitizeRedirectPath } from "@/lib/safe-url";

interface GoogleAuthButtonProps {
  label?: string;
}

function getAuthErrorMessage(code: string | null): string | null {
  if (!code) return null;
  switch (code) {
    case "AccessDenied":
      return "Akun tidak dapat masuk karena sedang ditangguhkan atau email Google belum terverifikasi.";
    case "OAuthAccountNotLinked":
      return "Email ini sudah terdaftar sebelumnya. Hubungi admin YUMNA untuk menautkan akun Google Anda.";
    case "Configuration":
      return "Login Google belum dikonfigurasi pada server. Pastikan AUTH_GOOGLE_ID dan AUTH_GOOGLE_SECRET sudah diatur.";
    case "OAuthSignin":
    case "OAuthCallbackError":
      return "Gagal menghubungkan ke akun Google. Silakan coba lagi.";
    default:
      return "Terjadi kendala saat masuk dengan Google. Silakan coba kembali.";
  }
}

export function GoogleAuthButton({
  label = "Lanjutkan dengan Google",
}: GoogleAuthButtonProps) {
  const searchParams = useSearchParams();
  const explicitCallbackUrl = searchParams.get("callbackUrl");
  const authError = getAuthErrorMessage(searchParams.get("error"));

  const [localError, setLocalError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const errorMessage = localError ?? authError;

  async function handleGoogleSignIn() {
    setLocalError(null);
    setIsLoading(true);

    const targetUrl = explicitCallbackUrl
      ? sanitizeRedirectPath(explicitCallbackUrl, "/dashboard")
      : "/dashboard";

    try {
      await signIn("google", { redirectTo: targetUrl });
    } catch {
      setLocalError("Tidak dapat terhubung ke layanan Google. Silakan coba lagi.");
      setIsLoading(false);
    }
  }

  return (
    <div className="mt-6 space-y-4">
      {errorMessage && (
        <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      <button
        type="button"
        disabled={isLoading}
        onClick={handleGoogleSignIn}
        className="flex w-full items-center justify-center gap-3 rounded-xl border border-stone-300 bg-white px-4 py-3 text-sm font-semibold text-stone-900 shadow-sm transition hover:border-stone-400 hover:bg-stone-50 focus:outline-none focus:ring-4 focus:ring-amber-200/50 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isLoading ? (
          <Loader2 className="h-5 w-5 animate-spin text-stone-600" />
        ) : (
          <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5 shrink-0">
            <path
              fill="#4285F4"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
              fill="#34A853"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
              fill="#FBBC05"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
            />
            <path
              fill="#EA4335"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
            />
          </svg>
        )}
        <span>{isLoading ? "Menghubungkan ke Google..." : label}</span>
      </button>

      <div className="flex items-center justify-center gap-1.5 text-center text-xs text-stone-500">
        <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
        <span>Masuk aman &amp; cepat tanpa perlu mengingat password.</span>
      </div>
    </div>
  );
}
