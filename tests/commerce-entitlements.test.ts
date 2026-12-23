import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  computeActiveExpiry,
  evaluatePublishPermission,
  resolveEntitlementsFromSnapshot,
} from "../src/modules/commerce/entitlements";

describe("Package Entitlements & Publish Gate", () => {
  it("resolves Basic, Premium, and Exclusive entitlements from packageSnapshot", () => {
    const basic = resolveEntitlementsFromSnapshot({
      name: "Basic",
      slug: "basic",
      activeDays: 90,
      maxPhotos: 6,
      maxVideos: 0,
      features: [
        { featureKey: "music", isEnabled: false },
        { featureKey: "digital_gift", isEnabled: false },
        { featureKey: "video", isEnabled: false },
      ],
    });
    assert.equal(basic.packageSlug, "basic");
    assert.equal(basic.activeDays, 90);
    assert.equal(basic.maxPhotos, 6);
    assert.equal(basic.maxVideos, 0);
    assert.equal(basic.allowMusic, false);
    assert.equal(basic.allowDigitalGift, false);
    assert.equal(basic.allowVideo, false);

    const premium = resolveEntitlementsFromSnapshot({
      name: "Premium",
      slug: "premium",
      activeDays: 180,
      maxPhotos: 15,
      maxVideos: 1,
      features: [
        { featureKey: "music", isEnabled: true },
        { featureKey: "digital_gift", isEnabled: true },
        { featureKey: "video", isEnabled: true },
      ],
    });
    assert.equal(premium.packageSlug, "premium");
    assert.equal(premium.maxPhotos, 15);
    assert.equal(premium.allowMusic, true);
    assert.equal(premium.allowDigitalGift, true);
    assert.equal(premium.allowVideo, true);

    const exclusive = resolveEntitlementsFromSnapshot({
      name: "Exclusive",
      slug: "exclusive",
    });
    assert.equal(exclusive.activeDays, 365);
    assert.equal(exclusive.maxPhotos, 30);
    assert.equal(exclusive.maxVideos, 3);
    assert.equal(exclusive.allowMusic, true);
    assert.equal(exclusive.allowDigitalGift, true);
    assert.equal(exclusive.allowVideo, true);
  });

  it("computes expiry accurately from paidAt + activeDays", () => {
    const paidAt = new Date("2026-12-01T00:00:00.000Z");
    const expiry = computeActiveExpiry(paidAt, 90, null);
    assert.equal(expiry.toISOString(), "2027-03-01T00:00:00.000Z");

    const extended = new Date("2027-06-01T00:00:00.000Z");
    const kept = computeActiveExpiry(paidAt, 90, extended);
    assert.equal(kept.toISOString(), extended.toISOString());
  });

  it("blocks unpaid and expired customers on publish while allowing paid customers and admins", () => {
    const now = new Date("2026-12-24T00:00:00.000Z");
    const future = new Date("2027-03-24T00:00:00.000Z");

    const unpaid = evaluatePublishPermission({
      role: "CUSTOMER",
      hasPaidOrder: false,
      isPaidActive: false,
      hasPendingOrder: false,
      now,
    });
    assert.equal(unpaid.allowed, false);
    if (!unpaid.allowed) {
      assert.equal(unpaid.code, "PAYMENT_REQUIRED");
    }

    const pending = evaluatePublishPermission({
      role: "CUSTOMER",
      hasPaidOrder: false,
      isPaidActive: false,
      hasPendingOrder: true,
      now,
    });
    assert.equal(pending.allowed, false);
    if (!pending.allowed) {
      assert.equal(pending.code, "PAYMENT_REQUIRED");
      assert.ok(pending.error.includes("menunggu verifikasi"));
    }

    const expired = evaluatePublishPermission({
      role: "CUSTOMER",
      hasPaidOrder: true,
      isPaidActive: false,
      computedExpiresAt: new Date("2026-12-01T00:00:00.000Z"),
      now,
    });
    assert.equal(expired.allowed, false);
    if (!expired.allowed) {
      assert.equal(expired.code, "PACKAGE_EXPIRED");
    }

    const paid = evaluatePublishPermission({
      role: "CUSTOMER",
      hasPaidOrder: true,
      isPaidActive: true,
      computedExpiresAt: future,
      now,
    });
    assert.equal(paid.allowed, true);
    if (paid.allowed) {
      assert.equal(paid.expiresAt.toISOString(), future.toISOString());
    }

    const admin = evaluatePublishPermission({
      role: "ADMIN",
      hasPaidOrder: false,
      isPaidActive: false,
      now,
    });
    assert.equal(admin.allowed, true);
  });
});
