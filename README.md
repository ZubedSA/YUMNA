# YUMNA — Platform Undangan Digital Sinematik & Multi-Kategori

Platform SaaS undangan digital berbasis **Next.js 16 (App Router)**, **TypeScript (`strict: true`)**, **Tailwind CSS v4**, **Prisma ORM**, **Neon PostgreSQL**, dan **Auth.js**.

## Fitur Utama

### 1. Platform Publik & Katalog
- **Homepage & Katalog Dinamis** (`/`, `/categories`, `/categories/[slug]`, `/templates`, `/templates/[slug]`, `/templates/[slug]/demo`) dengan pencarian, filter kategori, dan pengurutan.
- **27 Template Eksklusif** lintas 9 kategori: Pernikahan, Ulang Tahun (dewasa & anak), Wisuda, Aqiqah, Khitanan, Pengajian, Baby Shower, Lamaran & Tunangan, serta Acara Keluarga.
- **13 Gaya Animasi Sinematik GPU** (`royal_curtain`, `botanical_drift`, `editorial_shutter`, `celestial_sparkle`, `cloud_storybook`, `playful_spring`, `serene_arch`, `silk_ribbon`, `paper_fold`, `cinema_pan`, `velvet_bloom`, `golden_glide`, `prism_flip`).
- **Layanan Terima Beres WhatsApp** — pop-up & tombol mengambang terhubung ke admin (`081717594886`) tanpa wajib membuat akun.
- **Branding Resmi & SEO**: logo resmi YUMNA, `favicon.ico`, `icon.png`, `apple-icon.png`, kartu share `opengraph-image.png` (1200×630), metadata `OpenGraph` & `Twitter Card` pada layout utama, katalog template, kategori, dan halaman undangan publik, plus `/sitemap.xml` & `/robots.txt`.

### 2. Invitation Studio & Pengalaman Pelanggan
- **Studio Edit 4 Tab** (`/studio`): *Konten*, *Desain*, *Animasi*, dan *Bagikan* dengan pratinjau live HP/Lebar, *Ulang Animasi*, *Tes Tamu*, dan panduan ukuran foto.
- **Mode Coba Tanpa Login**: pengguna bebas mencoba edit teks/warna sebelum masuk; login diminta saat menyimpan draft, mengunggah foto permanen, atau mengajukan publikasi.
- **Dashboard Pelanggan** (`/dashboard`): daftar undangan, kelola tamu (import massal, link personal `?to=`, share WhatsApp, export CSV RSVP), kelola media, notifikasi, profil, dan riwayat pesanan.
- **Pembayaran Manual & Publish Gate**: dukungan **DANA / QRIS** dengan unggah bukti transfer; publikasi undangan aktif setelah disetujui admin & konfirmasi manual WhatsApp.

### 3. Panel Admin Lengkap (`/admin`)
- **Admin Template Builder** (Mode Sederhana & Mode Pro): kelola template, harga, kategori, tema, animasi, section/field dinamis, background per bagian, **upload foto langsung**, dan tombol 1-klik **Samakan dengan Foto Sampul**.
- **Operasional**: verifikasi pesanan & bukti bayar, manajemen paket & kupon, pengaturan DANA/QRIS, pengaturan WhatsApp Terima Beres, pengguna, tiket bantuan, audit log, dan **Auto-Cleanup 30 hari pasca-kedaluwarsa** (`/admin/cleanup` + cron harian `/api/cron/cleanup`).

> Repositori katalog (`src/modules/catalog/repository.ts`) memprioritaskan data live dari Neon PostgreSQL dan memakai fallback statis bila `DATABASE_URL` belum terjangkau saat build/preview.

## Cara Menjalankan di Lokal

1. Salin file environment variable:
   ```powershell
   Copy-Item .env.example .env
   ```
2. Isi variabel wajib di `.env` (`DATABASE_URL`, `DIRECT_URL`, `AUTH_SECRET`, `NEXT_PUBLIC_APP_URL`).
3. Generate Prisma Client, dorong skema, dan jalankan seed:
   ```powershell
   pnpm db:generate
   pnpm db:push
   pnpm db:seed
   ```
4. Jalankan development server:
   ```powershell
   pnpm dev
   ```

## Perintah Verifikasi

```powershell
pnpm test                        # Unit & integrasi (node:test via tsx)
pnpm run typecheck               # TypeScript strict check
pnpm exec next build --webpack   # Build produksi (Windows)
```

## Checklist Sebelum Deploy Produksi

- [ ] **Ubah password akun admin default** segera setelah login pertama.
- [ ] Isi `NEXT_PUBLIC_APP_URL` dengan domain produksi resmi (mis. `https://yumna.id`) agar URL `OpenGraph`, `canonical`, `sitemap.xml`, dan share WhatsApp akurat.
- [ ] Isi `AUTH_SECRET` acak yang kuat dan `CRON_SECRET` untuk mengamankan endpoint `/api/cron/cleanup`.
- [ ] *(Direkomendasikan)* Aktifkan env **Neon Object Storage / S3** agar foto unggahan pengguna tersimpan di object storage, bukan fallback di tabel PostgreSQL.
- [ ] Verifikasi nomor WhatsApp admin & data DANA/QRIS melalui panel **Admin → Pembayaran & WA Concierge**.
- [ ] Uji end-to-end di perangkat mobile asli: pilih template → coba edit → login → upload foto → checkout → verifikasi admin → publish → buka link `?to=Fulan` → kirim RSVP.
