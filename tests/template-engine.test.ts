import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  sanitizeCustomCss,
  templateThemeConfigSchema,
  validateFieldValue,
  validateInvitationData,
} from "../src/modules/templates/schema";
import { getDefaultFieldsForComponent } from "../src/modules/templates/section-registry";
import {
  ADMIN_THEME_PRESETS,
  buildCompleteStarterSection,
  getRecommendedComponentsForCategory,
} from "../src/modules/templates/theme-presets";
import {
  SECTION_BG_NONE_SENTINEL,
  getSectionBgOpacityKey,
  getSectionBgUrlKey,
  resolveSectionBackground,
  resolveTemplateCoverPhotoUrl,
} from "../src/modules/templates/section-backgrounds";
import { getPhotoGuideline } from "../src/modules/templates/photo-guidelines";
import { mapInvitationDataToTemplate } from "../src/modules/templates/mapper";
import { getPresetSchemaBySlug } from "../src/modules/templates/presets";
import type { TemplateFieldDefinition } from "../src/modules/templates/types";

describe("Template Engine Validation & Switching", () => {
  it("validates required TEXT, EMAIL, COLOR, IMAGE, and NUMBER fields", () => {
    const reqText: TemplateFieldDefinition = {
      fieldKey: "event_title",
      label: "Judul Acara",
      type: "TEXT",
      isRequired: true,
      sortOrder: 1,
    };
    assert.equal(validateFieldValue(reqText, ""), "Judul Acara wajib diisi.");
    assert.equal(validateFieldValue(reqText, "Nayla & Rofii"), null);

    const emailField: TemplateFieldDefinition = {
      fieldKey: "contact_email",
      label: "Email",
      type: "EMAIL",
      isRequired: false,
      sortOrder: 2,
    };
    assert.ok(validateFieldValue(emailField, "bukan-email"));
    assert.equal(validateFieldValue(emailField, "halo@yumna.id"), null);

    const imageField: TemplateFieldDefinition = {
      fieldKey: "cover_photo_url",
      label: "Foto Cover",
      type: "IMAGE",
      isRequired: false,
      sortOrder: 3,
    };
    assert.equal(validateFieldValue(imageField, "/api/media/abc123"), null);
    assert.equal(
      validateFieldValue(imageField, "/images/templates/wedding-royal-cover.jpg"),
      null
    );
    assert.equal(
      validateFieldValue(imageField, "blob:https://yumna.id/preview-local-1"),
      null
    );
    assert.ok(validateFieldValue(imageField, "invalid-path.jpg"));

    const numField: TemplateFieldDefinition = {
      fieldKey: "rsvp_max_guests",
      label: "Maksimal Tamu",
      type: "NUMBER",
      isRequired: false,
      validationRules: { min: 1, max: 10 },
      sortOrder: 4,
    };
    assert.ok(validateFieldValue(numField, 0));
    assert.ok(validateFieldValue(numField, 15));
    assert.equal(validateFieldValue(numField, 4), null);
  });

  it("skips hidden sections and conditional fields during validateInvitationData", () => {
    const schema = getPresetSchemaBySlug("sakinah-ivory");
    assert.ok(schema);

    const visibleKeys = new Set(["cover"]);
    const errors = validateInvitationData(
      schema,
      { event_title: "" },
      visibleKeys
    );
    assert.ok(errors.event_title);
    assert.equal(errors.bride_full_name, undefined);
  });

  it("preserves incompatible user fields in extraData when switching templates", () => {
    const weddingSchema = getPresetSchemaBySlug("sakinah-ivory");
    const birthdaySchema = getPresetSchemaBySlug("ceria-festive");
    assert.ok(weddingSchema && birthdaySchema);

    const result = mapInvitationDataToTemplate(
      {
        event_title: "Perayaan Spesial",
        bride_full_name: "Nayla Putri",
        groom_full_name: "Rofii Pratama",
      },
      {},
      birthdaySchema
    );

    // Compatible field mapped
    assert.equal(result.mappedData.event_title, "Perayaan Spesial");
    // Incompatible wedding fields preserved safely in extraData
    assert.equal(result.preservedExtraData.bride_full_name, "Nayla Putri");
    assert.equal(result.preservedExtraData.groom_full_name, "Rofii Pratama");
    assert.ok(result.preservedKeys.includes("bride_full_name"));

    // Switching back restores preserved fields automatically
    const backResult = mapInvitationDataToTemplate(
      result.mappedData,
      result.preservedExtraData,
      weddingSchema
    );
    assert.equal(backResult.mappedData.bride_full_name, "Nayla Putri");
  });

  it("sanitizes custom CSS and generates starter fields for custom flexible sections", () => {
    const cleaned = sanitizeCustomCss(
      `@import url('https://evil.test/x.css'); .yumna-template-root h2 { color: red; } </style><script>alert(1)</script>`
    );
    assert.ok(!cleaned.includes("@import"));
    assert.ok(!cleaned.includes("<script"));
    assert.ok(!cleaned.includes("</style>"));
    assert.ok(cleaned.includes(".yumna-template-root h2"));

    const bannerFields = getDefaultFieldsForComponent("custom_banner", "dress_code");
    assert.ok(bannerFields.some((f) => f.fieldKey === "dress_code_title"));
    assert.ok(bannerFields.some((f) => f.type === "IMAGE"));

    const cardsFields = getDefaultFieldsForComponent("custom_cards", "rundown");
    const repeater = cardsFields.find((f) => f.type === "REPEATER");
    assert.ok(repeater && repeater.subFields && repeater.subFields.length >= 3);

    const videoFields = getDefaultFieldsForComponent("custom_video", "live_stream");
    assert.ok(videoFields.some((f) => f.fieldKey === "live_stream_video_url"));

    const parsedTheme = templateThemeConfigSchema.safeParse({
      backgroundColor: "#faf7f2",
      surfaceColor: "#ffffff",
      primaryColor: "#1c1917",
      accentColor: "#c59b52",
      textColor: "#292524",
      fontStyle: "serif",
      headingFont: "cormorant",
      bodyFont: "jakarta",
      scriptFont: "great_vibes",
      photoFrameStyle: "oval",
      cardStyle: "glass",
      buttonStyle: "gold_gradient",
      allowCustomerBackgroundChange: false,
      allowCustomerSectionReorder: false,
    });
    assert.equal(parsedTheme.success, true);
  });

  it("provides 1-click theme presets and complete auto-populated starter sections", () => {
    assert.ok(ADMIN_THEME_PRESETS.length >= 8);
    for (const preset of ADMIN_THEME_PRESETS) {
      const check = templateThemeConfigSchema.safeParse(preset.designConfig);
      assert.equal(check.success, true, `Preset ${preset.id} should be valid`);
    }

    const coupleSec = buildCompleteStarterSection("couple_profile", ["cover"]);
    assert.ok(
      coupleSec.fields.some((f) => f.fieldKey === "bride_full_name"),
      "Built-in couple_profile starter must include real matching fieldKeys"
    );

    const weddingRec = getRecommendedComponentsForCategory("pernikahan");
    assert.ok(weddingRec.includes("couple_profile"));
    assert.ok(weddingRec.includes("love_story"));

    const birthdayRec = getRecommendedComponentsForCategory("ulang-tahun");
    assert.ok(birthdayRec.includes("birthday_profile"));
  });

  it("resolves universal section backgrounds cleanly (clean inner default, cover/closing system default, user upload, plain override)", () => {
    const gallerySec = buildCompleteStarterSection("gallery", []);
    const coverSec = buildCompleteStarterSection("cover", []);

    // 1. Inner sections stay clean (no automatic background photo) in previews by default
    const bareSec = { ...gallerySec, styleConfig: undefined };
    const innerDefaultRes = resolveSectionBackground(bareSec, {}, "pernikahan");
    assert.equal(innerDefaultRes.source, "none");
    assert.equal(innerDefaultRes.imageUrl, "");

    // Cover/closing still fall back to system default photography
    const coverRes = resolveSectionBackground(coverSec, {}, "pernikahan");
    assert.equal(coverRes.source, "system");
    assert.ok(coverRes.imageUrl.startsWith("/images/templates/"));

    // Aurelia Obsidian & 2 new birthday flagship presets exist
    const aurelia = getPresetSchemaBySlug("aurelia-obsidian");
    assert.ok(aurelia && aurelia.templateSlug === "aurelia-obsidian");
    const lumiere = getPresetSchemaBySlug("lumiere-noir-birthday");
    assert.ok(lumiere && lumiere.templateSlug === "lumiere-noir-birthday");
    const wonderland = getPresetSchemaBySlug("wonderland-pastel-birthday");
    assert.ok(wonderland && wonderland.templateSlug === "wonderland-pastel-birthday");
    const oxford = getPresetSchemaBySlug("oxford-sovereign-wisuda");
    assert.ok(oxford && oxford.templateSlug === "oxford-sovereign-wisuda");
    const laurel = getPresetSchemaBySlug("laurel-ivory-wisuda");
    assert.ok(laurel && laurel.templateSlug === "laurel-ivory-wisuda");

    // All 10 newly added multi-category templates resolve cleanly
    for (const slug of [
      "aqiqah-pearl-sanctuary",
      "aqiqah-sage-garden",
      "khitan-andalusia-emerald",
      "khitan-heritage-velvet",
      "pengajian-majelis-ivory",
      "pengajian-qalbu-midnight",
      "baby-shower-cloud-pearl",
      "baby-shower-sage-linen",
      "keluarga-pendopo-heritage",
      "keluarga-maison-ivory",
      "sienna-atelier-lamaran",
      "camellia-atelier-tunangan",
      "little-safari-birthday",
      "cloud-storybook-birthday",
    ]) {
      const schema = getPresetSchemaBySlug(slug);
      assert.ok(schema && schema.templateSlug === slug, `Preset ${slug} must exist`);
      assert.ok(schema.sections.length >= 5, `Preset ${slug} should have full sections`);
    }

    // 2. Admin section styleConfig background overrides system default
    const adminSec = {
      ...gallerySec,
      styleConfig: {
        backgroundImageUrl: "/api/media/admin-bg-1",
        overlayOpacity: 70,
      },
    };
    const adminRes = resolveSectionBackground(adminSec, {}, "pernikahan");
    assert.equal(adminRes.source, "admin");
    assert.equal(adminRes.imageUrl, "/api/media/admin-bg-1");
    assert.equal(adminRes.overlayOpacity, 70);

    // 3. User uploaded background + custom overlay overrides admin & system
    const bgKey = getSectionBgUrlKey(gallerySec.sectionKey);
    const opKey = getSectionBgOpacityKey(gallerySec.sectionKey);
    const userRes = resolveSectionBackground(
      adminSec,
      { [bgKey]: "/api/media/user-bg-99", [opKey]: 50 },
      "pernikahan"
    );
    assert.equal(userRes.source, "user");
    assert.equal(userRes.imageUrl, "/api/media/user-bg-99");
    assert.equal(userRes.overlayOpacity, 50);

    // 4. Explicit plain color sentinel disables background image
    const noneRes = resolveSectionBackground(
      adminSec,
      { [bgKey]: SECTION_BG_NONE_SENTINEL },
      "pernikahan"
    );
    assert.equal(noneRes.source, "none");
    assert.equal(noneRes.imageUrl, "");
  });

  it("returns appropriate photo aspect ratio and size guidelines per slot", () => {
    const cover = getPhotoGuideline("cover_photo_url");
    assert.equal(cover.ratio, "9:16");
    assert.ok(cover.recommendedSize.includes("1080"));

    const bride = getPhotoGuideline("bride_photo_url");
    assert.equal(bride.ratio, "3:4");

    const og = getPhotoGuideline("seo_og_image");
    assert.equal(og.ratio, "1.91:1");
    assert.equal(og.orientation, "Mendatar (Landscape)");

    const bg = getPhotoGuideline("bg_gallery");
    assert.ok(bg.label.toLowerCase().includes("background"));

    const closing = getPhotoGuideline("closing_photo_url");
    assert.ok(closing.orientation.includes("Vertikal"));
  });

  it("resolves template cover photo URL for 1-click thumbnail sync", () => {
    const url = resolveTemplateCoverPhotoUrl([
      {
        sectionKey: "cover",
        componentKey: "cover",
        label: "Sampul",
        isRequired: true,
        isDefaultVisible: true,
        isReorderable: false,
        sortOrder: 0,
        fields: [
          {
            fieldKey: "hero_photo_url",
            label: "Foto Hero",
            type: "IMAGE",
            isRequired: false,
            defaultValue: "/api/media/hero-1",
            sortOrder: 1,
          },
          {
            fieldKey: "cover_photo_url",
            label: "Foto Sampul",
            type: "IMAGE",
            isRequired: false,
            defaultValue: "/api/media/cover-1",
            sortOrder: 2,
          },
        ],
      },
    ]);
    assert.equal(url, "/api/media/cover-1");

    const fallbackBgUrl = resolveTemplateCoverPhotoUrl([
      {
        sectionKey: "cover",
        componentKey: "cover",
        label: "Sampul",
        isRequired: true,
        isDefaultVisible: true,
        isReorderable: false,
        styleConfig: { backgroundImageUrl: "/api/media/cover-bg-2" },
        sortOrder: 0,
        fields: [
          {
            fieldKey: "cover_photo_url",
            label: "Foto Sampul",
            type: "IMAGE",
            isRequired: false,
            defaultValue: "",
            sortOrder: 1,
          },
        ],
      },
    ]);
    assert.equal(fallbackBgUrl, "/api/media/cover-bg-2");

    assert.equal(resolveTemplateCoverPhotoUrl([]), "");
  });
});
