import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { checkRateLimit, sanitizePlainText } from "../src/lib/security";

describe("Security Helpers (Sanitization & Rate Limiting)", () => {
  it("strips HTML/script tags and normalizes whitespace", () => {
    const dirty = '  <script>alert("xss")</script>Halo   <b>Subaidi</b>!  ';
    assert.equal(sanitizePlainText(dirty), 'alert("xss")Halo Subaidi!');
  });

  it("enforces sliding window rate limits per key", () => {
    const key = `test-rsvp-${Date.now()}`;
    assert.equal(checkRateLimit(key, 3, 60_000), true);
    assert.equal(checkRateLimit(key, 3, 60_000), true);
    assert.equal(checkRateLimit(key, 3, 60_000), true);
    assert.equal(checkRateLimit(key, 3, 60_000), false);
  });
});
