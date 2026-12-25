import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  buildObjectStorageKey,
  buildPostgresFallbackKey,
  getActiveStorageBackend,
  getObjectStorageConfig,
  isObjectStorageConfigured,
  isObjectStorageKey,
} from "../src/lib/storage";

describe("Neon Object Storage Configuration & Keys", () => {
  it("falls back to neon_postgres when any required S3 env var is missing", () => {
    const partialEnv: Record<string, string | undefined> = {
      AWS_ENDPOINT_URL_S3: "https://br-123.storage.ap-southeast-1.aws.neon.tech",
      AWS_REGION: "ap-southeast-1",
      AWS_ACCESS_KEY_ID: "nak_test_123",
      // missing AWS_SECRET_ACCESS_KEY and bucket
    };

    assert.equal(getObjectStorageConfig(partialEnv), null);
    assert.equal(isObjectStorageConfigured(partialEnv), false);
    assert.equal(getActiveStorageBackend(partialEnv), "neon_postgres");
  });

  it("activates neon_object_storage when all required env vars are present", () => {
    const fullEnv: Record<string, string | undefined> = {
      AWS_ENDPOINT_URL_S3: "https://br-123.storage.ap-southeast-1.aws.neon.tech",
      AWS_REGION: "ap-southeast-1",
      AWS_ACCESS_KEY_ID: "nak_live_abc",
      AWS_SECRET_ACCESS_KEY: "secret_xyz",
      NEON_STORAGE_BUCKET: "yumna-media",
    };

    const config = getObjectStorageConfig(fullEnv);
    assert.ok(config);
    assert.equal(config.bucket, "yumna-media");
    assert.equal(isObjectStorageConfigured(fullEnv), true);
    assert.equal(getActiveStorageBackend(fullEnv), "neon_object_storage");

    // Also supports S3_BUCKET fallback name
    const altEnv: Record<string, string | undefined> = {
      ...fullEnv,
      NEON_STORAGE_BUCKET: "",
      S3_BUCKET: "alt-bucket",
    };
    assert.equal(getObjectStorageConfig(altEnv)?.bucket, "alt-bucket");
  });

  it("builds unambiguous storage keys for Object Storage vs legacy Postgres fallback", () => {
    const s3Key = buildObjectStorageKey("user_1", "ma_abc", "foto-cover.jpg");
    const pgKey = buildPostgresFallbackKey("user_1", "ma_abc", "foto-cover.jpg");

    assert.equal(s3Key, "uploads/user_1/ma_abc-foto-cover.jpg");
    assert.equal(pgKey, "neon/user_1/ma_abc-foto-cover.jpg");
    assert.equal(isObjectStorageKey(s3Key), true);
    assert.equal(isObjectStorageKey(pgKey), false);
  });
});
