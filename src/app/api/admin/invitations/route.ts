import { NextResponse } from "next/server";
import { randomBytes } from "node:crypto";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { recordAuditLog } from "@/lib/security";
import { slugify } from "@/lib/utils";
import { getInvitationEntitlements } from "@/modules/commerce/entitlements";
import { createUserNotification } from "@/modules/notifications/service";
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

const invitationAdminSchema = z.object({
  invitationId: z.string().min(1),
  status: z.enum(["DRAFT", "READY", "PUBLISHED", "SUSPENDED", "EXPIRED", "ARCHIVED"]),
  reason: z.string().trim().max(300).optional(),
});

const createClientInvitationSchema = z.object({
  templateSlug: z.string().min(1),
  title: z.string().trim().min(2, "Judul undangan wajib diisi.").max(120),
  slug: z.string().trim().max(100).optional(),
  clientName: z.string().trim().max(100).optional(),
  clientWhatsapp: z.string().trim().max(30).optional(),
  packageName: z.string().trim().max(60).optional(),
  activeDays: z.number().int().min(1).max(1825).default(90),
});

async function generateUniqueAdminSlug(baseTitle: string): Promise<string> {
  const base = slugify(baseTitle) || "undangan-klien";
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

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Format JSON tidak valid." }, { status: 400 });
  }

  const parsed = createClientInvitationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Data undangan klien tidak valid." },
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
      { error: "Template tidak ditemukan atau belum dipublish." },
      { status: 404 }
    );
  }

  let finalSlug: string;
  const rawSlug = parsed.data.slug ? slugify(parsed.data.slug) : "";
  if (rawSlug) {
    if (RESERVED_SLUGS.has(rawSlug)) {
      return NextResponse.json(
        { error: "Slug tersebut dilindungi sistem. Pilih nama tautan lain." },
        { status: 400 }
      );
    }
    const taken = await db.invitation.findUnique({
      where: { slug: rawSlug },
      select: { id: true },
    });
    if (taken) {
      return NextResponse.json(
        { error: "Slug sudah dipakai undangan lain." },
        { status: 409 }
      );
    }
    finalSlug = rawSlug;
  } else {
    finalSlug = await generateUniqueAdminSlug(parsed.data.title);
  }

  const version = template.versions[0];
  const preset = getPresetSchemaBySlug(template.slug);
  const initialData = preset ? buildInitialInvitationData(preset) : {};
  const initialSections = preset ? buildInitialSectionStates(preset) : [];
  const now = new Date();
  const expiresAt = new Date(
    now.getTime() + parsed.data.activeDays * 24 * 60 * 60 * 1000
  );

  const clientOrder = {
    source: "WHATSAPP",
    clientName: parsed.data.clientName || "",
    clientWhatsapp: parsed.data.clientWhatsapp || "",
    packageName: parsed.data.packageName || "Terima Beres",
    activeDays: parsed.data.activeDays,
    createdAt: now.toISOString(),
  };

  const created = await db.$transaction(async (tx) => {
    const inv = await tx.invitation.create({
      data: {
        userId: session.user.id,
        categoryId: template.categoryId,
        templateId: template.id,
        templateVersionId: version.id,
        title: parsed.data.title,
        slug: finalSlug,
        status: "DRAFT",
        expiresAt,
        themeConfig: (preset?.designConfig ?? {}) as object,
        extraData: { clientOrder } as object,
        lastSavedAt: now,
      },
    });

    const dataRows = Object.entries(initialData)
      .filter(([, val]) => val !== undefined)
      .map(([fieldKey, value]) => ({
        invitationId: inv.id,
        fieldKey,
        value: value as object,
      }));
    if (dataRows.length > 0) {
      await tx.invitationData.createMany({ data: dataRows });
    }

    if (initialSections.length > 0) {
      await tx.invitationSection.createMany({
        data: initialSections.map((sec) => ({
          invitationId: inv.id,
          sectionKey: sec.sectionKey,
          isVisible: sec.isVisible,
          sortOrder: sec.sortOrder,
        })),
      });
    }

    return inv;
  });

  await recordAuditLog({
    actorId: session.user.id,
    action: "ADMIN_CREATE_WHATSAPP_INVITATION",
    entityType: "Invitation",
    entityId: created.id,
    metadata: {
      slug: created.slug,
      templateSlug: template.slug,
      clientName: clientOrder.clientName,
      clientWhatsapp: clientOrder.clientWhatsapp,
      activeDays: parsed.data.activeDays,
    },
  });

  return NextResponse.json(
    {
      message: "Undangan klien WhatsApp berhasil dibuat.",
      invitation: {
        id: created.id,
        slug: created.slug,
        title: created.title,
      },
    },
    { status: 201 }
  );
}

export async function PATCH(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await request.json().catch(() => null);
    const parsed = invitationAdminSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Data tidak valid." }, { status: 400 });
    }

    const existing = await db.invitation.findFirst({
      where: { id: parsed.data.invitationId, deletedAt: null },
      select: {
        id: true,
        userId: true,
        title: true,
        slug: true,
        status: true,
        publishedAt: true,
        expiresAt: true,
        extraData: true,
      },
    });
    if (!existing) {
      return NextResponse.json(
        { error: "Undangan tidak ditemukan." },
        { status: 404 }
      );
    }

    const now = new Date();
    let publishData: { publishedAt?: Date; expiresAt?: Date } = {};

    if (parsed.data.status === "PUBLISHED") {
      let targetExpiresAt = existing.expiresAt;
      if (!targetExpiresAt || targetExpiresAt <= now) {
        const pkgInfo = await getInvitationEntitlements(existing.id, now);
        if (pkgInfo.expiresAt && new Date(pkgInfo.expiresAt) > now) {
          targetExpiresAt = new Date(pkgInfo.expiresAt);
        } else {
          const extra = existing.extraData as {
            clientOrder?: { activeDays?: number };
          } | null;
          const activeDays =
            typeof extra?.clientOrder?.activeDays === "number" &&
            extra.clientOrder.activeDays >= 1
              ? extra.clientOrder.activeDays
              : 90;
          targetExpiresAt = new Date(now.getTime() + activeDays * 24 * 60 * 60 * 1000);
        }
      }
      publishData = {
        publishedAt: existing.publishedAt ?? now,
        expiresAt: targetExpiresAt,
      };
    }

    const updated = await db.invitation.update({
      where: { id: existing.id },
      data: {
        status: parsed.data.status,
        ...publishData,
      },
      select: { id: true, slug: true, status: true, expiresAt: true },
    });

    if (existing.userId !== session.user.id) {
      if (parsed.data.status === "PUBLISHED") {
        await createUserNotification({
          userId: existing.userId,
          type: "INVITATION_APPROVED",
          title: `Undangan "${existing.title}" Disetujui & Aktif`,
          body: `Admin telah menyetujui dan menerbitkan undangan Anda di /${existing.slug}.`,
          data: { invitationId: existing.id, slug: existing.slug },
        });
      } else if (existing.status === "READY" && parsed.data.status === "DRAFT") {
        await createUserNotification({
          userId: existing.userId,
          type: "INVITATION_REVISION_REQUESTED",
          title: `Undangan "${existing.title}" Perlu Revisi`,
          body:
            parsed.data.reason ||
            "Admin meminta Anda memeriksa kembali data/pembayaran sebelum undangan diterbitkan.",
          data: { invitationId: existing.id, slug: existing.slug },
        });
      }
    }

    await recordAuditLog({
      actorId: session.user.id,
      action: `INVITATION_${parsed.data.status}`,
      entityType: "Invitation",
      entityId: updated.id,
      metadata: {
        slug: updated.slug,
        status: updated.status,
        reason: parsed.data.reason,
      },
    });

    return NextResponse.json({
      invitation: {
        ...updated,
        expiresAt: updated.expiresAt?.toISOString() ?? null,
      },
    });
  } catch (error) {
    console.error("PATCH /api/admin/invitations failed:", error);
    return NextResponse.json(
      { error: "Gagal memperbarui status undangan." },
      { status: 500 }
    );
  }
}
