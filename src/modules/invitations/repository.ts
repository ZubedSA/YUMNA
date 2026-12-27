import { db, withDbRetry } from "@/lib/db";
import { getInvitationsPackageStatusMap } from "@/modules/commerce/entitlements";
import type { InvitationStatus } from "@prisma/client";
import type {
  FieldValue,
  InvitationDataMap,
  InvitationSectionState,
  TemplateThemeConfig,
} from "@/modules/templates/types";

export interface CustomerInvitationSummary {
  id: string;
  title: string;
  slug: string;
  status: InvitationStatus;
  eventDate: string | null;
  expiresAt: string | null;
  publishedAt: string | null;
  lastSavedAt: string | null;
  createdAt: string;
  updatedAt: string;
  categoryName: string;
  categorySlug: string;
  templateName: string;
  templateSlug: string;
  templateVersion: string;
  rsvpCount: number;
  messageCount: number;
  activePackageName: string | null;
  activePackageSlug: string | null;
  isPaidActive: boolean;
  hasPendingOrder: boolean;
}

export interface CustomerInvitationDetail {
  id: string;
  userId: string;
  title: string;
  slug: string;
  status: InvitationStatus;
  eventDate: string | null;
  templateId: string;
  templateSlug: string;
  templateName: string;
  templateVersionId: string;
  data: InvitationDataMap;
  extraData: InvitationDataMap;
  sectionStates: InvitationSectionState[];
  themeConfig: TemplateThemeConfig | null;
  seoTitle: string | null;
  seoDescription: string | null;
  seoImageUrl: string | null;
  updatedAt: string;
  lastSavedAt: string | null;
}

export interface CustomerDashboardStats {
  total: number;
  published: number;
  draft: number;
  pendingPayment: number;
  expired: number;
}

export async function getCustomerInvitations(userId: string): Promise<{
  invitations: CustomerInvitationSummary[];
  stats: CustomerDashboardStats;
}> {
  const [rows, pendingOrdersCount] = await withDbRetry(() =>
    Promise.all([
      db.invitation.findMany({
        where: { userId, deletedAt: null },
        orderBy: [{ updatedAt: "desc" }],
        include: {
          category: { select: { name: true, slug: true } },
          template: { select: { name: true, slug: true } },
          templateVersion: { select: { version: true } },
          _count: {
            select: {
              rsvps: true,
              messages: true,
            },
          },
        },
      }),
      db.order.count({
        where: { userId, status: "PENDING_PAYMENT" },
      }),
    ])
  );

  const packageMap = await getInvitationsPackageStatusMap(
    rows.map((r) => r.id)
  );

  const invitations: CustomerInvitationSummary[] = rows.map((row) => {
    const pkgInfo = packageMap.get(row.id);
    return {
      id: row.id,
      title: row.title,
      slug: row.slug,
      status: row.status,
      eventDate: row.eventDate ? row.eventDate.toISOString() : null,
      expiresAt: row.expiresAt ? row.expiresAt.toISOString() : null,
      publishedAt: row.publishedAt ? row.publishedAt.toISOString() : null,
      lastSavedAt: row.lastSavedAt ? row.lastSavedAt.toISOString() : null,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
      categoryName: row.category.name,
      categorySlug: row.category.slug,
      templateName: row.template.name,
      templateSlug: row.template.slug,
      templateVersion: row.templateVersion.version,
      rsvpCount: row._count.rsvps,
      messageCount: row._count.messages,
      activePackageName: pkgInfo?.entitlements?.packageName ?? null,
      activePackageSlug: pkgInfo?.entitlements?.packageSlug ?? null,
      isPaidActive: Boolean(pkgInfo?.isPaidActive),
      hasPendingOrder: Boolean(pkgInfo?.hasPendingOrder),
    };
  });

  const stats: CustomerDashboardStats = {
    total: invitations.length,
    published: invitations.filter((i) => i.status === "PUBLISHED").length,
    draft: invitations.filter((i) => i.status === "DRAFT" || i.status === "READY")
      .length,
    pendingPayment: pendingOrdersCount,
    expired: invitations.filter((i) => i.status === "EXPIRED").length,
  };

  return { invitations, stats };
}

export async function getCustomerInvitationById(
  id: string,
  userId: string,
  isAdmin = false
): Promise<CustomerInvitationDetail | null> {
  const row = await withDbRetry(() =>
    db.invitation.findFirst({
      where: isAdmin ? { id, deletedAt: null } : { id, userId, deletedAt: null },
      include: {
        template: { select: { id: true, slug: true, name: true } },
        dataEntries: true,
        sections: { orderBy: { sortOrder: "asc" } },
      },
    })
  );

  if (!row) return null;

  const data: InvitationDataMap = {};
  for (const entry of row.dataEntries) {
    data[entry.fieldKey] = entry.value as FieldValue;
  }

  return {
    id: row.id,
    userId: row.userId,
    title: row.title,
    slug: row.slug,
    status: row.status,
    eventDate: row.eventDate ? row.eventDate.toISOString() : null,
    templateId: row.templateId,
    templateSlug: row.template.slug,
    templateName: row.template.name,
    templateVersionId: row.templateVersionId,
    data,
    extraData: ((row.extraData as InvitationDataMap) ?? {}) as InvitationDataMap,
    sectionStates: row.sections.map((s) => ({
      sectionKey: s.sectionKey,
      isVisible: s.isVisible,
      sortOrder: s.sortOrder,
      styleConfig:
        (s.config as InvitationSectionState["styleConfig"]) ?? undefined,
    })),
    themeConfig: (row.themeConfig as TemplateThemeConfig | null) ?? null,
    seoTitle: row.seoTitle,
    seoDescription: row.seoDescription,
    seoImageUrl: row.seoImageUrl,
    updatedAt: row.updatedAt.toISOString(),
    lastSavedAt: row.lastSavedAt ? row.lastSavedAt.toISOString() : null,
  };
}

export async function getCustomerMediaAssets(userId: string) {
  return db.mediaAsset.findMany({
    where: { userId, deletedAt: null },
    orderBy: [{ createdAt: "desc" }],
    select: {
      id: true,
      url: true,
      fileName: true,
      mimeType: true,
      sizeBytes: true,
      purpose: true,
      createdAt: true,
    },
  });
}

export async function getCustomerOrders(userId: string) {
  return db.order.findMany({
    where: { userId },
    orderBy: [{ createdAt: "desc" }],
    include: {
      items: {
        include: {
          template: { select: { name: true, slug: true } },
          package: { select: { name: true, activeDays: true } },
          invitation: { select: { id: true, title: true, slug: true } },
        },
      },
      payments: {
        orderBy: [{ createdAt: "desc" }],
        take: 1,
        select: {
          status: true,
          paymentType: true,
          paidAt: true,
          rawResponse: true,
        },
      },
    },
  });
}
