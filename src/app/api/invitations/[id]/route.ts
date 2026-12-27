import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { isOwnerOrAdmin } from "@/lib/auth-helpers";
import { db } from "@/lib/db";
import { updateInvitationSchema } from "@/lib/validation";
import { getCustomerInvitationById } from "@/modules/invitations/repository";

interface RouteContext {
  params: Promise<{ id: string }>;
}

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

export async function GET(_request: Request, context: RouteContext) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    const invitation = await getCustomerInvitationById(
      id,
      session.user.id,
      session.user.role === "ADMIN"
    );
    if (!invitation) {
      return NextResponse.json(
        { error: "Undangan tidak ditemukan." },
        { status: 404 }
      );
    }

    return NextResponse.json({ invitation });
  } catch (error) {
    console.error("Get invitation error:", error);
    return NextResponse.json(
      { error: "Gagal memuat detail undangan." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    const existing = await db.invitation.findFirst({
      where: { id, deletedAt: null },
      select: {
        id: true,
        userId: true,
        slug: true,
        updatedAt: true,
      },
    });

    if (!existing) {
      return NextResponse.json(
        { error: "Undangan tidak ditemukan." },
        { status: 404 }
      );
    }

    if (!isOwnerOrAdmin(session.user, existing.userId)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await request.json();
    const parsed = updateInvitationSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Data pembaruan tidak valid.",
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const payload = parsed.data;

    // Multi-device conflict check (PRD 9.8)
    if (
      payload.expectedUpdatedAt &&
      new Date(payload.expectedUpdatedAt).getTime() !== existing.updatedAt.getTime()
    ) {
      return NextResponse.json(
        {
          error:
            "Undangan baru saja diubah dari perangkat atau tab lain. Muat ulang untuk menghindari kehilangan perubahan.",
          code: "EDIT_CONFLICT",
          serverUpdatedAt: existing.updatedAt.toISOString(),
        },
        { status: 409 }
      );
    }

    // Slug uniqueness check if slug changed
    if (payload.slug && payload.slug !== existing.slug) {
      if (RESERVED_SLUGS.has(payload.slug)) {
        return NextResponse.json(
          { error: "Nama tautan tersebut dilindungi sistem." },
          { status: 400 }
        );
      }
      const slugTaken = await db.invitation.findFirst({
        where: { slug: payload.slug, id: { not: existing.id } },
        select: { id: true },
      });
      if (slugTaken) {
        return NextResponse.json(
          { error: "Tautan slug sudah dipakai undangan lain." },
          { status: 409 }
        );
      }
    }

    let nextTemplateUpdate:
      | { categoryId: string; templateId: string; templateVersionId: string }
      | undefined;

    if (payload.templateSlug) {
      const targetTemplate = await db.template.findFirst({
        where: { slug: payload.templateSlug, deletedAt: null },
        include: {
          versions: {
            where: { status: "PUBLISHED" },
            orderBy: { versionNumber: "desc" },
            take: 1,
          },
        },
      });
      if (targetTemplate && targetTemplate.versions[0]) {
        nextTemplateUpdate = {
          categoryId: targetTemplate.categoryId,
          templateId: targetTemplate.id,
          templateVersionId: targetTemplate.versions[0].id,
        };
      }
    }

    const now = new Date();
    const rawIso =
      payload.data && typeof payload.data.event_datetime_iso === "string"
        ? new Date(payload.data.event_datetime_iso)
        : null;
    const validEventDate =
      rawIso && !Number.isNaN(rawIso.getTime()) ? rawIso : undefined;

    const updated = await db.$transaction(
      async (tx) => {
        const inv = await tx.invitation.update({
          where: { id: existing.id },
          data: {
            ...(payload.title ? { title: payload.title } : {}),
            ...(payload.slug ? { slug: payload.slug } : {}),
            ...(validEventDate !== undefined ? { eventDate: validEventDate } : {}),
            ...(nextTemplateUpdate ?? {}),
            ...(payload.themeConfig !== undefined
              ? { themeConfig: payload.themeConfig as object }
              : {}),
            ...(payload.extraData !== undefined
              ? { extraData: payload.extraData as object }
              : {}),
            ...(payload.seoTitle !== undefined
              ? { seoTitle: payload.seoTitle || null }
              : {}),
            ...(payload.seoDescription !== undefined
              ? { seoDescription: payload.seoDescription || null }
              : {}),
            ...(payload.seoImageUrl !== undefined
              ? { seoImageUrl: payload.seoImageUrl || null }
              : {}),
            lastSavedAt: now,
          },
          select: {
            id: true,
            title: true,
            slug: true,
            status: true,
            updatedAt: true,
            lastSavedAt: true,
          },
        });

        if (payload.data) {
          const dataRows = Object.entries(payload.data)
            .filter(([, val]) => val !== undefined)
            .map(([fieldKey, value]) => ({
              invitationId: existing.id,
              fieldKey,
              value: value as object,
            }));

          // Batched delete + insert replaces 50+ sequential roundtrips that could timeout on Neon
          await tx.invitationData.deleteMany({
            where: {
              invitationId: existing.id,
              fieldKey: { in: dataRows.map((row) => row.fieldKey) },
            },
          });

          if (dataRows.length > 0) {
            await tx.invitationData.createMany({ data: dataRows });
          }
        }

        if (payload.sectionStates) {
          await tx.invitationSection.deleteMany({
            where: {
              invitationId: existing.id,
              sectionKey: { in: payload.sectionStates.map((s) => s.sectionKey) },
            },
          });

          if (payload.sectionStates.length > 0) {
            await tx.invitationSection.createMany({
              data: payload.sectionStates.map((sec) => ({
                invitationId: existing.id,
                sectionKey: sec.sectionKey,
                isVisible: sec.isVisible,
                sortOrder: sec.sortOrder,
                config: (sec.styleConfig ?? undefined) as object | undefined,
              })),
            });
          }
        }

        return inv;
      },
      { maxWait: 10000, timeout: 15000 }
    );

    return NextResponse.json({
      message: "Perubahan tersimpan.",
      invitation: {
        ...updated,
        updatedAt: updated.updatedAt.toISOString(),
        lastSavedAt: updated.lastSavedAt?.toISOString() ?? null,
      },
    });
  } catch (error) {
    console.error("Update invitation error:", error);
    return NextResponse.json(
      { error: "Gagal menyimpan perubahan undangan." },
      { status: 500 }
    );
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    const existing = await db.invitation.findFirst({
      where: { id, deletedAt: null },
      select: { id: true, userId: true, status: true },
    });

    if (!existing) {
      return NextResponse.json(
        { error: "Undangan tidak ditemukan." },
        { status: 404 }
      );
    }

    if (!isOwnerOrAdmin(session.user, existing.userId)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    if (existing.status !== "DRAFT") {
      return NextResponse.json(
        {
          error:
            "Hanya undangan berstatus Draft yang dapat dihapus. Undangan aktif dapat diarsipkan.",
        },
        { status: 400 }
      );
    }

    await db.invitation.update({
      where: { id: existing.id },
      data: { deletedAt: new Date() },
    });

    return NextResponse.json({ message: "Draft undangan berhasil dihapus." });
  } catch (error) {
    console.error("Delete invitation error:", error);
    return NextResponse.json(
      { error: "Gagal menghapus undangan." },
      { status: 500 }
    );
  }
}
