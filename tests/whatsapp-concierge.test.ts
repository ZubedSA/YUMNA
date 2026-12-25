import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  DEFAULT_WHATSAPP_CONCIERGE_SETTINGS,
  buildWhatsappOrderMessage,
  buildWhatsappOrderUrl,
  normalizeWhatsappNumber,
} from "../src/modules/commerce/whatsapp-concierge";

describe("WhatsApp Terima Beres Concierge", () => {
  it("normalizes Indonesian phone numbers to wa.me international format", () => {
    assert.equal(normalizeWhatsappNumber("081717594886"), "6281717594886");
    assert.equal(normalizeWhatsappNumber("+62 817-1759-4886"), "6281717594886");
    assert.equal(normalizeWhatsappNumber("6281717594886"), "6281717594886");
    assert.equal(normalizeWhatsappNumber("81717594886"), "6281717594886");
  });

  it("uses 081717594886 as default admin WhatsApp number", () => {
    assert.equal(DEFAULT_WHATSAPP_CONCIERGE_SETTINGS.whatsappNumber, "081717594886");
    assert.equal(DEFAULT_WHATSAPP_CONCIERGE_SETTINGS.enabled, true);
  });

  it("builds a complete pre-filled WhatsApp order message and URL", () => {
    const msg = buildWhatsappOrderMessage({
      templateName: "Aurelia Obsidian Couture",
      categoryName: "Pernikahan",
      packageName: "Premium",
      packagePrice: 149000,
      packageActiveDays: 180,
      demoUrl: "https://yumna.id/templates/aurelia-obsidian/demo",
      clientName: "Rina & Budi",
      eventDate: "24 Oktober 2027",
      notes: "Nuansa krem emas",
    });

    assert.ok(msg.includes("Aurelia Obsidian Couture"));
    assert.ok(msg.includes("Pernikahan"));
    assert.ok(msg.includes("Premium"));
    assert.ok(msg.includes("180 hari aktif"));
    assert.ok(msg.includes("Rina & Budi"));
    assert.ok(msg.includes("24 Oktober 2027"));
    assert.ok(msg.includes("Nuansa krem emas"));

    const url = buildWhatsappOrderUrl(DEFAULT_WHATSAPP_CONCIERGE_SETTINGS, {
      templateName: "Aurelia Obsidian Couture",
      categoryName: "Pernikahan",
      basePrice: 99000,
    });
    assert.ok(url.startsWith("https://wa.me/6281717594886?text="));
    const decoded = decodeURIComponent(url.split("?text=")[1]);
    assert.ok(decoded.includes("Aurelia Obsidian Couture"));
    assert.ok(decoded.includes("Mulai"));
  });
});
