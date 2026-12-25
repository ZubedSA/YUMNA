import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  DAY_MS,
  DEFAULT_RETENTION_SETTINGS,
  evaluateInvitationRetention,
  extractMediaIdsFromValue,
} from "../src/modules/invitations/retention";

describe("Retention & Cleanup Rules", () => {
  it("extracts unique media asset IDs recursively from nested JSON values", () => {
    const payload = {
      cover: "/api/media/cm123abc",
      duplicate: "https://yumna.id/api/media/cm123abc?download=1",
      nested: {
        gallery: [
          { url: "/api/media/photo_01" },
          { url: "/api/media/photo-02" },
          { url: "/images/templates/static.jpg" },
        ],
        empty: null,
        count: 3,
      },
      extraText: "Lihat bukti di /api/media/proof_99 dan /api/media/photo_01",
    };

    const ids = extractMediaIdsFromValue(payload);
    assert.deepEqual(
      Array.from(ids).sort(),
      ["cm123abc", "photo-02", "photo_01", "proof_99"].sort()
    );
  });

  it("ignores empty or non-matching values when extracting media IDs", () => {
    assert.equal(extractMediaIdsFromValue(null).size, 0);
    assert.equal(extractMediaIdsFromValue(undefined).size, 0);
    assert.equal(extractMediaIdsFromValue(42).size, 0);
    assert.equal(
      extractMediaIdsFromValue({ url: "https://example.com/photo.jpg" }).size,
      0
    );
  });

  it("keeps active published invitations untouched", () => {
    const now = new Date("2026-12-24T00:00:00.000Z");
    const futureExpiry = new Date(now.getTime() + 15 * DAY_MS);

    const res = evaluateInvitationRetention({
      status: "PUBLISHED",
      expiresAt: futureExpiry,
      updatedAt: now,
      settings: DEFAULT_RETENTION_SETTINGS,
      now,
    });

    assert.equal(res.state, "ACTIVE");
    assert.equal(res.purgeAt, null);
  });

  it("places expired invitations in GRACE period before H-7 warning window", () => {
    const now = new Date("2026-12-24T00:00:00.000Z");
    const expiresAt = new Date(now.getTime() - 10 * DAY_MS);

    const res = evaluateInvitationRetention({
      status: "EXPIRED",
      expiresAt,
      updatedAt: expiresAt,
      settings: DEFAULT_RETENTION_SETTINGS,
      now,
    });

    assert.equal(res.state, "GRACE");
    assert.equal(res.daysOverdue, 10);
    assert.equal(res.daysRemaining, 20);
    assert.equal(
      res.purgeAt?.toISOString(),
      new Date(expiresAt.getTime() + 30 * DAY_MS).toISOString()
    );
  });

  it("flags invitations inside H-7 warning window before deletion", () => {
    const now = new Date("2026-12-24T00:00:00.000Z");
    const expiresAt = new Date(now.getTime() - 25 * DAY_MS);

    const res = evaluateInvitationRetention({
      status: "PUBLISHED",
      expiresAt,
      updatedAt: expiresAt,
      settings: DEFAULT_RETENTION_SETTINGS,
      now,
    });

    assert.equal(res.state, "WARNING");
    assert.equal(res.daysRemaining, 5);
  });

  it("marks invitations expired >= 30 days as PURGE_EXPIRED", () => {
    const now = new Date("2026-12-24T00:00:00.000Z");
    const exactly30 = new Date(now.getTime() - 30 * DAY_MS);
    const overdue45 = new Date(now.getTime() - 45 * DAY_MS);

    const res30 = evaluateInvitationRetention({
      status: "EXPIRED",
      expiresAt: exactly30,
      updatedAt: exactly30,
      settings: DEFAULT_RETENTION_SETTINGS,
      now,
    });
    assert.equal(res30.state, "PURGE_EXPIRED");
    assert.equal(res30.daysRemaining, 0);

    const res45 = evaluateInvitationRetention({
      status: "EXPIRED",
      expiresAt: overdue45,
      updatedAt: overdue45,
      settings: DEFAULT_RETENTION_SETTINGS,
      now,
    });
    assert.equal(res45.state, "PURGE_EXPIRED");
    assert.equal(res45.daysOverdue, 45);
  });

  it("falls back to updatedAt when status is EXPIRED and expiresAt is null", () => {
    const now = new Date("2026-12-24T00:00:00.000Z");
    const oldUpdate = new Date(now.getTime() - 35 * DAY_MS);

    const res = evaluateInvitationRetention({
      status: "EXPIRED",
      expiresAt: null,
      updatedAt: oldUpdate,
      settings: DEFAULT_RETENTION_SETTINGS,
      now,
    });

    assert.equal(res.state, "PURGE_EXPIRED");
    assert.equal(res.daysOverdue, 35);
  });

  it("respects cleanupAbandonedDrafts toggle and protects drafts with paid orders", () => {
    const now = new Date("2026-12-24T00:00:00.000Z");
    const oldDraftDate = new Date(now.getTime() - 90 * DAY_MS);

    // Toggle OFF (default)
    const keptByDefault = evaluateInvitationRetention({
      status: "DRAFT",
      expiresAt: null,
      updatedAt: oldDraftDate,
      hasActivePaidOrder: false,
      settings: DEFAULT_RETENTION_SETTINGS,
      now,
    });
    assert.equal(keptByDefault.state, "ACTIVE");

    // Toggle ON, unpaid draft
    const purgeUnpaidDraft = evaluateInvitationRetention({
      status: "DRAFT",
      expiresAt: null,
      updatedAt: oldDraftDate,
      hasActivePaidOrder: false,
      settings: {
        ...DEFAULT_RETENTION_SETTINGS,
        cleanupAbandonedDrafts: true,
        draftGraceDays: 60,
      },
      now,
    });
    assert.equal(purgeUnpaidDraft.state, "PURGE_DRAFT");
    assert.equal(purgeUnpaidDraft.daysOverdue, 90);

    // Toggle ON, paid draft protected
    const protectedPaidDraft = evaluateInvitationRetention({
      status: "DRAFT",
      expiresAt: null,
      updatedAt: oldDraftDate,
      hasActivePaidOrder: true,
      settings: {
        ...DEFAULT_RETENTION_SETTINGS,
        cleanupAbandonedDrafts: true,
        draftGraceDays: 60,
      },
      now,
    });
    assert.equal(protectedPaidDraft.state, "ACTIVE");
  });
});
