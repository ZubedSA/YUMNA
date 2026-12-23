# YUMNA — Platform Undangan Digital Multi-Kategori

Platform SaaS undangan digital berbasis Next.js (App Router), TypeScript, Tailwind CSS, Neon PostgreSQL, Prisma ORM, dan Auth.js.

## Status Implementasi

### Phase 1 — Foundation (Selesai)
- Next.js 16 + TypeScript (`strict: true`) + Tailwind CSS v4.
- Skema Prisma lengkap (`prisma/schema.prisma`) sesuai PRD Bagian 21.
- Seed data (`prisma/seed.ts`): akun admin default, kategori dinamis, template + fitur + versi publikasi awal, paket + fitur, FAQ, dan testimoni.
- Auth.js (`src/lib/auth.ts`) + RBAC helpers (`src/lib/auth-helpers.ts`) + form login/registrasi interaktif + API `/api/auth/register` (Zod + `bcryptjs`).
- Endpoint `/api/health` dan `/api/support` (validasi Zod + `SupportTicket`).

### Phase 2 — Public Platform (Selesai)
- Navigasi & Footer responsif (`SiteHeader`, `SiteFooter`) dengan menu mobile.
- Homepage lengkap (`/`): Hero + preview undangan, Kategori dinamis, Template unggulan, Cara Kerja (4 langkah), Keunggulan, Paket & Harga, Testimoni, FAQ accordion, CTA.
- Katalog Kategori (`/categories`, `/categories/[slug]`).
- Katalog Template (`/templates`) dengan pencarian, filter kategori, dan pengurutan (Unggulan, Terpopuler, Terbaru, Harga).
- Detail Template (`/templates/[slug]`) & Demo Interaktif (`/templates/[slug]/demo`) dengan switcher Mobile/Desktop, countdown live, personalisasi `?to=`, simulasi amplop digital, RSVP & ucapan, serta toggle musik.
- Halaman Harga (`/pricing`), Tentang (`/about`), FAQ (`/faq`), Kontak (`/contact`), Kebijakan Privasi (`/privacy`), Ketentuan Layanan (`/terms`), dan `404` custom.
- SEO dasar: metadata per halaman, `/sitemap.xml`, dan `/robots.txt`.

> Repositori katalog (`src/modules/catalog/repository.ts`) selalu memprioritaskan query live dari Neon PostgreSQL. Jika `DATABASE_URL` belum dikonfigurasi, sistem menggunakan fallback data pratinjau agar halaman tetap dapat dibangun dan diuji.

## Cara Menjalankan

1. Salin environment variable:
   ```powershell
   Copy-Item .env.example .env
   ```
2. Isi `DATABASE_URL`, `DIRECT_URL` (Neon PostgreSQL), dan `AUTH_SECRET` pada file `.env`.
3. Generate Prisma Client, dorong skema, dan jalankan seed:
   ```powershell
   pnpm db:generate
   pnpm db:push
   pnpm db:seed
   ```
4. Jalankan server development:
   ```powershell
   pnpm dev
   ```
5. Build produksi (Windows):
   ```powershell
   pnpm exec next build --webpack
   ```

## Akun Admin Default (Development)

- Email: `admin@yumna.id`
- Password: `AdminYumna123!`

> Segera ubah password admin default sebelum masuk ke environment produksi.
# YUMNA
