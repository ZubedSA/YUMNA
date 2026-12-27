import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { TEMPLATE_VERSION_PRESETS } from "../src/modules/templates/presets";

describe("All 27 Template Quality & Authenticity Standards", () => {
  it("contains all 27 templates with unique section keys and valid luxury flow", () => {
    assert.equal(TEMPLATE_VERSION_PRESETS.length, 27);

    const requiredComponents = [
      "cover",
      "opening_quote",
      "countdown",
      "event_details",
      "location",
      "gallery",
      "custom_video",
      "rsvp",
      "guestbook",
      "digital_gift",
      "closing",
    ];

    for (const tpl of TEMPLATE_VERSION_PRESETS) {
      const keys = tpl.sections.map((s) => s.sectionKey);
      assert.equal(
        new Set(keys).size,
        keys.length,
        `Duplicate sectionKey found in ${tpl.templateSlug}`
      );

      const components = new Set(tpl.sections.map((s) => s.componentKey));
      for (const req of requiredComponents) {
        assert.ok(
          components.has(req as typeof tpl.sections[number]["componentKey"]),
          `${tpl.templateSlug} (${tpl.categorySlug}) is missing component "${req}"`
        );
      }

      assert.equal(tpl.sections[0].componentKey, "cover");
      assert.equal(
        tpl.sections[tpl.sections.length - 1].componentKey,
        "closing"
      );

      // Pengajian digital gift stays respectfully hidden by default
      if (tpl.categorySlug === "pengajian") {
        const gift = tpl.sections.find((s) => s.componentKey === "digital_gift");
        assert.equal(
          gift?.isDefaultVisible,
          false,
          `Pengajian template ${tpl.templateSlug} should keep digital_gift hidden by default`
        );
      }
    }
  });

  it("only references existing local template image assets", () => {
    const publicDir = path.join(process.cwd(), "public");
    for (const tpl of TEMPLATE_VERSION_PRESETS) {
      for (const sec of tpl.sections) {
        for (const field of sec.fields) {
          const val = field.defaultValue;
          if (typeof val === "string" && val.startsWith("/images/")) {
            assert.ok(
              fs.existsSync(path.join(publicDir, val)),
              `Missing image asset ${val} in ${tpl.templateSlug}.${field.fieldKey}`
            );
          }
          if (Array.isArray(val)) {
            for (const row of val) {
              if (row && typeof row === "object" && "imageUrl" in row) {
                const img = (row as { imageUrl?: unknown }).imageUrl;
                if (typeof img === "string" && img.startsWith("/images/")) {
                  assert.ok(
                    fs.existsSync(path.join(publicDir, img)),
                    `Missing gallery image ${img} in ${tpl.templateSlug}.${field.fieldKey}`
                  );
                }
              }
            }
          }
        }
      }
    }
  });
});
