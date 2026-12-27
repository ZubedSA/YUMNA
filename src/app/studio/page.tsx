import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentSession } from "@/lib/auth-helpers";
import { getInvitationEntitlements } from "@/modules/commerce/entitlements";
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
  const [{ template, id }, session] = await Promise.all([
    searchParams,
    getCurrentSession(),
  ]);

  // Editing an existing saved invitation always requires login
  if (id && !session?.user?.id) {
    redirect(`/login?callbackUrl=${encodeURIComponent(`/studio?id=${id}`)}`);
  }

  const templates = await getAllTemplateSchemas();

  let initialInvitation = null;
  let initialPackageInfo = null;
  if (id && session?.user?.id) {
    const isAdmin = session.user.role === "ADMIN";
    initialInvitation = await getCustomerInvitationById(
      id,
      session.user.id,
      isAdmin
    );
    if (!initialInvitation) {
      redirect("/dashboard");
    }
    initialPackageInfo = await getInvitationEntitlements(id).catch(() => null);
  }

  return (
    <StudioWorkbench
      templates={templates}
      initialTemplateSlug={initialInvitation?.templateSlug ?? template}
      initialInvitation={initialInvitation}
      initialPackageInfo={initialPackageInfo}
      isAuthenticated={Boolean(session?.user?.id)}
      isAdmin={session?.user?.role === "ADMIN"}
      userEmail={session?.user?.email}
    />
  );
}
