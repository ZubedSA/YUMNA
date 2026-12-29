import { Suspense } from "react";
import type { Metadata } from "next";
import {
  Amiri,
  Cormorant_Garamond,
  Great_Vibes,
  Plus_Jakarta_Sans,
} from "next/font/google";
import { NavigationProgressBar } from "@/components/layout/navigation-progress-bar";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

const cormorantGaramond = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const greatVibes = Great_Vibes({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-great-vibes",
  display: "swap",
});

const amiri = Amiri({
  subsets: ["arabic", "latin"],
  weight: ["400", "700"],
  style: ["normal", "italic"],
  variable: "--font-amiri",
  display: "swap",
});

const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://yumna.id";

export const metadata: Metadata = {
  metadataBase: new URL(appUrl),
  applicationName: "YUMNA",
  title: {
    default: "YUMNA — Platform Undangan Digital Sinematik & Multi-Kategori",
    template: "%s | YUMNA",
  },
  description:
    "Buat undangan digital sinematik berkualitas butik untuk pernikahan, ulang tahun, pengajian, aqiqah, khitanan, wisuda, baby shower, lamaran, dan acara keluarga.",
  openGraph: {
    type: "website",
    locale: "id_ID",
    siteName: "YUMNA",
    url: appUrl,
    title: "YUMNA — Platform Undangan Digital Sinematik & Multi-Kategori",
    description:
      "27+ template undangan digital eksklusif, editor interaktif tanpa ribet, RSVP real-time, dan layanan Terima Beres via WhatsApp.",
    images: [
      {
        url: "/images/brand/og-yumna.png",
        width: 1200,
        height: 630,
        alt: "YUMNA — Platform Undangan Digital Sinematik & Multi-Kategori",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "YUMNA — Platform Undangan Digital Sinematik & Multi-Kategori",
    description:
      "27+ template undangan digital eksklusif, editor interaktif, RSVP real-time, dan layanan Terima Beres via WhatsApp.",
    images: ["/images/brand/og-yumna.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${plusJakartaSans.variable} ${cormorantGaramond.variable} ${greatVibes.variable} ${amiri.variable}`}
    >
      <body className="min-h-screen font-sans antialiased">
        <Suspense fallback={null}>
          <NavigationProgressBar />
        </Suspense>
        {children}
      </body>
    </html>
  );
}
