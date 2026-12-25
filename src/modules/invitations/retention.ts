import { db } from "@/lib/db";
import {
  deleteObjectFromStorage,
  getActiveStorageBackend,
  isObjectStorageConfigured,
  isObjectStorageKey,
} from "@/lib/storage";
import { recordAuditLog } from "@/lib/security";
import { createUserNotification } from "@/modules/notifications/service";

export const DAY_MS = 24 * 60 * 60 * 1000;
const RETENTION_SETTINGS_KEY = "retention_cleanup_settings";
const MEDIA_URL_REGEX = /\/api\/media\/([a-zA-Z0-9_-]+)/g;

export interface RetentionSettings {
  autoCleanupEnabled: boolean;
  expiredGraceDays: number;
  cleanupAbandonedDrafts: boolean;
  draftGraceDays: number;
  warningDaysBeforeDelete: number;
}

export const DEFAULT_RETENTION_SETTINGS: RetentionSettings = {
  autoCleanupEnabled: true,
  expiredGraceDays: 30,
  cleanupAbandonedDrafts: false,
  draftGraceDays: 60,
  warningDaysBeforeDelete: 7,
};

export interface CleanupCandidateItem {
  id: string;
  title: string;
  slug: string;
  status: string;
  ownerEmail: string | null;
  reason: "EXPIRED" | "ABANDONED_DRAFT";
  expiresAt: string | null;
  updatedAt: string;
  daysOverdue: number;
  estimatedMediaCount: number;
  estimatedMediaBytes: number;
  mediaIdsToDelete: string[];
}

export interface GracePeriodItem {
  id: string;
  title: string;
  slug: string;
  ownerEmail: string | null;
  expiresAt: string;
  purgeAt: string;
  daysRemaining: number;
  inWarningWindow: boolean;
}

export interface CleanupPreviewResult {
  settings: RetentionSettings;
  storageBackend: "neon_object_storage" | "neon_postgres";
  stats: {
    totalInvitations: number;
    activePublished: number;
    inGracePeriod: number;
    eligibleForPurge: number;
    totalMediaAssets: number;
    totalMediaBytes: number;
    reclaimableMediaCount: number;
    reclaimableBytes: number;
  };
  candidates: CleanupCandidateItem[];
  gracePeriodInvitations: GracePeriodItem[];
}

export interface CleanupRunResult {
  expiredMarkedCount: number;
  warningsSentCount: number;
  purgedInvitationsCount: number;
  deletedMediaCount: number;
  freedBytes: number;
  errors: string[];
}

/**
 * Recursively scans any JSON value, array, or string to find referenced /api/media/<id> asset IDs.
 */
export function extractMediaIdsFromValue(
  value: unknown,
  target: Set<string> = new Set()
): Set<string> {
  if (!value) return target;

  if (typeof value === "string") {
    MEDIA_URL_REGEX.lastIndex = 0;
    let match: RegExpExecArray | null;
    while ((match = MEDIA_URL_REGEX.exec(value)) !== null) {
      if (match[1]) target.add(match[1]);
    }
    return target;
  }

  if (Array.isArray(value)) {
    for (const item of value) {
      extractMediaIdsFromValue(item, target);
    }
    return target;
  }

  if (typeof value === "object") {
    for (const v of Object.values(value as Record<string, unknown>)) {
      extractMediaIdsFromValue(v, target);
    }
  }

  return target;
}

/**
 * Evaluates whether an invitation is expired-beyond-grace-period or in warning window.
 */
export function evaluateInvitationRetention(params: {
  status: string;
  expiresAt: Date | null;
  updatedAt: Date;
  hasActivePaidOrder?: boolean;
  settings: RetentionSettings;
  now?: Date;
}): {
  state: "ACTIVE" | "GRACE" | "WARNING" | "PURGE_EXPIRED" | "PURGE_DRAFT";
  purgeAt: Date | null;
  daysOverdue: number;
  daysRemaining: number;
} {
  const now = params.now ?? new Date();
  const expiredGraceMs = Math.max(1, params.settings.expiredGraceDays) * DAY_MS;
  const draftGraceMs = Math.max(7, params.settings.draftGraceDays) * DAY_MS;
  const warningMs =
    Math.max(1, Math.min(params.settings.warningDaysBeforeDelete, params.settings.expiredGraceDays)) *
    DAY_MS;

  const isExpiredByDate =
    params.expiresAt !== null && params.expiresAt.getTime() < now.getTime();
  const isExpired = params.status === "EXPIRED" || isExpiredByDate;

  if (isExpired) {
    const anchor = params.expiresAt ?? params.updatedAt;
    const purgeAt = new Date(anchor.getTime() + expiredGraceMs);
    const diffMs = purgeAt.getTime() - now.getTime();

    if (diffMs <= 0) {
      return {
        state: "PURGE_EXPIRED",
        purgeAt,
        daysOverdue: Math.max(0, Math.floor((now.getTime() - anchor.getTime()) / DAY_MS)),
        daysRemaining: 0,
      };
    }

    const daysRemaining = Math.ceil(diffMs / DAY_MS);
    return {
      state: diffMs <= warningMs ? "WARNING" : "GRACE",
      purgeAt,
      daysOverdue: Math.max(0, Math.floor((now.getTime() - anchor.getTime()) / DAY_MS)),
      daysRemaining,
    };
  }

  if (
    params.settings.cleanupAbandonedDrafts &&
    params.status === "DRAFT" &&
    !params.hasActivePaidOrder
  ) {
    const purgeAt = new Date(params.updatedAt.getTime() + draftGraceMs);
    const diffMs = purgeAt.getTime() - now.getTime();
    if (diffMs <= 0) {
      return {
        state: "PURGE_DRAFT",
        purgeAt,
        daysOverdue: Math.max(
          0,
          Math.floor((now.getTime() - params.updatedAt.getTime()) / DAY_MS)
        ),
        daysRemaining: 0,
      };
    }
  }

  return {
    state: "ACTIVE",
    purgeAt: null,
    daysOverdue: 0,
    daysRemaining: 0,
  };
}

export async function getRetentionSettings(): Promise<RetentionSettings> {
  if (!process.env.DATABASE_URL) {
    return DEFAULT_RETENTION_SETTINGS;
  }
  try {
    const row = await db.siteContent.findUnique({
      where: { key: RETENTION_SETTINGS_KEY },
    });
    if (!row?.content) return DEFAULT_RETENTION_SETTINGS;
    const stored = row.content as Partial<RetentionSettings>;
    return {
      autoCleanupEnabled:
        typeof stored.autoCleanupEnabled === "boolean"
          ? stored.autoCleanupEnabled
          : DEFAULT_RETENTION_SETTINGS.autoCleanupEnabled,
      expiredGraceDays:
        typeof stored.expiredGraceDays === "number" && stored.expiredGraceDays >= 1
          ? Math.min(365, Math.floor(stored.expiredGraceDays))
          : DEFAULT_RETENTION_SETTINGS.expiredGraceDays,
      cleanupAbandonedDrafts:
        typeof stored.cleanupAbandonedDrafts === "boolean"
          ? stored.cleanupAbandonedDrafts
          : DEFAULT_RETENTION_SETTINGS.cleanupAbandonedDrafts,
      draftGraceDays:
        typeof stored.draftGraceDays === "number" && stored.draftGraceDays >= 7
          ? Math.min(365, Math.floor(stored.draftGraceDays))
          : DEFAULT_RETENTION_SETTINGS.draftGraceDays,
      warningDaysBeforeDelete:
        typeof stored.warningDaysBeforeDelete === "number" &&
        stored.warningDaysBeforeDelete >= 1
          ? Math.min(30, Math.floor(stored.warningDaysBeforeDelete))
          : DEFAULT_RETENTION_SETTINGS.warningDaysBeforeDelete,
    };
  } catch {
    return DEFAULT_RETENTION_SETTINGS;
  }
}

export async function saveRetentionSettings(
  next: RetentionSettings
): Promise<RetentionSettings> {
  const sanitized: RetentionSettings = {
    autoCleanupEnabled: Boolean(next.autoCleanupEnabled),
    expiredGraceDays: Math.min(365, Math.max(1, Math.floor(next.expiredGraceDays))),
    cleanupAbandonedDrafts: Boolean(next.cleanupAbandonedDrafts),
    draftGraceDays: Math.min(365, Math.max(7, Math.floor(next.draftGraceDays))),
    warningDaysBeforeDelete: Math.min(
      30,
      Math.max(1, Math.floor(next.warningDaysBeforeDelete))
    ),
  };

  await db.siteContent.upsert({
    where: { key: RETENTION_SETTINGS_KEY },
    update: { content: sanitized as unknown as object },
    create: {
      key: RETENTION_SETTINGS_KEY,
      content: sanitized as unknown as object,
    },
  });

  return sanitized;
}

/**
 * Computes all media asset IDs that MUST NEVER be deleted because they are referenced
 * by payments (proofs), site settings (QRIS), categories, templates, or non-purged invitations.
 */
export async function collectGlobalProtectedMediaIds(
  purgingInvitationIds: Set<string> = new Set()
): Promise<Set<string>> {
  const protectedIds = new Set<string>();

  const [payments, siteContents, categories, templates, otherInvitations] =
    await Promise.all([
      db.payment.findMany({ select: { rawResponse: true } }),
      db.siteContent.findMany({ select: { content: true } }),
      db.category.findMany({ select: { imageUrl: true } }),
      db.template.findMany({
        select: {
          thumbnailUrl: true,
          versions: {
            select: {
              designConfig: true,
              sections: {
                select: {
                  config: true,
                  fields: { select: { defaultValue: true } },
                },
              },
            },
          },
        },
      }),
      db.invitation.findMany({
        where: {
          id: { notIn: Array.from(purgingInvitationIds) },
          deletedAt: null,
        },
        select: {
          seoImageUrl: true,
          extraData: true,
          dataEntries: { select: { value: true } },
          assets: { select: { mediaAssetId: true } },
        },
      }),
    ]);

  for (const p of payments) extractMediaIdsFromValue(p.rawResponse, protectedIds);
  for (const sc of siteContents) extractMediaIdsFromValue(sc.content, protectedIds);
  for (const c of categories) extractMediaIdsFromValue(c.imageUrl, protectedIds);
  for (const t of templates) {
    extractMediaIdsFromValue(t.thumbnailUrl, protectedIds);
    for (const v of t.versions) {
      extractMediaIdsFromValue(v.designConfig, protectedIds);
      for (const s of v.sections) {
        extractMediaIdsFromValue(s.config, protectedIds);
        for (const f of s.fields) {
          extractMediaIdsFromValue(f.defaultValue, protectedIds);
        }
      }
    }
  }
  for (const inv of otherInvitations) {
    extractMediaIdsFromValue(inv.seoImageUrl, protectedIds);
    extractMediaIdsFromValue(inv.extraData, protectedIds);
    for (const d of inv.dataEntries) extractMediaIdsFromValue(d.value, protectedIds);
    for (const a of inv.assets) protectedIds.add(a.mediaAssetId);
  }

  return protectedIds;
}

export async function getCleanupPreview(
  overrideSettings?: RetentionSettings
): Promise<CleanupPreviewResult> {
  const settings = overrideSettings ?? (await getRetentionSettings());
  const now = new Date();

  const [invitations, mediaAssets] = await Promise.all([
    db.invitation.findMany({
      where: { deletedAt: null },
      include: {
        user: { select: { email: true } },
        dataEntries: { select: { value: true } },
        assets: { select: { mediaAssetId: true } },
        orderItems: {
          select: {
            order: { select: { status: true } },
          },
        },
      },
      orderBy: [{ expiresAt: "asc" }, { updatedAt: "asc" }],
    }),
    db.mediaAsset.findMany({
      where: { deletedAt: null },
      select: { id: true, sizeBytes: true },
    }),
  ]);

  const mediaSizeMap = new Map<string, number>();
  let totalMediaBytes = 0;
  for (const m of mediaAssets) {
    mediaSizeMap.set(m.id, m.sizeBytes);
    totalMediaBytes += m.sizeBytes;
  }

  const rawCandidates: Array<{
    inv: (typeof invitations)[number];
    reason: "EXPIRED" | "ABANDONED_DRAFT";
    daysOverdue: number;
    mediaIds: Set<string>;
  }> = [];
  const gracePeriodInvitations: GracePeriodItem[] = [];
  let activePublished = 0;

  for (const inv of invitations) {
    const hasActivePaidOrder = inv.orderItems.some(
      (oi) => oi.order.status === "PAID" || oi.order.status === "COMPLETED"
    );
    const evalRes = evaluateInvitationRetention({
      status: inv.status,
      expiresAt: inv.expiresAt,
      updatedAt: inv.updatedAt,
      hasActivePaidOrder,
      settings,
      now,
    });

    if (evalRes.state === "PURGE_EXPIRED" || evalRes.state === "PURGE_DRAFT") {
      const mediaIds = new Set<string>();
      extractMediaIdsFromValue(inv.seoImageUrl, mediaIds);
      extractMediaIdsFromValue(inv.extraData, mediaIds);
      for (const d of inv.dataEntries) extractMediaIdsFromValue(d.value, mediaIds);
      for (const a of inv.assets) mediaIds.add(a.mediaAssetId);

      rawCandidates.push({
        inv,
        reason: evalRes.state === "PURGE_EXPIRED" ? "EXPIRED" : "ABANDONED_DRAFT",
        daysOverdue: evalRes.daysOverdue,
        mediaIds,
      });
    } else if (evalRes.state === "GRACE" || evalRes.state === "WARNING") {
      if (evalRes.purgeAt) {
        gracePeriodInvitations.push({
          id: inv.id,
          title: inv.title,
          slug: inv.slug,
          ownerEmail: inv.user?.email ?? null,
          expiresAt: (inv.expiresAt ?? inv.updatedAt).toISOString(),
          purgeAt: evalRes.purgeAt.toISOString(),
          daysRemaining: evalRes.daysRemaining,
          inWarningWindow: evalRes.state === "WARNING",
        });
      }
    } else if (inv.status === "PUBLISHED") {
      activePublished += 1;
    }
  }

  const purgingIds = new Set(rawCandidates.map((c) => c.inv.id));
  const protectedIds = await collectGlobalProtectedMediaIds(purgingIds);

  const uniqueReclaimableIds = new Set<string>();
  const candidates: CleanupCandidateItem[] = rawCandidates.map((c) => {
    const deletable = Array.from(c.mediaIds).filter(
      (id) => !protectedIds.has(id) && mediaSizeMap.has(id)
    );
    let estBytes = 0;
    for (const id of deletable) {
      estBytes += mediaSizeMap.get(id) ?? 0;
      uniqueReclaimableIds.add(id);
    }
    return {
      id: c.inv.id,
      title: c.inv.title,
      slug: c.inv.slug,
      status: c.inv.status,
      ownerEmail: c.inv.user?.email ?? null,
      reason: c.reason,
      expiresAt: c.inv.expiresAt ? c.inv.expiresAt.toISOString() : null,
      updatedAt: c.inv.updatedAt.toISOString(),
      daysOverdue: c.daysOverdue,
      estimatedMediaCount: deletable.length,
      estimatedMediaBytes: estBytes,
      mediaIdsToDelete: deletable,
    };
  });

  let reclaimableBytes = 0;
  for (const id of uniqueReclaimableIds) {
    reclaimableBytes += mediaSizeMap.get(id) ?? 0;
  }

  return {
    settings,
    storageBackend: getActiveStorageBackend(),
    stats: {
      totalInvitations: invitations.length,
      activePublished,
      inGracePeriod: gracePeriodInvitations.length,
      eligibleForPurge: candidates.length,
      totalMediaAssets: mediaAssets.length,
      totalMediaBytes,
      reclaimableMediaCount: uniqueReclaimableIds.size,
      reclaimableBytes,
    },
    candidates,
    gracePeriodInvitations,
  };
}

export async function runRetentionCleanup(params: {
  actorId?: string | null;
  source: "admin" | "cron";
  invitationIds?: string[];
  sendWarnings?: boolean;
}): Promise<CleanupRunResult> {
  const settings = await getRetentionSettings();
  const now = new Date();
  const errors: string[] = [];

  // 1. Mark any PUBLISHED invitations past expiresAt as EXPIRED
  const expiredSync = await db.invitation.updateMany({
    where: {
      status: "PUBLISHED",
      deletedAt: null,
      expiresAt: { lt: now },
    },
    data: { status: "EXPIRED" },
  });

  const preview = await getCleanupPreview(settings);
  let warningsSentCount = 0;

  // 2. Send H-7 warning notifications (idempotent per invitation)
  if (params.sendWarnings !== false) {
    for (const item of preview.gracePeriodInvitations) {
      if (!item.inWarningWindow) continue;
      try {
        const inv = await db.invitation.findUnique({
          where: { id: item.id },
          select: { userId: true },
        });
        if (!inv) continue;

        const existingWarning = await db.notification.findFirst({
          where: {
            userId: inv.userId,
            type: "INVITATION_CLEANUP_WARNING",
            data: {
              path: ["invitationId"],
              equals: item.id,
            },
          },
          select: { id: true },
        });
        if (existingWarning) continue;

        const purgeLabel = new Date(item.purgeAt).toLocaleDateString("id-ID", {
          day: "numeric",
          month: "long",
          year: "numeric",
        });

        await createUserNotification({
          userId: inv.userId,
          type: "INVITATION_CLEANUP_WARNING",
          title: `Undangan "${item.title}" akan dibersihkan otomatis`,
          body: `Masa tenggang ${settings.expiredGraceDays} hari setelah kedaluwarsa hampir habis. Data & foto akan dihapus otomatis pada ${purgeLabel} (${item.daysRemaining} hari lagi). Perpanjang paket Anda untuk menyimpannya.`,
          data: { invitationId: item.id, purgeAt: item.purgeAt },
        });
        warningsSentCount += 1;
      } catch (err) {
        errors.push(`Gagal mengirim peringatan untuk ${item.slug}: ${String(err)}`);
      }
    }
  }

  // 3. Determine which eligible invitations to purge now
  const selectedIds = params.invitationIds
    ? new Set(params.invitationIds)
    : null;
  const targets = preview.candidates.filter((c) =>
    selectedIds ? selectedIds.has(c.id) : true
  );

  if (targets.length === 0) {
    return {
      expiredMarkedCount: expiredSync.count,
      warningsSentCount,
      purgedInvitationsCount: 0,
      deletedMediaCount: 0,
      freedBytes: 0,
      errors,
    };
  }

  // Recompute protected IDs against ONLY the actual selected targets
  const targetIdSet = new Set(targets.map((t) => t.id));
  const protectedIds = await collectGlobalProtectedMediaIds(targetIdSet);

  const uniqueMediaIdsToPurge = new Set<string>();
  for (const t of targets) {
    for (const mid of t.mediaIdsToDelete) {
      if (!protectedIds.has(mid)) {
        uniqueMediaIdsToPurge.add(mid);
      }
    }
  }

  // 4. Hard-delete invitation records & child content (Order/Payment untouched via onDelete: SetNull)
  let purgedInvitationsCount = 0;
  for (const target of targets) {
    try {
      await db.$transaction(async (tx) => {
        await tx.invitationData.deleteMany({ where: { invitationId: target.id } });
        await tx.invitationSection.deleteMany({ where: { invitationId: target.id } });
        await tx.invitationGuest.deleteMany({ where: { invitationId: target.id } });
        await tx.invitationRSVP.deleteMany({ where: { invitationId: target.id } });
        await tx.invitationMessage.deleteMany({ where: { invitationId: target.id } });
        await tx.invitationVersion.deleteMany({ where: { invitationId: target.id } });
        await tx.invitationAsset.deleteMany({ where: { invitationId: target.id } });
        await tx.invitation.delete({ where: { id: target.id } });
      });
      purgedInvitationsCount += 1;
    } catch (err) {
      errors.push(`Gagal menghapus undangan "${target.title}": ${String(err)}`);
    }
  }

  // 5. Delete unreferenced MediaAsset payloads from Object Storage + Postgres
  let deletedMediaCount = 0;
  let freedBytes = 0;
  const objectStorageReady = isObjectStorageConfigured();

  if (uniqueMediaIdsToPurge.size > 0) {
    const assetsToClean = await db.mediaAsset.findMany({
      where: {
        id: { in: Array.from(uniqueMediaIdsToPurge) },
        deletedAt: null,
      },
      select: { id: true, storageKey: true, sizeBytes: true },
    });

    for (const asset of assetsToClean) {
      try {
        if (isObjectStorageKey(asset.storageKey) && objectStorageReady) {
          await deleteObjectFromStorage(asset.storageKey);
        }
        await db.mediaAsset.update({
          where: { id: asset.id },
          data: {
            deletedAt: now,
            data: null,
          },
        });
        deletedMediaCount += 1;
        freedBytes += asset.sizeBytes;
      } catch (err) {
        errors.push(`Gagal menghapus media ${asset.id}: ${String(err)}`);
      }
    }
  }

  await recordAuditLog({
    actorId: params.actorId ?? null,
    action: "RETENTION_CLEANUP_RUN",
    entityType: "System",
    entityId: params.source,
    metadata: {
      source: params.source,
      expiredMarkedCount: expiredSync.count,
      warningsSentCount,
      purgedInvitationsCount,
      deletedMediaCount,
      freedBytes,
      errorCount: errors.length,
    },
  });

  return {
    expiredMarkedCount: expiredSync.count,
    warningsSentCount,
    purgedInvitationsCount,
    deletedMediaCount,
    freedBytes,
    errors,
  };
}
