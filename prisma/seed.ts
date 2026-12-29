import bcrypt from "bcryptjs";
import {
  PrismaClient,
  UserRole,
  PublishStatus,
  TemplateVersionStatus,
} from "@prisma/client";
import {
  FALLBACK_CATEGORIES,
  FALLBACK_FAQS,
  FALLBACK_PACKAGES,
  FALLBACK_TEMPLATES,
  FALLBACK_TESTIMONIALS,
} from "../src/modules/catalog/fallback-data";
import { getPresetSchemaBySlug } from "../src/modules/templates/presets";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding YUMNA initial data...");

  // 1. Default Admin Account (change password immediately in production)
  const adminEmail = "admin@yumna.id";
  const adminPasswordHash = await bcrypt.hash("AdminYumna123!", 12);

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      name: "Administrator YUMNA",
      email: adminEmail,
      passwordHash: adminPasswordHash,
      role: UserRole.ADMIN,
    },
  });

  // 2. Dynamic Event Categories (includes Baby Shower & Acara Keluarga from FALLBACK_CATEGORIES)
  const categoryIdMap = new Map<string, string>();
  for (const cat of FALLBACK_CATEGORIES) {
    const saved = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {
        name: cat.name,
        description: cat.description,
        imageUrl: cat.imageUrl,
        sortOrder: cat.sortOrder,
        status: PublishStatus.ACTIVE,
      },
      create: {
        name: cat.name,
        slug: cat.slug,
        description: cat.description,
        imageUrl: cat.imageUrl,
        sortOrder: cat.sortOrder,
        status: PublishStatus.ACTIVE,
      },
    });
    categoryIdMap.set(cat.slug, saved.id);
  }

  // 3. Packages & Package Features
  for (const pkg of FALLBACK_PACKAGES) {
    const savedPkg = await prisma.package.upsert({
      where: { slug: pkg.slug },
      update: {
        name: pkg.name,
        description: pkg.description,
        price: pkg.price,
        activeDays: pkg.activeDays,
        maxPhotos: pkg.maxPhotos,
        maxVideos: pkg.maxVideos,
        isPopular: pkg.isPopular,
        sortOrder: pkg.sortOrder,
        status: PublishStatus.ACTIVE,
      },
      create: {
        name: pkg.name,
        slug: pkg.slug,
        description: pkg.description,
        price: pkg.price,
        activeDays: pkg.activeDays,
        maxPhotos: pkg.maxPhotos,
        maxVideos: pkg.maxVideos,
        isPopular: pkg.isPopular,
        sortOrder: pkg.sortOrder,
        status: PublishStatus.ACTIVE,
      },
    });

    for (const feat of pkg.features) {
      await prisma.packageFeature.upsert({
        where: {
          packageId_featureKey: {
            packageId: savedPkg.id,
            featureKey: feat.featureKey,
          },
        },
        update: {
          label: feat.label,
          value: feat.value,
          isEnabled: feat.isEnabled,
        },
        create: {
          packageId: savedPkg.id,
          featureKey: feat.featureKey,
          label: feat.label,
          value: feat.value,
          isEnabled: feat.isEnabled,
        },
      });
    }
  }

  // 4. Templates, Features, Version, Sections & Fields (Phase 3 Template Engine)
  for (const tpl of FALLBACK_TEMPLATES) {
    const categoryId = categoryIdMap.get(tpl.categorySlug);
    if (!categoryId) continue;

    const savedTpl = await prisma.template.upsert({
      where: { slug: tpl.slug },
      update: {
        categoryId,
        name: tpl.name,
        description: tpl.description,
        thumbnailUrl: tpl.thumbnailUrl,
        basePrice: tpl.basePrice,
        isFeatured: tpl.isFeatured,
        viewCount: tpl.viewCount,
        usageCount: tpl.usageCount,
        demoConfig: tpl.demoData as unknown as object,
        status: PublishStatus.ACTIVE,
      },
      create: {
        categoryId,
        name: tpl.name,
        slug: tpl.slug,
        description: tpl.description,
        thumbnailUrl: tpl.thumbnailUrl,
        basePrice: tpl.basePrice,
        isFeatured: tpl.isFeatured,
        viewCount: tpl.viewCount,
        usageCount: tpl.usageCount,
        demoConfig: tpl.demoData as unknown as object,
        status: PublishStatus.ACTIVE,
      },
    });

    for (const feat of tpl.features) {
      await prisma.templateFeature.upsert({
        where: {
          templateId_featureKey: {
            templateId: savedTpl.id,
            featureKey: feat.featureKey,
          },
        },
        update: { label: feat.label, isEnabled: true },
        create: {
          templateId: savedTpl.id,
          featureKey: feat.featureKey,
          label: feat.label,
          isEnabled: true,
        },
      });
    }

    const preset = getPresetSchemaBySlug(tpl.slug);
    const savedVersion = await prisma.templateVersion.upsert({
      where: {
        templateId_versionNumber: {
          templateId: savedTpl.id,
          versionNumber: 1,
        },
      },
      update: {
        version: tpl.version,
        designConfig: preset?.designConfig as unknown as object,
        status: TemplateVersionStatus.PUBLISHED,
      },
      create: {
        templateId: savedTpl.id,
        version: tpl.version,
        versionNumber: 1,
        changelog: "Initial published version",
        designConfig: preset?.designConfig as unknown as object,
        status: TemplateVersionStatus.PUBLISHED,
        publishedAt: new Date(),
      },
    });

    if (preset && preset.templateSlug === tpl.slug) {
      for (const section of preset.sections) {
        const fieldMeta: Record<
          string,
          { subFields?: unknown; isCustomerEditable?: boolean }
        > = {};
        for (const f of section.fields) {
          if (
            (f.subFields && f.subFields.length > 0) ||
            f.isCustomerEditable === false
          ) {
            fieldMeta[f.fieldKey] = {
              subFields: f.subFields,
              isCustomerEditable: f.isCustomerEditable ?? true,
            };
          }
        }
        const sectionConfig = {
          ...(section.styleConfig ? { style: section.styleConfig } : {}),
          allowCustomerHide: section.allowCustomerHide ?? !section.isRequired,
          ...(Object.keys(fieldMeta).length > 0 ? { fieldMeta } : {}),
        } as unknown as object;
        const savedSection = await prisma.templateSection.upsert({
          where: {
            templateVersionId_sectionKey: {
              templateVersionId: savedVersion.id,
              sectionKey: section.sectionKey,
            },
          },
          update: {
            componentKey: section.componentKey,
            label: section.label,
            description: section.description ?? null,
            isRequired: section.isRequired,
            isDefaultVisible: section.isDefaultVisible,
            isReorderable: section.isReorderable,
            sortOrder: section.sortOrder,
            config: sectionConfig,
          },
          create: {
            templateVersionId: savedVersion.id,
            sectionKey: section.sectionKey,
            componentKey: section.componentKey,
            label: section.label,
            description: section.description ?? null,
            isRequired: section.isRequired,
            isDefaultVisible: section.isDefaultVisible,
            isReorderable: section.isReorderable,
            sortOrder: section.sortOrder,
            config: sectionConfig,
          },
        });

        for (const field of section.fields) {
          await prisma.templateField.upsert({
            where: {
              templateSectionId_fieldKey: {
                templateSectionId: savedSection.id,
                fieldKey: field.fieldKey,
              },
            },
            update: {
              label: field.label,
              type: field.type,
              placeholder: field.placeholder ?? null,
              helpText: field.helpText ?? null,
              isRequired: field.isRequired,
              defaultValue: (field.defaultValue ?? undefined) as object | undefined,
              validationRules: (field.validationRules ?? undefined) as object | undefined,
              options: (field.options ?? undefined) as object | undefined,
              displayCondition: (field.displayCondition ?? undefined) as object | undefined,
              fieldGroup: field.fieldGroup ?? null,
              sortOrder: field.sortOrder,
            },
            create: {
              templateSectionId: savedSection.id,
              fieldKey: field.fieldKey,
              label: field.label,
              type: field.type,
              placeholder: field.placeholder ?? null,
              helpText: field.helpText ?? null,
              isRequired: field.isRequired,
              defaultValue: (field.defaultValue ?? undefined) as object | undefined,
              validationRules: (field.validationRules ?? undefined) as object | undefined,
              options: (field.options ?? undefined) as object | undefined,
              displayCondition: (field.displayCondition ?? undefined) as object | undefined,
              fieldGroup: field.fieldGroup ?? null,
              sortOrder: field.sortOrder,
            },
          });
        }
      }
    }
  }

  // 5. FAQs
  const existingFaqs = await prisma.fAQ.count();
  if (existingFaqs === 0) {
    await prisma.fAQ.createMany({
      data: FALLBACK_FAQS.map((faq) => ({
        question: faq.question,
        answer: faq.answer,
        sortOrder: faq.sortOrder,
        isActive: true,
      })),
    });
  }

  // 6. Approved Testimonials
  const existingTestimonials = await prisma.testimonial.count();
  if (existingTestimonials === 0) {
    await prisma.testimonial.createMany({
      data: FALLBACK_TESTIMONIALS.map((t, index) => ({
        authorName: t.authorName,
        authorRole: t.authorRole,
        content: t.content,
        rating: t.rating,
        isApproved: true,
        sortOrder: index + 1,
      })),
    });
  }

  console.log("Seed completed successfully.");
}

main()
  .catch((error) => {
    console.error("Seed error:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
