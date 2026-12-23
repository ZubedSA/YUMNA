import { db } from "@/lib/db";

export interface PackageEntitlements {
  packageName: string;
  packageSlug: string;
  activeDays: number;
  maxPhotos: number;
  maxVideos: number;
  allowMusic: boolean;
  allowDigitalGift: boolean;
  allowVideo: boolean;
}

export interface PackageSnapshotShape {
  name?: unknown;
  slug?: unknown;
  activeDays?: unknown;
  maxPhotos?: unknown;
  maxVideos?: unknown;
  features?: Array<{
    featureKey?: string;
    isEnabled?: boolean;
  }>;
}

export interface InvitationPackageInfo {
  hasPaidOrder: boolean;
  isPaidActive: boolean;
  hasPendingOrder: boolean;
  orderNumber: string | null;
  paidAt: string | null;
  expiresAt: string | null;
  entitlements: PackageEntitlements | null;
}

const DAY_MS = 24 * 60 * 60 * 1000;

export function resolveEntitlementsFromSnapshot(
  rawSnapshot: unknown
): PackageEntitlements {
  const snapshot = (rawSnapshot && typeof rawSnapshot === "object"
    ? rawSnapshot
    : {}) as PackageSnapshotShape;

  const packageSlug =
    typeof snapshot.slug === "string" && snapshot.slug.trim()
      ? snapshot.slug.trim().toLowerCase()
      : "basic";

  const packageName =
    typeof snapshot.name === "string" && snapshot.name.trim()
      ? snapshot.name.trim()
      : packageSlug.charAt(0).toUpperCase() + packageSlug.slice(1);

  const activeDays =
    typeof snapshot.activeDays === "number" && snapshot.activeDays > 0
      ? Math.floor(snapshot.activeDays)
      : packageSlug === "exclusive"
        ? 365
        : packageSlug === "premium"
          ? 180
          : 90;

  const maxPhotos =
    typeof snapshot.maxPhotos === "number" && snapshot.maxPhotos > 0
      ? Math.floor(snapshot.maxPhotos)
      : packageSlug === "exclusive"
        ? 30
        : packageSlug === "premium"
          ? 15
          : 6;

  const maxVideos =
    typeof snapshot.maxVideos === "number" && snapshot.maxVideos >= 0
      ? Math.floor(snapshot.maxVideos)
      : packageSlug === "exclusive"
        ? 3
        : packageSlug === "premium"
          ? 1
          : 0;

  const featureMap = new Map<string, boolean>();
  if (Array.isArray(snapshot.features)) {
    for (const feat of snapshot.features) {
      if (feat && typeof feat.featureKey === "string") {
        featureMap.set(feat.featureKey, Boolean(feat.isEnabled));
      }
    }
  }

  const isHigherTier = packageSlug === "premium" || packageSlug === "exclusive";

  return {
    packageName,
    packageSlug,
    activeDays,
    maxPhotos,
    maxVideos,
    allowMusic: featureMap.has("music")
      ? Boolean(featureMap.get("music"))
      : isHigherTier,
    allowDigitalGift: featureMap.has("digital_gift")
      ? Boolean(featureMap.get("digital_gift"))
      : isHigherTier,
    allowVideo: featureMap.has("video")
      ? Boolean(featureMap.get("video")) && maxVideos > 0
      : maxVideos > 0,
  };
}

export function computeActiveExpiry(
  paidAt: Date,
  activeDays: number,
  invitationExpiresAt?: Date | null
): Date {
  const computed = new Date(paidAt.getTime() + activeDays * DAY_MS);
  if (invitationExpiresAt && invitationExpiresAt.getTime() > computed.getTime()) {
    return invitationExpiresAt;
  }
  return computed;
}

export type PublishPermissionResult =
  | { allowed: true; expiresAt: Date }
  | {
      allowed: false;
      code: "PAYMENT_REQUIRED" | "PACKAGE_EXPIRED";
      error: string;
    };

export function evaluatePublishPermission(params: {
  role?: string | null;
  hasPaidOrder: boolean;
  isPaidActive: boolean;
  hasPendingOrder?: boolean;
  computedExpiresAt?: Date | null;
  now?: Date;
}): PublishPermissionResult {
  const now = params.now ?? new Date();

  if (params.role === "ADMIN") {
    return {
      allowed: true,
      expiresAt:
        params.computedExpiresAt && params.computedExpiresAt > now
          ? params.computedExpiresAt
          : new Date(now.getTime() + 90 * DAY_MS),
    };
  }

  if (!params.hasPaidOrder) {
    return {
      allowed: false,
      code: "PAYMENT_REQUIRED",
      error: params.hasPendingOrder
        ? "Pembayaran paket Anda sedang menunggu verifikasi admin. Undangan dapat diterbitkan setelah pembayaran disetujui."
        : "Silakan pilih dan selesaikan pembayaran paket (Basic / Premium / Exclusive) terlebih dahulu sebelum menerbitkan undangan.",
    };
  }

  if (!params.isPaidActive || !params.computedExpiresAt) {
    return {
      allowed: false,
      code: "PACKAGE_EXPIRED",
      error:
        "Masa aktif paket untuk undangan ini telah berakhir. Silakan perpanjang paket melalui halaman Checkout untuk menerbitkan kembali.",
    };
  }

  return {
    allowed: true,
    expiresAt: params.computedExpiresAt,
  };
}

export async function getInvitationEntitlements(
  invitationId: string,
  now = new Date()
): Promise<InvitationPackageInfo> {
  const orderItems = await db.orderItem.findMany({
    where: {
      invitationId,
      order: {
        status: { in: ["PAID", "COMPLETED", "PROCESSING", "PENDING_PAYMENT"] },
      },
    },
    include: {
      order: {
        select: {
          orderNumber: true,
          status: true,
          paidAt: true,
          createdAt: true,
        },
      },
      invitation: {
        select: {
          expiresAt: true,
        },
      },
    },
    orderBy: [{ order: { createdAt: "desc" } }],
  });

  const paidItem = orderItems.find(
    (item) => item.order.status === "PAID" || item.order.status === "COMPLETED"
  );
  const hasPendingOrder = orderItems.some(
    (item) =>
      item.order.status === "PENDING_PAYMENT" ||
      item.order.status === "PROCESSING"
  );

  if (!paidItem) {
    return {
      hasPaidOrder: false,
      isPaidActive: false,
      hasPendingOrder,
      orderNumber: null,
      paidAt: null,
      expiresAt: null,
      entitlements: null,
    };
  }

  const entitlements = resolveEntitlementsFromSnapshot(paidItem.packageSnapshot);
  const paidAt = paidItem.order.paidAt ?? paidItem.order.createdAt;
  const expiresAt = computeActiveExpiry(
    paidAt,
    entitlements.activeDays,
    paidItem.invitation?.expiresAt
  );
  const isPaidActive = expiresAt.getTime() > now.getTime();

  return {
    hasPaidOrder: true,
    isPaidActive,
    hasPendingOrder,
    orderNumber: paidItem.order.orderNumber,
    paidAt: paidAt.toISOString(),
    expiresAt: expiresAt.toISOString(),
    entitlements,
  };
}

export async function getInvitationsPackageStatusMap(
  invitationIds: string[],
  now = new Date()
): Promise<Map<string, InvitationPackageInfo>> {
  const map = new Map<string, InvitationPackageInfo>();
  if (invitationIds.length === 0) return map;

  const orderItems = await db.orderItem.findMany({
    where: {
      invitationId: { in: invitationIds },
      order: {
        status: { in: ["PAID", "COMPLETED", "PROCESSING", "PENDING_PAYMENT"] },
      },
    },
    include: {
      order: {
        select: {
          orderNumber: true,
          status: true,
          paidAt: true,
          createdAt: true,
        },
      },
      invitation: {
        select: {
          expiresAt: true,
        },
      },
    },
    orderBy: [{ order: { createdAt: "desc" } }],
  });

  const grouped = new Map<string, typeof orderItems>();
  for (const item of orderItems) {
    if (!item.invitationId) continue;
    const list = grouped.get(item.invitationId) ?? [];
    list.push(item);
    grouped.set(item.invitationId, list);
  }

  for (const id of invitationIds) {
    const items = grouped.get(id) ?? [];
    const paidItem = items.find(
      (item) => item.order.status === "PAID" || item.order.status === "COMPLETED"
    );
    const hasPendingOrder = items.some(
      (item) =>
        item.order.status === "PENDING_PAYMENT" ||
        item.order.status === "PROCESSING"
    );

    if (!paidItem) {
      map.set(id, {
        hasPaidOrder: false,
        isPaidActive: false,
        hasPendingOrder,
        orderNumber: null,
        paidAt: null,
        expiresAt: null,
        entitlements: null,
      });
      continue;
    }

    const entitlements = resolveEntitlementsFromSnapshot(
      paidItem.packageSnapshot
    );
    const paidAt = paidItem.order.paidAt ?? paidItem.order.createdAt;
    const expiresAt = computeActiveExpiry(
      paidAt,
      entitlements.activeDays,
      paidItem.invitation?.expiresAt
    );

    map.set(id, {
      hasPaidOrder: true,
      isPaidActive: expiresAt.getTime() > now.getTime(),
      hasPendingOrder,
      orderNumber: paidItem.order.orderNumber,
      paidAt: paidAt.toISOString(),
      expiresAt: expiresAt.toISOString(),
      entitlements,
    });
  }

  return map;
}
