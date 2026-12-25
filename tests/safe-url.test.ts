import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { isSafeProofImageUrl, sanitizeRedirectPath } from "../src/lib/safe-url";

describe("Safe URL & Redirect Validation", () => {
  it("allows strictly internal relative paths and blocks open redirects", () => {
    assert.equal(sanitizeRedirectPath("/dashboard"), "/dashboard");
    assert.equal(
      sanitizeRedirectPath("/studio?id=abc123&tab=theme"),
      "/studio?id=abc123&tab=theme"
    );
    assert.equal(sanitizeRedirectPath("https://evil.com"), "/dashboard");
    assert.equal(sanitizeRedirectPath("http://evil.com/phish"), "/dashboard");
    assert.equal(sanitizeRedirectPath("//evil.com"), "/dashboard");
    assert.equal(sanitizeRedirectPath("/\\evil.com"), "/dashboard");
    assert.equal(sanitizeRedirectPath("javascript:alert(1)"), "/dashboard");
    assert.equal(sanitizeRedirectPath(null, "/admin"), "/admin");
  });

  it("allows only YUMNA uploaded media paths for payment proofs", () => {
    assert.equal(isSafeProofImageUrl("/api/media/ma_abc123-XYZ"), true);
    assert.equal(isSafeProofImageUrl("https://evil.com/fake.png"), false);
    assert.equal(isSafeProofImageUrl("javascript:alert(1)"), false);
    assert.equal(isSafeProofImageUrl("data:image/png;base64,abc"), false);
    assert.equal(isSafeProofImageUrl("/api/media/../../etc/passwd"), false);
    assert.equal(isSafeProofImageUrl(""), false);
  });
});
