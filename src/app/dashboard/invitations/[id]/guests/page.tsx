import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { requireSession } from "@/lib/auth-helpers";
import { db } from "@/lib/db";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { GuestsManagerClient } from "@/components/dashboard/guests-manager-client";

export const metadata: Metadata = {
  title: "Kelola Tamu & RSVP",
  description: "Kelola daftar tamu personal, statistik RSVP, dan moderasi ucapan.",
};

export default async function InvitationGuestsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const [{ id }, session] = await Promise.all([params, requireSession("/login")]);

  const isAdmin = session.user.role === "ADMIN";
  const invitation = await db.invitation.findFirst({
    where: isAdmin
      ? { id, deletedAt: null }
      : { id, userId: session.user.id, deletedAt: null },
    include: {
      guests: { orderBy: { createdAt: "desc" } },
      rsvps: { orderBy: { createdAt: "desc" } },
      messages: { orderBy: { createdAt: "desc" } },
    },
  });

  if (!invitation) {
    notFound();
  }

  return (
    <DashboardShell userEmail={session.user.email}>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-stone-600 hover:text-stone-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Kembali ke Daftar Undangan
          </Link>
          <h1 className="mt-2 font-display text-3xl font-bold text-stone-900">
            Tamu &amp; RSVP: {invitation.title}
          </h1>
          <p className="mt-1 font-mono text-xs text-stone-500">
            /{invitation.slug} &middot; Status: {invitation.status}
          </p>
        </div>

        <Link
          href={`/${invitation.slug}`}
          target="_blank"
          className="inline-flex items-center gap-1.5 rounded-xl border border-stone-300 bg-white px-4 py-2 text-xs font-semibold text-stone-800 hover:bg-stone-50"
        >
          <ExternalLink className="h-3.5 w-3.5" />
          Buka Halaman Publik
        </Link>
      </div>

      <GuestsManagerClient
        invitationId={invitation.id}
        invitationSlug={invitation.slug}
        invitationTitle={invitation.title}
        initialGuests={invitation.guests.map((g) => ({
          id: g.id,
          name: g.name,
          groupName: g.groupName,
          phone: g.phone,
          personalSlug: g.personalSlug,
        }))}
        initialRsvps={invitation.rsvps.map((r) => ({
          id: r.id,
          guestName: r.guestName,
          status: r.status,
          guestCount: r.guestCount,
          message: r.message,
          createdAt: r.createdAt.toISOString(),
        }))}
        initialMessages={invitation.messages.map((m) => ({
          id: m.id,
          senderName: m.senderName,
          message: m.message,
          moderationStatus: m.moderationStatus,
          createdAt: m.createdAt.toISOString(),
        }))}
      />
    </DashboardShell>
  );
}
