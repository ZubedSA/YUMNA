import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { CACHE_TAGS, invalidateCacheTags } from "@/lib/cache";
import { db } from "@/lib/db";
import { recordAuditLog } from "@/lib/security";
import { slugify } from "@/lib/utils";

const categorySchema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(2).max(60),
  slug: z.string().trim().min(2).max(60).optional(),
  description: z.string().trim().max(400).optional().or(z.literal("")),
  status: z.enum(["DRAFT", "ACTIVE", "INACTIVE", "ARCHIVED"]).default("ACTIVE"),
  sortOrder: z.number().int().min(0).default(0),
});

async function requireAdminApi() {
  const session = await auth();
  if (!session?.user?.id || session.user.role !== "ADMIN") {
    return null;
  }
  return session;
}

export async function GET() {
  const session = await requireAdminApi();
  if (!session) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const categories = await db.category.findMany({
    where: { deletedAt: null },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    include: {
      _count: { select: { templates: true, invitations: true } },
    },
  });

  return NextResponse.json({ categories });
}

export async function POST(request: Request) {
  const session = await requireAdminApi();
  if (!session) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await request.json();
  const parsed = categorySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Data kategori tidak valid." }, { status: 400 });
  }

  const finalSlug = slugify(parsed.data.slug || parsed.data.name);
  const exists = await db.category.findUnique({ where: { slug: finalSlug } });
  if (exists) {
    return NextResponse.json({ error: "Slug kategori sudah digunakan." }, { status: 409 });
  }

  const created = await db.category.create({
    data: {
      name: parsed.data.name,
      slug: finalSlug,
      description: parsed.data.description || null,
      status: parsed.data.status,
      sortOrder: parsed.data.sortOrder,
    },
  });

  await recordAuditLog({
    actorId: session.user.id,
    action: "CATEGORY_CREATE",
    entityType: "Category",
    entityId: created.id,
    metadata: { name: created.name, slug: created.slug },
  });

  invalidateCacheTags(
    CACHE_TAGS.categories,
    CACHE_TAGS.templates,
    CACHE_TAGS.templateSchemas
  );
  return NextResponse.json({ category: created }, { status: 201 });
}

export async function PATCH(request: Request) {
  const session = await requireAdminApi();
  if (!session) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await request.json();
  const parsed = categorySchema.safeParse(body);
  if (!parsed.success || !parsed.data.id) {
    return NextResponse.json({ error: "Data pembaruan kategori tidak valid." }, { status: 400 });
  }

  const updated = await db.category.update({
    where: { id: parsed.data.id },
    data: {
      name: parsed.data.name,
      description: parsed.data.description || null,
      status: parsed.data.status,
      sortOrder: parsed.data.sortOrder,
    },
  });

  await recordAuditLog({
    actorId: session.user.id,
    action: "CATEGORY_UPDATE",
    entityType: "Category",
    entityId: updated.id,
    metadata: { status: updated.status, sortOrder: updated.sortOrder },
  });

  invalidateCacheTags(
    CACHE_TAGS.categories,
    CACHE_TAGS.templates,
    CACHE_TAGS.templateSchemas
  );
  return NextResponse.json({ category: updated });
}

export async function DELETE(request: Request) {
  const session = await requireAdminApi();
  if (!session) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "ID wajib diisi." }, { status: 400 });

  const relations = await db.category.findUnique({
    where: { id },
    include: { _count: { select: { templates: true, invitations: true } } },
  });

  if (!relations) {
    return NextResponse.json({ error: "Kategori tidak ditemukan." }, { status: 404 });
  }

  if (relations._count.templates > 0 || relations._count.invitations > 0) {
    return NextResponse.json(
      {
        error:
          "Kategori masih terhubung dengan template atau undangan. Nonaktifkan saja agar data historis tetap aman.",
      },
      { status: 409 }
    );
  }

  await db.category.update({
    where: { id },
    data: { deletedAt: new Date(), status: "ARCHIVED" },
  });

  await recordAuditLog({
    actorId: session.user.id,
    action: "CATEGORY_ARCHIVE",
    entityType: "Category",
    entityId: id,
  });

  invalidateCacheTags(
    CACHE_TAGS.categories,
    CACHE_TAGS.templates,
    CACHE_TAGS.templateSchemas
  );
  return NextResponse.json({ message: "Kategori diarsipkan." });
}
