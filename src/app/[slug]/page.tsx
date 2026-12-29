import { cache } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { db, withDbRetry } from "@/lib/db";
import { getInvitationEntitlements } from "@/modules/commerce/entitlements";
import { getWhatsappConciergeSettings } from "@/modules/commerce/whatsapp-concierge";
import { WhatsappFooterIcon } from "@/components/invitation/whatsapp-footer-icon";
import { buildInitialInvitationData, buildInitialSectionStates } from "@/modules/templates/mapper";
import { getTemplateSchemaBySlug } from "@/modules/templates/repository";
import { withTemplateAssetVersion } from "@/modules/templates/asset-version";
import {
  TemplateRenderer,
  type WishEntry,
} from "@/modules/templates/components/template-renderer";
import type {
  FieldValue,
  InvitationDataMap,
  InvitationSectionState,
  TemplateThemeConfig,
} from "@/modules/templates/types";

interface PublicInvitationPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ to?: string }>;
}

const getCachedPublicInvitation = cache(async (slug: string) => {
  return withDbRetry(() =>
    db.invitation.findFirst({
      where: { slug, deletedAt: null },
      include: {
        template: { select: { slug: true, name: true } },
        dataEntries: true,
        sections: { orderBy: { sortOrder: "asc" } },
        messages: {
          where: { moderationStatus: "APPROVED" },
          orderBy: { createdAt: "desc" },
          take: 50,
        },
      },
    })
  ).catch(() => null);
});

export async function generateMetadata({
  params,
}: PublicInvitationPageProps): Promise<Metadata> {
  const { slug } = await params;
  const invitation = await getCachedPublicInvitation(slug);

  if (
    !invitation ||
    invitation.status !== "PUBLISHED" ||
    (invitation.expiresAt && invitation.expiresAt < new Date())
  ) {
    return {
      title: "Undangan Digital",
      robots: { index: false, follow: false },
    };
  }

  const title = invitation.seoTitle || invitation.title;
  const description =
    invitation.seoDescription ||
    `Undangan digital resmi untuk ${invitation.title}.`;
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://yumna.id";
  const resolvedOgImage = invitation.seoImageUrl
    ? invitation.seoImageUrl.startsWith("http")
      ? invitation.seoImageUrl
      : `${appUrl}${withTemplateAssetVersion(invitation.seoImageUrl)}`
    : `${appUrl}/images/brand/og-yumna.png`;

  return {
    title,
    description,
    alternates: {
      canonical: `${appUrl}/${slug}`,
    },
    openGraph: {
      title,
      description,
      url: `${appUrl}/${slug}`,
      type: "website",
      locale: "id_ID",
      siteName: "YUMNA",
      images: [{ url: resolvedOgImage }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [resolvedOgImage],
    },
  };
}

export default async function PublicInvitationPage({
  params,
  searchParams,
}: PublicInvitationPageProps) {
  const [{ slug }, { to }] = await Promise.all([params, searchParams]);
  const invitation = await getCachedPublicInvitation(slug);

  if (!invitation) {
    notFound();
  }

  const isExpired =
    invitation.status === "EXPIRED" ||
    (invitation.expiresAt !== null && invitation.expiresAt < new Date());

  if (invitation.status !== "PUBLISHED" || isExpired) {
    const statusMessage =
      invitation.status === "SUSPENDED"
        ? "Undangan ini sedang ditangguhkan oleh pengelola platform."
        : isExpired
          ? "Masa aktif undangan ini telah berakhir."
          : "Undangan ini masih berupa draft dan belum diterbitkan oleh pemiliknya.";

    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-[#14100d] px-4 text-center text-stone-100">
        <div className="max-w-md rounded-3xl border border-white/15 bg-white/[0.04] p-8 backdrop-blur-md">
          <p className="font-display text-xs uppercase tracking-[0.26em] text-amber-300">
            YUMNA Digital Invitation
          </p>
          <h1 className="mt-3 font-display text-3xl font-bold text-white">
            Undangan Belum Tersedia
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-stone-300">
            {statusMessage}
          </p>
          <Link
            href="/"
            className="mt-6 inline-flex rounded-full border border-white/20 px-5 py-2.5 text-xs font-semibold text-white hover:bg-white/10"
          >
            Kembali ke YUMNA
          </Link>
        </div>
        <WhatsappFooterIcon
          whatsappNumber={(await getWhatsappConciergeSettings()).whatsappNumber}
          className="mt-10 bg-transparent"
          backgroundColor="transparent"
        />
      </main>
    );
  }

  const [schema, packageInfo, rsvpGroups, whatsappSettings] = await Promise.all([
    getTemplateSchemaBySlug(invitation.template.slug),
    getInvitationEntitlements(invitation.id),
    withDbRetry(() =>
      db.invitationRSVP.groupBy({
        by: ["status"],
        where: { invitationId: invitation.id },
        _count: { _all: true },
      })
    ).catch(() => []),
    getWhatsappConciergeSettings(),
  ]);
  if (!schema) {
    notFound();
  }

  const defaults = buildInitialInvitationData(schema);
  const customData: InvitationDataMap = {};
  for (const entry of invitation.dataEntries) {
    customData[entry.fieldKey] = entry.value as FieldValue;
  }
  const mergedData: InvitationDataMap = { ...defaults, ...customData };

  const sectionStates: InvitationSectionState[] =
    invitation.sections.length > 0
      ? invitation.sections.map((s) => ({
          sectionKey: s.sectionKey,
          isVisible: s.isVisible,
          sortOrder: s.sortOrder,
          styleConfig:
            (s.config as InvitationSectionState["styleConfig"]) ?? undefined,
        }))
      : buildInitialSectionStates(schema);

  const themeConfig: TemplateThemeConfig = {
    ...schema.designConfig,
    ...((invitation.themeConfig as Partial<TemplateThemeConfig>) ?? {}),
  };

  const guestName =
    to && to.trim().length > 0 ? to.trim() : "Bapak/Ibu Tamu Undangan";

  const rsvpCountMap = new Map<string, number>();
  for (const g of rsvpGroups) {
    rsvpCountMap.set(g.status, g._count._all);
  }
  const initialAttendanceCounts = {
    hadir: rsvpCountMap.get("HADIR") ?? 0,
    tidakHadir: rsvpCountMap.get("TIDAK_HADIR") ?? 0,
    ragu: rsvpCountMap.get("MASIH_RAGU") ?? 0,
  };

  const initialWishes: WishEntry[] = invitation.messages.map((m) => ({
    id: m.id,
    name: m.senderName,
    attendance: "HADIR",
    guestCount: 1,
    message: m.message,
    timeLabel: m.createdAt.toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }),
  }));

  return (
    <div className="min-h-screen bg-[#0f0c0a]">
      <div className="mx-auto max-w-[460px] shadow-[0_30px_90px_rgba(0,0,0,0.85)] sm:max-w-lg">
        <TemplateRenderer
          schema={schema}
          data={mergedData}
          sectionStates={sectionStates}
          themeConfig={themeConfig}
          guestName={guestName}
          mode="full"
          invitationSlug={invitation.slug}
          initialWishes={initialWishes}
          initialAttendanceCounts={initialAttendanceCounts}
          adminWhatsappNumber={whatsappSettings.whatsappNumber}
          entitlements={
            packageInfo.entitlements
              ? {
                  maxPhotos: packageInfo.entitlements.maxPhotos,
                  maxVideos: packageInfo.entitlements.maxVideos,
                  allowMusic: packageInfo.entitlements.allowMusic,
                  allowDigitalGift: packageInfo.entitlements.allowDigitalGift,
                  allowVideo: packageInfo.entitlements.allowVideo,
                }
              : undefined
          }
        />
      </div>
    </div>
  );
}
