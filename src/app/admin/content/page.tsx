import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth-helpers";
import { db } from "@/lib/db";
import { AdminShell } from "@/components/admin/admin-shell";
import { ContentManager } from "@/components/admin/content-manager";

export const metadata: Metadata = {
  title: "Admin — Konten Website",
};

export default async function AdminContentPage() {
  const session = await requireAdmin();

  const [faqs, testimonials] = await Promise.all([
    db.fAQ.findMany({ orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }] }),
    db.testimonial.findMany({
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    }),
  ]);

  return (
    <AdminShell adminEmail={session.user.email}>
      <div className="mb-6">
        <h1 className="font-display text-3xl font-bold text-stone-900">
          Konten Website Publik
        </h1>
        <p className="mt-1 text-sm text-stone-600">
          Kelola FAQ dan persetujuan testimoni yang tampil pada halaman publik.
        </p>
      </div>

      <ContentManager initialFaqs={faqs} initialTestimonials={testimonials} />
    </AdminShell>
  );
}
