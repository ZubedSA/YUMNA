import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { TEMPLATE_VERSION_PRESETS } from "../src/modules/templates/presets";
import {
  FALLBACK_CATEGORIES,
  FALLBACK_TEMPLATES,
} from "../src/modules/catalog/fallback-data";
import {
  TEMPLATE_ASSET_VERSION,
  getCategoryCardObjectPosition,
  withTemplateAssetVersion,
} from "../src/modules/templates/asset-version";
import { templateVersionZodSchema } from "../src/modules/templates/schema";
import {
  MOTION_STYLE_LIST,
  resolveMotionProfile,
} from "../src/modules/templates/motion-profiles";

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

      // Every wedding template must include both love_story and dress code/protocol cards
      if (tpl.categorySlug === "pernikahan") {
        assert.ok(
          components.has("love_story"),
          `Wedding template ${tpl.templateSlug} must include love_story`
        );
        assert.ok(
          components.has("custom_cards"),
          `Wedding template ${tpl.templateSlug} must include wedding protocol/dress code cards`
        );
      }

      // Every template must identify its subject/host
      const hasSubjectOrHost = tpl.sections.some(
        (s) =>
          [
            "couple_profile",
            "birthday_profile",
            "aqiqah_profile",
            "khitan_profile",
            "pengajian_info",
            "graduation_profile",
          ].includes(s.componentKey) ||
          ["parents_intro", "host_family", "host_note"].includes(s.sectionKey)
      );
      assert.ok(
        hasSubjectOrHost,
        `Template ${tpl.templateSlug} (${tpl.categorySlug}) must include a profile/host section`
      );

      // Every opening quote must have real readable quote text
      const qSec = tpl.sections.find((s) => s.componentKey === "opening_quote");
      const qTextField = qSec?.fields.find(
        (f) => f.fieldKey === "opening_quote" || f.fieldKey === "quote_text"
      );
      assert.ok(
        typeof qTextField?.defaultValue === "string" &&
          qTextField.defaultValue.trim().length >= 20,
        `Template ${tpl.templateSlug} must have meaningful opening quote copy`
      );

      // Minimum 3 curated gallery items per template
      const galSec = tpl.sections.find((s) => s.componentKey === "gallery");
      const galItems = galSec?.fields.find(
        (f) => f.fieldKey === "gallery_items"
      )?.defaultValue;
      assert.ok(
        Array.isArray(galItems) && galItems.length >= 3,
        `Template ${tpl.templateSlug} must have at least 3 gallery items (got ${
          Array.isArray(galItems) ? galItems.length : 0
        })`
      );
    }
  });

  it("contains zero editor-instruction placeholders or legacy Subaidi guest name", () => {
    const editorInstructionPattern =
      /\b(tuliskan (arti|judul|nama)|tempelkan tautan|sematkan tautan|tambahkan tautan|soroti kegiatan|aktifkan hanya apabila|lorem ipsum)\b/i;

    for (const tpl of TEMPLATE_VERSION_PRESETS) {
      for (const sec of tpl.sections) {
        for (const field of sec.fields) {
          const serialized = JSON.stringify(field.defaultValue ?? "");
          assert.ok(
            !editorInstructionPattern.test(serialized),
            `Instructional placeholder leaked into ${tpl.templateSlug}.${sec.sectionKey}.${field.fieldKey}`
          );
          assert.ok(
            !/subaidi/i.test(serialized),
            `Legacy guest name "Subaidi" found in ${tpl.templateSlug}.${sec.sectionKey}.${field.fieldKey}`
          );
        }
      }
    }
  });

  it("provides distinct authentic info cards for every template inside each category", () => {
    const seenByCategory = new Map<string, Set<string>>();

    for (const tpl of TEMPLATE_VERSION_PRESETS) {
      const cardSec = tpl.sections.find((s) => s.componentKey === "custom_cards");
      if (!cardSec) continue;
      const itemsField = cardSec.fields.find((f) =>
        f.fieldKey.endsWith("_items")
      );
      const fingerprint = JSON.stringify(itemsField?.defaultValue ?? []);
      const bucket = seenByCategory.get(tpl.categorySlug) ?? new Set<string>();
      assert.ok(
        !bucket.has(fingerprint),
        `Duplicate custom_cards content detected for ${tpl.templateSlug} in category ${tpl.categorySlug}`
      );
      bucket.add(fingerprint);
      seenByCategory.set(tpl.categorySlug, bucket);
    }
  });

  it("assigns bespoke motion styles across all 27 templates covering all 13 choreographies", () => {
    const validStyles = new Set(MOTION_STYLE_LIST.map((m) => m.id));
    const usedStyles = new Set<string>();

    for (const tpl of TEMPLATE_VERSION_PRESETS) {
      const cfg = tpl.designConfig;
      assert.ok(
        cfg.motionStyle && validStyles.has(cfg.motionStyle),
        `Template ${tpl.templateSlug} must have a valid motionStyle`
      );
      assert.ok(
        cfg.motionStyle !== "none",
        `Template ${tpl.templateSlug} should have an active motionStyle`
      );
      assert.ok(cfg.motionSpeed, `Template ${tpl.templateSlug} missing motionSpeed`);
      assert.ok(
        cfg.coverTransition,
        `Template ${tpl.templateSlug} missing coverTransition`
      );
      assert.ok(
        cfg.ambientEffect,
        `Template ${tpl.templateSlug} missing ambientEffect`
      );
      usedStyles.add(cfg.motionStyle);
    }

    assert.equal(
      usedStyles.size,
      13,
      `Expected all 13 bespoke motion styles to be used across 27 templates (got ${usedStyles.size})`
    );

    const disabled = resolveMotionProfile({ animationPreset: "none" });
    assert.equal(disabled.motionStyle, "none");
    assert.equal(disabled.durationMs, 0);
    assert.equal(disabled.ambientEffect, "none");
  });

  it("keeps catalog preview covers consistent with template preset covers", () => {
    for (const tpl of FALLBACK_TEMPLATES) {
      const preset = TEMPLATE_VERSION_PRESETS.find(
        (p) => p.templateSlug === tpl.slug
      );
      if (!preset) continue;
      const coverSec = preset.sections.find((s) => s.componentKey === "cover");
      const presetCover = coverSec?.fields.find(
        (f) => f.fieldKey === "cover_photo_url"
      )?.defaultValue;
      assert.equal(
        tpl.thumbnailUrl,
        presetCover,
        `thumbnailUrl mismatch for ${tpl.slug}`
      );
      assert.equal(
        tpl.demoData.coverImageUrl,
        presetCover,
        `demoData.coverImageUrl mismatch for ${tpl.slug}`
      );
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

  it("keeps categories, template counts, presets, and asset version tokens synchronized", () => {
    const publicDir = path.join(process.cwd(), "public");
    const catSlugs = new Set(FALLBACK_CATEGORIES.map((c) => c.slug));
    const tplSlugs = new Set(FALLBACK_TEMPLATES.map((t) => t.slug));

    assert.equal(tplSlugs.size, FALLBACK_TEMPLATES.length);

    for (const cat of FALLBACK_CATEGORIES) {
      const actualCount = FALLBACK_TEMPLATES.filter(
        (t) => t.categorySlug === cat.slug
      ).length;
      assert.equal(
        cat.templateCount,
        actualCount,
        `Category ${cat.slug} templateCount (${cat.templateCount}) does not match actual templates (${actualCount})`
      );
      if (cat.imageUrl && cat.imageUrl.startsWith("/images/")) {
        assert.ok(
          fs.existsSync(path.join(publicDir, cat.imageUrl.split("?")[0])),
          `Missing category cover image ${cat.imageUrl} for ${cat.slug}`
        );
      }
      assert.ok(getCategoryCardObjectPosition(cat.slug).startsWith("object-"));
    }

    for (const tpl of FALLBACK_TEMPLATES) {
      assert.ok(
        catSlugs.has(tpl.categorySlug),
        `Template ${tpl.slug} references unknown category ${tpl.categorySlug}`
      );
      const preset = TEMPLATE_VERSION_PRESETS.find(
        (p) => p.templateSlug === tpl.slug
      );
      assert.ok(preset, `Template ${tpl.slug} is missing a matching preset schema`);
      assert.equal(
        preset.categorySlug,
        tpl.categorySlug,
        `Template ${tpl.slug} categorySlug differs from its preset`
      );
    }

    for (const preset of TEMPLATE_VERSION_PRESETS) {
      assert.ok(
        tplSlugs.has(preset.templateSlug),
        `Orphan preset ${preset.templateSlug} is missing from FALLBACK_TEMPLATES`
      );
    }

    assert.equal(
      withTemplateAssetVersion("/images/templates/wedding-royal-cover.jpg"),
      `/images/templates/wedding-royal-cover.jpg?v=${TEMPLATE_ASSET_VERSION}`
    );
    assert.equal(
      withTemplateAssetVersion("/images/templates/wedding-royal-cover.jpg?v=custom"),
      "/images/templates/wedding-royal-cover.jpg?v=custom"
    );
    assert.equal(withTemplateAssetVersion("/api/media/abc123"), "/api/media/abc123");
    assert.equal(
      withTemplateAssetVersion("https://cdn.example.com/photo.jpg"),
      "https://cdn.example.com/photo.jpg"
    );

    const nextConfigText = fs.readFileSync(
      path.join(process.cwd(), "next.config.ts"),
      "utf8"
    );
    assert.ok(
      nextConfigText.includes(`?v=${TEMPLATE_ASSET_VERSION}`),
      `next.config.ts localPatterns must include ?v=${TEMPLATE_ASSET_VERSION}`
    );

    for (const preset of TEMPLATE_VERSION_PRESETS) {
      const parsed = templateVersionZodSchema.safeParse(preset);
      assert.ok(
        parsed.success,
        `Preset ${preset.templateSlug} failed templateVersionZodSchema validation: ${
          parsed.success
            ? ""
            : parsed.error.issues
                .map((i) => `${i.path.join(".")}: ${i.message}`)
                .join("; ")
        }`
      );
    }
  });
});
