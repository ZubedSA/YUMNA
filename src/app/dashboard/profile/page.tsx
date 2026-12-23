import type { Metadata } from "next";
import { requireSession } from "@/lib/auth-helpers";
import { db } from "@/lib/db";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { ProfileForm } from "@/components/dashboard/profile-form";

export const metadata: Metadata = {
  title: "Profil Akun",
  description: "Kelola informasi profil dan password akun YUMNA Anda.",
};

export default async function DashboardProfilePage() {
  const session = await requireSession("/login");

  const user = await db.user.findUnique({
    where: { id: session.user.id },
    select: { name: true, email: true, phone: true },
  });

  return (
    <DashboardShell userEmail={session.user.email}>
      <div className="mb-6">
        <h1 className="font-display text-3xl font-bold text-stone-900">
          Profil Saya
        </h1>
        <p className="mt-1 text-sm text-stone-600">
          Perbarui nama tampilan, nomor WhatsApp, dan keamanan password akun
          Anda.
        </p>
      </div>

      <ProfileForm
        initialName={user?.name ?? session.user.name ?? ""}
        email={user?.email ?? session.user.email ?? ""}
        initialPhone={user?.phone ?? ""}
      />
    </DashboardShell>
  );
}
