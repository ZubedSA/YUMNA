import { NextResponse } from "next/server";
import { randomBytes } from "crypto";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { slugify } from "@/lib/utils";
import { createInvitationSchema } from "@/lib/validation";
import { getCustomerInvitations } from "@/modules/invitations/repository";
import {
  buildInitialInvitationData,
  buildInitialSectionStates,
} from "@/modules/templates/mapper";
import { getPresetSchemaBySlug } from "@/modules/templates/presets";

const RESERVED_SLUGS = new Set([
  "admin",
  "api",
  "dashboard",
  "studio",
  "templates",
  "categories",
  "pricing",
  "about",
  "faq",
  "contact",
  "privacy",
  "terms",
  "login",
  "register",
]);

async function generateUniqueSlug(baseTitle: string): Promise<string> {
  const base = slugify(baseTitle) || "undangan";
  const safeBase = RESERVED_SLUGS.has(base) ? `${base}-acara` : base;

  const existing = await db.invitation.findUnique({
    where: { slug: safeBase },
    select: { id: true },
  });

  if (!existing) return safeBase;

  for (let attempt = 0; attempt < 5; attempt++) {
    const suffix = randomBytes(2).toString("hex");
    const candidate = `${safeBase}-${suffix}`;
    const conflict = await db.invitation.findUnique({
      where: { slug: candidate },
      select: { id: true },
    });
    if (!conflict) return candidate;
  }

  return `${safeBase}-${Date.now().toString(36)}`;
}

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const result = await getCustomerInvitations(session.user.id);
    return NextResponse.json(result);
  } catch (error) {
    console.error("List invitations error:", error);
    return NextResponse.json(
      { error: "Gagal memuat daftar undangan." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Silakan masuk terlebih dahulu untuk menyimpan undangan." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const parsed = createInvitationSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Data undangan tidak valid.",
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const template = await db.template.findFirst({
      where: { slug: parsed.data.templateSlug, deletedAt: null },
      include: {
        versions: {
          where: { status: "PUBLISHED" },
          orderBy: { versionNumber: "desc" },
          take: 1,
        },
      },
    });

    if (!template || !template.versions[0]) {
      return NextResponse.json(
        {
          error:
            "Template belum tersedia di database Neon. Jalankan `pnpm db:push` dan `pnpm db:seed` terlebih dahulu.",
        },
        { status: 404 }
      );
    }

    const version = template.versions[0];
    const preset = getPresetSchemaBySlug(template.slug);

    const initialData =
      parsed.data.data ??
      (preset ? buildInitialInvitationData(preset) : {});
    const initialSections =
      parsed.data.sectionStates ??
      (preset ? buildInitialSectionStates(preset) : []);

    const title =
      parsed.data.title ||
      (typeof initialData.event_title === "string" && initialData.event_title) ||
      `Undangan ${template.name}`;

    let finalSlug: string;
    if (parsed.data.slug) {
      if (RESERVED_SLUGS.has(parsed.data.slug)) {
        return NextResponse.json(
          { error: "Slug tersebut tidak dapat digunakan. Pilih nama tautan lain." },
          { status: 400 }
        );
      }
      const exists = await db.invitation.findUnique({
        where: { slug: parsed.data.slug },
        select: { id: true },
      });
      if (exists) {
        return NextResponse.json(
          { error: "Tautan slug sudah dipakai undangan lain." },
          { status: 409 }
        );
      }
      finalSlug = parsed.data.slug;
    } else {
      finalSlug = await generateUniqueSlug(title);
    }

    const rawIso =
      typeof initialData.event_datetime_iso === "string"
        ? new Date(initialData.event_datetime_iso)
        : null;
    const validEventDate =
      rawIso && !Number.isNaN(rawIso.getTime()) ? rawIso : null;

    const now = new Date();

    const created = await db.$transaction(async (tx) => {
      const invitation = await tx.invitation.create({
        data: {
          userId: session.user.id,
          categoryId: template.categoryId,
          templateId: template.id,
          templateVersionId: version.id,
          title,
          slug: finalSlug,
          eventDate: validEventDate,
          status: "DRAFT",
          themeConfig: (parsed.data.themeConfig ??
            preset?.designConfig ??
            {}) as object,
          extraData: (parsed.data.extraData ?? {}) as object,
          seoTitle: parsed.data.seoTitle || null,
          seoDescription: parsed.data.seoDescription || null,
          seoImageUrl: parsed.data.seoImageUrl || null,
          lastSavedAt: now,
        },
      });

      const dataRows = Object.entries(initialData)
        .filter(([, val]) => val !== undefined)
        .map(([fieldKey, value]) => ({
          invitationId: invitation.id,
          fieldKey,
          value: value as object,
        }));

      if (dataRows.length > 0) {
        await tx.invitationData.createMany({ data: dataRows });
      }

      if (initialSections.length > 0) {
        await tx.invitationSection.createMany({
          data: initialSections.map((sec) => ({
            invitationId: invitation.id,
            sectionKey: sec.sectionKey,
            isVisible: sec.isVisible,
            sortOrder: sec.sortOrder,
            config: (sec.styleConfig ?? undefined) as object | undefined,
          })),
        });
      }

      return invitation;
    });

    return NextResponse.json(
      {
        message: "Draft undangan berhasil disimpan ke Neon.",
        invitation: {
          id: created.id,
          title: created.title,
          slug: created.slug,
          status: created.status,
          updatedAt: created.updatedAt.toISOString(),
          lastSavedAt: created.lastSavedAt?.toISOString() ?? null,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create invitation error:", error);
    return NextResponse.json(
      { error: "Gagal membuat draft undangan." },
      { status: 500 }
    );
  }
}
