import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentSession } from "@/lib/auth-helpers";
import { getCustomerInvitationById } from "@/modules/invitations/repository";
import { getAllTemplateSchemas } from "@/modules/templates/repository";
import { StudioWorkbench } from "@/modules/templates/components/studio-workbench";

export const metadata: Metadata = {
  title: "Invitation Studio",
  description:
    "Editor undangan digital dinamis berbasis Template Engine YUMNA dengan live preview, autosave, dan penyimpanan Neon.",
};

interface StudioPageProps {
  searchParams: Promise<{ template?: string; id?: string }>;
}

export default async function StudioPage({ searchParams }: StudioPageProps) {
  const [{ template, id }, session, templates] = await Promise.all([
    searchParams,
    getCurrentSession(),
    getAllTemplateSchemas(),
  ]);

  let initialInvitation = null;
  if (id) {
    if (!session?.user?.id) {
      redirect(`/login?callbackUrl=${encodeURIComponent(`/studio?id=${id}`)}`);
    }
    initialInvitation = await getCustomerInvitationById(
      id,
      session.user.id,
      session.user.role === "ADMIN"
    );
    if (!initialInvitation) {
      redirect("/dashboard");
    }
  }

  return (
    <StudioWorkbench
      templates={templates}
      initialTemplateSlug={initialInvitation?.templateSlug ?? template}
      initialInvitation={initialInvitation}
      isAuthenticated={Boolean(session?.user?.id)}
      userEmail={session?.user?.email}
    />
  );
}
