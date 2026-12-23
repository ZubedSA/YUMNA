# YUMNA
## PRODUCT REQUIREMENT DOCUMENT
### Spesifikasi Lengkap Produk dan Sistem

**Versi:** 1.0  
**Status:** Draft Spesifikasi Lengkap  
**Kategori:** SaaS Digital Invitation Platform  
**Target Platform:** Web Application, Mobile Responsive  
**Bahasa Utama:** Indonesia  
**Target Pasar Awal:** Indonesia

---

# 1. EXECUTIVE SUMMARY

## 1.1 Deskripsi Produk

YUMNA adalah platform undangan digital yang memungkinkan masyarakat membuat undangan untuk berbagai jenis acara secara mandiri melalui website.

Pelanggan dapat memilih kategori acara, memilih desain template, mengisi informasi, mengunggah foto, menyesuaikan tampilan, melihat pratinjau, melakukan pembayaran, dan menerbitkan undangan dengan tautan khusus.

YUMNA tidak dibatasi pada undangan pernikahan. Platform harus mendukung berbagai kebutuhan acara melalui sistem kategori dan template yang fleksibel.

Contoh kategori:
- Pernikahan.
- Ulang tahun.
- Pengajian.
- Aqiqah.
- Khitanan.
- Wisuda.
- Baby shower.
- Acara keluarga.
- Peresmian.
- Acara organisasi.
- Kategori lainnya.

Kategori dan template harus dapat dikelola administrator melalui dashboard tanpa mengharuskan perubahan kode aplikasi untuk setiap penambahan kategori atau template.

## 1.2 Visi

Menjadi platform undangan digital yang memudahkan siapa pun membuat undangan berkualitas profesional untuk berbagai acara.

## 1.3 Misi

1. Menyediakan desain undangan berkualitas.
2. Mempermudah proses pembuatan undangan.
3. Memberikan fleksibilitas dalam personalisasi.
4. Menyediakan pengalaman penggunaan yang baik di perangkat mobile.
5. Mengembangkan sistem template yang dapat terus bertambah.
6. Menyediakan layanan yang aman, stabil, dan mudah dikembangkan.

## 1.4 Nilai Utama Produk

- Mudah digunakan.
- Desain profesional.
- Fleksibel.
- Multi-kategori.
- Responsif.
- Cepat.
- Aman.
- Dapat dikembangkan.

---

# 2. PRODUCT SCOPE

## 2.1 Ruang Lingkup Produk

YUMNA terdiri dari empat sistem utama:

1. Public Website.
2. Administrator Dashboard.
3. Customer Dashboard dan Invitation Studio.
4. Public Invitation Website.

Keempatnya dapat dibangun dalam satu aplikasi Next.js dengan pemisahan modul dan route yang jelas.

## 2.2 Di Luar Ruang Lingkup MVP

Fitur berikut tidak wajib tersedia pada peluncuran pertama:
- Aplikasi Android dan iOS native.
- Marketplace template dari desainer eksternal.
- Sistem afiliasi.
- Program reseller.
- Multi-vendor.
- Editor grafis bebas seperti Photoshop.
- AI pembuat desain otomatis.
- Sistem white-label untuk pihak ketiga.

Fitur tersebut dapat dipertimbangkan setelah produk utama stabil.

---

# 3. TARGET PENGGUNA

## 3.1 Pengunjung

Pengunjung merupakan pengguna yang belum memiliki akun.

Kebutuhan:
- Mengenal layanan YUMNA.
- Melihat kategori.
- Melihat pilihan template.
- Mencoba demo.
- Mengetahui harga.
- Memulai pembuatan undangan.

## 3.2 Pelanggan

Pelanggan merupakan pengguna yang membuat dan mengelola undangan.

Kebutuhan:
- Memilih template.
- Mengedit informasi.
- Mengunggah media.
- Mengatur tampilan.
- Menyimpan pekerjaan.
- Melakukan pembayaran.
- Menerbitkan undangan.
- Membagikan undangan.
- Memantau RSVP dan ucapan.

## 3.3 Administrator

Administrator merupakan pengelola platform.

Kebutuhan:
- Mengelola kategori dan template.
- Mengelola pelanggan.
- Mengelola transaksi.
- Mengelola paket dan harga.
- Memantau undangan.
- Mengelola konten website.
- Memantau operasional bisnis.

## 3.4 Matriks Hak Akses

| Fitur | Pengunjung | Pelanggan | Admin |
|---|---|---|---|
| Melihat homepage | Ya | Ya | Ya |
| Melihat kategori | Ya | Ya | Ya |
| Melihat template | Ya | Ya | Ya |
| Melihat demo | Ya | Ya | Ya |
| Mengedit undangan | Terbatas/demo | Ya | Sesuai kebutuhan |
| Menyimpan undangan | Tidak | Ya | Ya |
| Membayar | Tidak | Ya | Monitoring |
| Mengelola pesanan | Tidak | Milik sendiri | Semua |
| Mengelola template | Tidak | Tidak | Ya |
| Mengelola kategori | Tidak | Tidak | Ya |
| Mengelola pelanggan | Tidak | Profil sendiri | Semua |
| Mengelola konten | Tidak | Tidak | Ya |

Administrator tidak boleh mendapatkan akses untuk melihat atau mengubah data sensitif pelanggan tanpa kebutuhan operasional dan izin yang sesuai.

---

# 4. STRUKTUR APLIKASI

## 4.1 Public Website

Halaman:
- Homepage.
- Kategori.
- Daftar template.
- Detail template.
- Demo template.
- Harga.
- Tentang YUMNA.
- FAQ.
- Kontak.
- Kebijakan privasi.
- Ketentuan layanan.
- Login.
- Registrasi.

## 4.2 Administrator Dashboard

Modul:
- Dashboard.
- Kategori.
- Template.
- Template Components.
- Paket dan harga.
- Pelanggan.
- Pesanan.
- Pembayaran.
- Undangan.
- Kupon.
- Konten website.
- Media.
- Laporan.
- Audit log.
- Pengaturan.

## 4.3 Customer Dashboard

Modul:
- Ringkasan akun.
- Daftar undangan.
- Buat undangan.
- Pesanan.
- Pembayaran.
- Profil.
- Bantuan.

## 4.4 Invitation Studio

Modul:
- Pemilihan template.
- Formulir informasi.
- Editor visual.
- Pengelolaan section.
- Media manager.
- Live preview.
- Pengaturan tautan.
- Pengaturan publikasi.

## 4.5 Public Invitation

Halaman undangan yang dapat dibuka oleh siapa saja melalui URL publik.

Sistem harus merender tampilan berdasarkan:
- Template.
- Konfigurasi template.
- Data undangan.
- Pengaturan pelanggan.
- Status publikasi.
- Personalisasi penerima jika tersedia.

---

# 5. HOMEPAGE DAN PUBLIC WEBSITE

## 5.1 Homepage

Homepage harus memiliki:

### Navigation
- Logo YUMNA.
- Beranda.
- Kategori.
- Template.
- Harga.
- Tentang.
- Login.
- Tombol buat undangan.

### Hero Section
- Headline utama.
- Deskripsi singkat.
- Tombol mulai membuat undangan.
- Visual produk atau contoh undangan.

### Kategori Undangan
Menampilkan kategori aktif yang dikelola administrator.

### Template Pilihan
Menampilkan template unggulan.

### Cara Kerja
Menjelaskan proses:
1. Pilih template.
2. Isi informasi.
3. Sesuaikan desain.
4. Terbitkan undangan.

### Keunggulan
Menampilkan manfaat YUMNA.

### Harga
Menampilkan paket dan fitur.

### Testimoni
Menampilkan testimoni yang telah disetujui administrator.

### FAQ
Pertanyaan umum mengenai penggunaan layanan.

### Footer
- Logo.
- Informasi perusahaan.
- Kontak.
- Media sosial.
- Kebijakan privasi.
- Ketentuan layanan.

## 5.2 Katalog Kategori

Fitur:
- Menampilkan kategori aktif.
- Gambar kategori.
- Nama dan deskripsi.
- Jumlah template tersedia.
- Navigasi ke kategori.

Kategori kosong sebaiknya tidak menampilkan katalog yang membingungkan.

## 5.3 Katalog Template

Fitur:
- Thumbnail.
- Nama template.
- Kategori.
- Harga atau label paket.
- Badge unggulan jika diatur admin.
- Tombol lihat demo.
- Tombol gunakan template.

Filter:
- Kategori.
- Harga.
- Popularitas.
- Terbaru.
- Unggulan.

Pengurutan harus menggunakan konfigurasi administrator atau data yang benar-benar tersedia.

## 5.4 Detail Template

Menampilkan:
- Nama template.
- Deskripsi.
- Gambar preview.
- Demo interaktif.
- Fitur yang didukung.
- Kategori.
- Harga.
- Tombol gunakan template.

## 5.5 Demo Template

Demo harus menggunakan data contoh, bukan data pribadi pelanggan.

Fitur:
- Tampilan mobile.
- Tampilan desktop.
- Interaksi section.
- Navigasi undangan.
- Countdown jika tersedia.
- Galeri jika tersedia.
- RSVP jika tersedia.
- Musik jika tersedia.

---

# 6. SISTEM KATEGORI DINAMIS

Kategori merupakan entitas yang dapat dikelola melalui dashboard admin.

## 6.1 Data Kategori

Setiap kategori memiliki:
- ID.
- Nama.
- Slug.
- Deskripsi.
- Gambar.
- Status.
- Urutan.
- Metadata.
- Waktu pembuatan.
- Waktu pembaruan.

## 6.2 Fitur Admin

Admin dapat:
- Menambah kategori.
- Mengubah kategori.
- Menghapus kategori sesuai aturan relasi.
- Mengaktifkan kategori.
- Menonaktifkan kategori.
- Mengatur urutan.
- Mengubah gambar.
- Mengubah deskripsi.
- Melihat jumlah template.

## 6.3 Business Rules

1. Slug kategori harus unik.
2. Kategori nonaktif tidak tampil di katalog publik.
3. Template yang terhubung tidak boleh kehilangan data.
4. Undangan lama tetap dapat mengakses kategori asal sebagai data historis.
5. Kategori dengan relasi aktif tidak boleh dihapus secara sembarangan.
6. Penambahan kategori baru tidak membutuhkan perubahan kode aplikasi.

---

# 7. TEMPLATE MANAGEMENT SYSTEM

## 7.1 Konsep Utama

YUMNA menggunakan sistem template berbasis konfigurasi dan komponen.

Template tidak boleh dibuat sebagai kumpulan halaman statis yang setiap kali memerlukan coding ulang untuk memasukkan data pelanggan.

Sistem harus memisahkan:

**Template Definition**
Mengatur struktur dan desain undangan.

**Template Components**
Mengatur bagian-bagian visual dan interaksi.

**Invitation Data**
Menyimpan informasi milik pelanggan.

**Template Configuration**
Mengatur nilai tampilan yang dapat diubah pelanggan.

## 7.2 Struktur Template

Setiap template memiliki:
- ID template.
- Nama.
- Slug.
- Kategori.
- Deskripsi.
- Thumbnail.
- Demo URL atau konfigurasi demo.
- Harga atau paket.
- Status.
- Versi template.
- Daftar section.
- Daftar field.
- Konfigurasi desain.
- Metadata.

## 7.3 Template Builder untuk Admin

Admin dapat mengelola:
- Informasi template.
- Kategori.
- Thumbnail.
- Demo.
- Harga.
- Status.
- Urutan section.
- Section yang tersedia.
- Field input.
- Fitur.
- Konfigurasi desain.

Penting: template builder tidak harus berupa visual drag-and-drop pada MVP. Admin dapat mengelola template melalui konfigurasi terstruktur yang tervalidasi.

## 7.4 Template Components

Contoh komponen:

**Komponen umum**
- Cover.
- Judul acara.
- Profil.
- Foto utama.
- Detail acara.
- Lokasi.
- Galeri.
- Video.
- Countdown.
- RSVP.
- Guestbook.
- Musik.
- Penutup.

**Komponen pernikahan**
- Profil mempelai.
- Orang tua.
- Akad.
- Resepsi.
- Kisah cinta.
- Hadiah digital.

**Komponen ulang tahun**
- Nama yang berulang tahun.
- Umur.
- Tema.
- Jadwal acara.
- Informasi lokasi.
- Konfirmasi kehadiran.

**Komponen pengajian**
- Nama acara.
- Nama penceramah.
- Tema kajian.
- Jadwal.
- Lokasi.
- Informasi panitia.

Komponen lain dapat ditambahkan sesuai kategori dan kebutuhan desain.

## 7.5 Field Definition

Setiap field memiliki:
- Field key.
- Label.
- Tipe input.
- Placeholder.
- Required atau optional.
- Default value.
- Validasi.
- Help text.
- Urutan.
- Kondisi tampil.
- Kelompok field.

Jenis input:
- Text.
- Textarea.
- Number.
- Date.
- Time.
- DateTime.
- URL.
- Email.
- Phone.
- Image.
- Video.
- File.
- Color.
- Select.
- Multi-select.
- Boolean.
- Repeater.
- Rich text terbatas.

## 7.6 Template Versioning

Setiap perubahan struktur template harus memiliki versi.

Ketika administrator memperbarui template:
- Undangan yang sudah diterbitkan tidak boleh rusak.
- Versi template yang digunakan undangan harus dapat diidentifikasi.
- Perubahan struktur harus memiliki mekanisme kompatibilitas.
- Data pelanggan tidak boleh hilang.
- Migrasi konfigurasi harus dilakukan secara terkontrol.

## 7.7 Penggantian Template

Pelanggan dapat mengganti template sesuai aturan produk.

Ketika mengganti template:
1. Sistem membaca data undangan.
2. Sistem membaca struktur template tujuan.
3. Sistem memetakan field yang kompatibel.
4. Field yang tidak kompatibel disimpan sebagai data yang belum digunakan.
5. Pelanggan melihat preview.
6. Perubahan baru disimpan setelah dikonfirmasi.

Pergantian template tidak boleh menghapus data yang sebelumnya telah diisi.

---

# 8. CUSTOMER DASHBOARD

## 8.1 Dashboard Utama

Menampilkan:
- Selamat datang.
- Total undangan.
- Undangan aktif.
- Draft.
- Pesanan menunggu pembayaran.
- Undangan kedaluwarsa.
- Aktivitas terbaru.
- Tombol buat undangan.

## 8.2 Daftar Undangan

Setiap item menampilkan:
- Nama acara.
- Kategori.
- Template.
- Status.
- Tanggal acara.
- Tanggal pembuatan.
- Masa aktif.
- URL jika sudah diterbitkan.

Aksi:
- Edit.
- Preview.
- Salin tautan.
- Bagikan.
- Kelola tamu.
- Lihat statistik.
- Perpanjang jika tersedia.
- Hapus draft sesuai aturan.

## 8.3 Profil Pelanggan

Data:
- Nama.
- Email.
- Nomor telepon.
- Password.
- Tanggal pendaftaran.
- Status akun.

Pelanggan dapat memperbarui informasi profil dengan proses validasi.

## 8.4 Riwayat Pesanan

Menampilkan:
- Nomor pesanan.
- Template.
- Paket.
- Total harga.
- Status pembayaran.
- Tanggal transaksi.
- Detail transaksi.

---

# 9. INVITATION STUDIO

## 9.1 Tujuan

Invitation Studio merupakan pusat pembuatan dan pengeditan undangan.

Studio harus mudah digunakan oleh pengguna nonteknis, khususnya melalui smartphone.

## 9.2 Layout Editor

Rekomendasi tampilan:
- Header navigasi.
- Panel formulir.
- Area preview.
- Tombol simpan.
- Tombol preview penuh.
- Status penyimpanan.

Pada perangkat mobile, panel formulir dan preview harus menggunakan layout yang tidak membuat pengguna kesulitan mengedit.

## 9.3 Form Editor

Formulir harus dibangun berdasarkan konfigurasi template.

Contoh kategori pernikahan:
- Nama mempelai pria.
- Nama mempelai wanita.
- Nama orang tua.
- Foto.
- Tanggal akad.
- Tanggal resepsi.
- Lokasi.
- Deskripsi.

Contoh kategori ulang tahun:
- Nama.
- Usia.
- Foto.
- Tema acara.
- Tanggal.
- Waktu.
- Lokasi.
- Informasi tambahan.

Form tidak boleh menggunakan satu struktur tetap untuk seluruh kategori.

## 9.4 Visual Editor

Fitur yang dapat disediakan berdasarkan kemampuan template:
- Mengubah teks.
- Mengubah foto.
- Mengatur crop.
- Mengubah warna.
- Mengubah font.
- Mengatur posisi elemen yang diizinkan.
- Mengatur background.
- Menampilkan atau menyembunyikan section.
- Mengatur urutan section jika diizinkan.

Tidak semua elemen desain harus dapat diedit secara bebas.

Setiap template menentukan batas personalisasinya.

## 9.5 Section Manager

Pelanggan dapat:
- Melihat daftar section.
- Menyembunyikan section opsional.
- Mengaktifkan section yang tersedia.
- Mengubah urutan jika diizinkan.
- Mengedit konten section.

Section wajib tidak boleh dinonaktifkan.

## 9.6 Media Manager

Fitur:
- Upload.
- Preview.
- Replace.
- Delete.
- Crop.
- Reorder.
- Validasi format.
- Validasi ukuran.

Jenis media:
- JPG.
- JPEG.
- PNG.
- WebP.
- Format video yang didukung.
- Audio yang diizinkan.

Ketentuan:
- File disimpan di Cloudflare R2.
- Database hanya menyimpan referensi dan metadata.
- Sistem memvalidasi file berdasarkan MIME type dan ukuran.
- Nama file harus dibuat aman.
- Upload harus memiliki batas penggunaan.
- Media pelanggan tidak boleh dapat diakses pelanggan lain melalui akses yang tidak sah.

## 9.7 Live Preview

Preview harus menampilkan hasil sesuai desain template.

Perubahan pada formulir harus diperbarui pada preview.

Preview tidak boleh mengubah data permanen sebelum proses penyimpanan.

## 9.8 Autosave

Rekomendasi:
- Autosave menggunakan mekanisme debounce.
- Terdapat indikator menyimpan.
- Terdapat indikator tersimpan.
- Jika gagal, pengguna mendapat informasi.
- Perubahan tidak boleh diam-diam hilang.
- Sistem menangani konflik ketika undangan diedit dari lebih dari satu perangkat.

## 9.9 Draft

Pelanggan dapat menyimpan undangan dalam status draft.

Draft:
- Belum dapat diakses publik.
- Dapat diedit.
- Dapat dihapus sesuai aturan.
- Tidak boleh muncul pada katalog publik.

---

# 10. SISTEM PEMESANAN

## 10.1 Alur Pemesanan

1. Pelanggan memilih kategori.
2. Pelanggan memilih template.
3. Pelanggan melihat demo.
4. Pelanggan memulai pembuatan.
5. Pelanggan mengisi informasi.
6. Pelanggan melakukan personalisasi.
7. Pelanggan melihat preview.
8. Pelanggan memilih paket.
9. Sistem membuat pesanan.
10. Pelanggan melakukan pembayaran.
11. Sistem memverifikasi pembayaran.
12. Sistem mengaktifkan hak produk.
13. Undangan dapat diterbitkan.

## 10.2 Status Pesanan

- DRAFT.
- PENDING_PAYMENT.
- PAID.
- PROCESSING.
- COMPLETED.
- CANCELLED.
- EXPIRED.
- REFUNDED.

## 10.3 Order Detail

Setiap pesanan menyimpan:
- Nomor pesanan.
- Pelanggan.
- Undangan.
- Template.
- Paket.
- Harga saat transaksi.
- Diskon.
- Total pembayaran.
- Status.
- Tanggal transaksi.
- Riwayat perubahan status.

Harga transaksi harus disimpan sebagai snapshot agar perubahan harga produk tidak mengubah transaksi lama.

---

# 11. SISTEM PEMBAYARAN

## 11.1 Payment Gateway

Integrasi awal direncanakan menggunakan Midtrans.

## 11.2 Metode Pembayaran

Metode mengikuti metode yang tersedia dan aktif pada akun merchant, misalnya:
- QRIS.
- Virtual Account.
- E-wallet.
- Metode lain yang disetujui merchant.

## 11.3 Alur Pembayaran

1. Server membuat transaksi.
2. Sistem mendapatkan instruksi pembayaran.
3. Pelanggan menyelesaikan pembayaran.
4. Gateway mengirim notifikasi.
5. Server memverifikasi notifikasi.
6. Status transaksi diperbarui.
7. Sistem mengaktifkan produk sesuai ketentuan.
8. Pelanggan menerima informasi transaksi.

## 11.4 Aturan Keamanan

- Jangan mempercayai status pembayaran dari browser.
- Verifikasi notifikasi di server.
- Validasi signature.
- Gunakan idempotency untuk mencegah transaksi ganda.
- Simpan referensi transaksi gateway.
- Catat setiap perubahan status.
- Sediakan proses rekonsiliasi transaksi.

## 11.5 Refund

Refund harus memiliki alur dan status tersendiri.

Administrator tidak boleh mengubah status menjadi refunded tanpa catatan dan proses yang dapat diaudit.

---

# 12. SISTEM PAKET DAN HARGA

## 12.1 Paket

Administrator dapat membuat paket secara dinamis.

Contoh simulasi:
- Basic: Rp39.000.
- Premium: Rp69.000.
- Exclusive: Rp99.000.

Harga bukan ketetapan final dan perlu riset pasar.

## 12.2 Fitur Paket

Paket dapat mengatur:
- Masa aktif.
- Jumlah foto.
- Jumlah video.
- Fitur RSVP.
- Buku tamu.
- Musik.
- Hadiah digital.
- Personalisasi tamu.
- Statistik.
- Fitur tambahan.

## 12.3 Aturan Paket

- Paket yang dinonaktifkan tidak tersedia untuk pembelian baru.
- Pesanan lama tetap menyimpan hak paket yang telah dibeli.
- Perubahan paket tidak boleh mengubah hak transaksi sebelumnya secara otomatis.
- Upgrade dan perpanjangan harus memiliki transaksi tersendiri.

---

# 13. SISTEM PUBLIKASI UNDANGAN

## 13.1 URL

Contoh:

yumna.id/nayla-rofii

Setiap undangan memiliki slug unik.

## 13.2 Personalisasi Tamu

Contoh:

yumna.id/nayla-rofii?to=Subaidi

Nama penerima dapat ditampilkan pada cover undangan jika template mendukungnya.

## 13.3 Pengaturan URL

Pelanggan dapat:
- Melihat URL.
- Menyalin URL.
- Membagikan URL.
- Mengubah slug jika diizinkan.
- Melihat preview publik.

Slug harus memiliki validasi keunikan dan aturan karakter.

## 13.4 Status Undangan

- DRAFT.
- READY.
- PUBLISHED.
- SUSPENDED.
- EXPIRED.
- ARCHIVED.

## 13.5 Masa Aktif

Masa aktif ditentukan berdasarkan produk atau paket.

Ketika masa aktif berakhir:
- Undangan berubah menjadi EXPIRED.
- Halaman publik mengikuti kebijakan produk.
- Data tetap tersimpan selama masa retensi.
- Pelanggan dapat memperpanjang jika fitur tersedia.

## 13.6 SEO dan Social Sharing

Setiap halaman undangan dapat memiliki:
- Title.
- Description.
- Open Graph image.
- Metadata.
- Canonical URL.

Data pribadi tidak boleh bocor melalui metadata atau halaman yang tidak semestinya.

---

# 14. SISTEM RSVP

## 14.1 Formulir RSVP

Field:
- Nama tamu.
- Status kehadiran.
- Jumlah kehadiran.
- Pesan opsional.

## 14.2 Status RSVP

- HADIR.
- TIDAK_HADIR.
- MASIH_RAGU jika diaktifkan.

## 14.3 Dashboard RSVP

Pelanggan dapat melihat:
- Total RSVP.
- Jumlah hadir.
- Jumlah tidak hadir.
- Jumlah belum pasti.
- Daftar tamu.
- Tanggal konfirmasi.

## 14.4 Validasi

- RSVP hanya dapat dikirim pada undangan yang aktif dan mendukung fitur tersebut.
- Spam harus dibatasi.
- Jumlah kehadiran memiliki batas yang dapat dikonfigurasi.
- Perubahan RSVP harus dicatat sesuai kebutuhan.

---

# 15. SISTEM BUKU TAMU

## 15.1 Fitur

Penerima dapat menulis ucapan.

Data:
- Nama.
- Isi pesan.
- Waktu.
- Status moderasi.

## 15.2 Moderasi

Administrator atau pemilik undangan dapat mengatur moderasi sesuai kebijakan.

Status:
- PENDING.
- APPROVED.
- REJECTED.
- HIDDEN.

## 15.3 Perlindungan

- Rate limiting.
- Validasi teks.
- Proteksi spam.
- Sanitasi HTML.
- Batas panjang pesan.

---

# 16. SISTEM DAFTAR TAMU

Fitur ini direncanakan sebagai pengembangan penting untuk undangan personal.

## 16.1 Guest Management

Pelanggan dapat:
- Menambahkan tamu.
- Mengedit tamu.
- Menghapus tamu.
- Mengelompokkan tamu.
- Mengimpor data tamu.
- Mengekspor data tamu.

## 16.2 Personal Invitation Link

Setiap tamu dapat memiliki tautan personal.

Contoh:
- /nayla-rofii?to=Subaidi
- /nayla-rofii?to=Keluarga+Hadi

## 16.3 Bulk Guest Link

Sistem dapat menghasilkan tautan personal secara massal.

Pengembangan lanjutan:
- Import CSV/Excel.
- Generate link.
- Salin tautan.
- Integrasi WhatsApp untuk berbagi.

Pengiriman pesan otomatis melalui WhatsApp tidak termasuk MVP kecuali tersedia integrasi resmi yang disetujui.

---

# 17. ADMINISTRATOR DASHBOARD

## 17.1 Dashboard

Menampilkan:
- Total pelanggan.
- Total undangan.
- Total undangan aktif.
- Total pesanan.
- Transaksi berhasil.
- Pendapatan.
- Pembayaran pending.
- Template populer.
- Kategori populer.
- Aktivitas terbaru.

## 17.2 Kategori

CRUD kategori lengkap.

## 17.3 Template

CRUD template lengkap.

## 17.4 Paket dan Harga

CRUD paket, harga, masa aktif, dan fitur.

## 17.5 Pelanggan

Admin dapat:
- Melihat daftar pelanggan.
- Mencari pelanggan.
- Melihat detail.
- Melihat riwayat transaksi.
- Melihat undangan.
- Menonaktifkan akun berdasarkan prosedur.

## 17.6 Pesanan

Admin dapat:
- Melihat seluruh pesanan.
- Memfilter status.
- Melihat detail transaksi.
- Memantau pembayaran.
- Menangani pengaduan.
- Melihat histori perubahan.

## 17.7 Undangan

Admin dapat:
- Melihat daftar undangan.
- Melihat status.
- Melihat masa aktif.
- Menangguhkan undangan jika ada pelanggaran kebijakan.
- Mengaktifkan kembali sesuai prosedur.
- Melihat histori tindakan.

## 17.8 Konten Website

Admin dapat mengelola:
- Hero.
- Banner.
- FAQ.
- Testimoni.
- Halaman informasi.
- Informasi kontak.
- Promosi.

## 17.9 Kupon

Fitur:
- Membuat kode kupon.
- Persentase diskon.
- Diskon nominal.
- Masa berlaku.
- Batas penggunaan.
- Batas per pelanggan.
- Minimal transaksi.
- Status aktif.

## 17.10 Audit Log

Catat aktivitas penting:
- Login admin.
- Perubahan template.
- Perubahan harga.
- Perubahan pesanan.
- Tindakan terhadap pelanggan.
- Perubahan status undangan.
- Tindakan refund.

---

# 18. MEDIA STORAGE

## 18.1 Cloudflare R2

Semua file media pelanggan disimpan di Cloudflare R2.

Jenis file:
- Foto.
- Galeri.
- Video.
- Thumbnail.
- Audio.
- Aset desain.

## 18.2 Struktur Penyimpanan

Gunakan pemisahan berdasarkan pemilik dan jenis konten.

Contoh konseptual:

users/{userId}/invitations/{invitationId}/photos/
users/{userId}/invitations/{invitationId}/videos/
templates/{templateId}/assets/
categories/{categoryId}/images/

## 18.3 Ketentuan

- Validasi ukuran.
- Validasi MIME.
- Validasi ekstensi.
- Batas kuota.
- Pembuatan nama file aman.
- Penghapusan file yang tidak terpakai.
- Proteksi akses.
- Optimasi gambar.
- Backup sesuai kebutuhan.

Database menyimpan key, URL atau referensi file, ukuran, tipe, dan metadata.

---

# 19. NOTIFIKASI

## 19.1 Notifikasi Pelanggan

- Pendaftaran berhasil.
- Pesanan dibuat.
- Pembayaran berhasil.
- Pembayaran gagal.
- Undangan berhasil diterbitkan.
- Undangan mendekati kedaluwarsa.
- Undangan kedaluwarsa.
- RSVP baru.
- Ucapan baru.

## 19.2 Kanal

Tahap awal:
- Notifikasi di dashboard.
- Email.

Pengembangan lanjutan:
- WhatsApp resmi.
- Push notification.

Pengiriman notifikasi harus memiliki mekanisme retry dan pencatatan kegagalan.

---

# 20. SISTEM KEAMANAN

## 20.1 Authentication

- Login.
- Logout.
- Registrasi.
- Hash password.
- Reset password.
- Verifikasi email jika diberlakukan.
- Pengelolaan sesi.

## 20.2 Authorization

- Role-based access control.
- Validasi hak akses server-side.
- Isolasi data pelanggan.
- Perlindungan endpoint admin.

## 20.3 Data Security

- Validasi input.
- Sanitasi output.
- Perlindungan XSS.
- Perlindungan CSRF sesuai mekanisme autentikasi.
- Proteksi SQL injection melalui ORM dan query aman.
- Rate limiting.
- Secure headers.
- Pengelolaan secret melalui environment variables.

## 20.4 Payment Security

- Verifikasi signature.
- Idempotency.
- Rekonsiliasi.
- Audit log.
- Tidak mengandalkan status pembayaran dari frontend.

## 20.5 Upload Security

- Validasi konten file.
- Pembatasan ukuran.
- Penanganan nama file.
- Pembatasan jenis file.
- Proteksi akses file.

## 20.6 Privasi

- Pengumpulan data seperlunya.
- Kebijakan privasi.
- Kebijakan retensi.
- Mekanisme permintaan penghapusan data.
- Pembatasan akses internal.
- Perlindungan informasi pribadi pada undangan.

---

# 21. DATABASE REQUIREMENTS

Database menggunakan Neon PostgreSQL dan Prisma ORM.

Berikut entitas konseptual yang diperlukan.

## 21.1 Authentication

- User.
- Account.
- Session.
- VerificationToken.

## 21.2 Product Catalog

- Category.
- Template.
- TemplateVersion.
- TemplateSection.
- TemplateField.
- TemplateFeature.
- Package.
- PackageFeature.

## 21.3 Invitation

- Invitation.
- InvitationData.
- InvitationSection.
- InvitationAsset.
- InvitationVersion.
- InvitationGuest.
- InvitationRSVP.
- InvitationMessage.

## 21.4 Commerce

- Order.
- OrderItem.
- Payment.
- PaymentEvent.
- Coupon.
- CouponUsage.
- Subscription atau Entitlement jika model hak layanan memerlukannya.

## 21.5 Operations

- Notification.
- MediaAsset.
- AuditLog.
- SiteContent.
- FAQ.
- Testimonial.
- SupportTicket.

## 21.6 Relasi Penting

- Satu kategori dapat memiliki banyak template.
- Satu template dapat memiliki banyak versi.
- Satu versi template dapat memiliki banyak section.
- Satu section dapat memiliki banyak field.
- Satu pelanggan dapat memiliki banyak undangan.
- Satu undangan menggunakan satu versi template pada suatu waktu.
- Satu pelanggan dapat memiliki banyak pesanan.
- Satu pesanan dapat memiliki satu atau lebih item sesuai rancangan checkout.
- Satu pesanan dapat memiliki beberapa catatan event pembayaran.
- Satu undangan dapat memiliki banyak tamu.
- Satu undangan dapat memiliki banyak RSVP.
- Satu undangan dapat memiliki banyak pesan buku tamu.
- Satu undangan dapat memiliki banyak aset media.

## 21.7 Ketentuan Database

- Gunakan UUID atau identifier yang konsisten.
- Gunakan foreign key.
- Gunakan unique constraint.
- Gunakan index untuk kolom pencarian.
- Gunakan timestamp.
- Gunakan soft delete untuk data yang memerlukan histori.
- Gunakan transaksi database untuk proses penting.
- Simpan snapshot harga pada transaksi.
- Hindari menyimpan seluruh data aplikasi dalam satu kolom JSON tanpa struktur.
- Gunakan JSONB untuk konfigurasi dinamis yang memang membutuhkan fleksibilitas.

---

# 22. RECOMMENDED TECH STACK

| Kebutuhan | Teknologi |
|---|---|
| Bahasa | TypeScript |
| Framework | Next.js |
| UI | Tailwind CSS |
| Component UI | Komponen reusable |
| Database | Neon PostgreSQL |
| ORM | Prisma |
| Storage | Cloudflare R2 |
| Authentication | Auth.js |
| Payment | Midtrans |
| Validation | Zod |
| Hosting | Vercel |
| Monorepo | Turborepo |
| Email | Resend |
| Analytics | Vercel Analytics |

## 22.1 Arsitektur Awal

Mulai dengan satu aplikasi Next.js modular.

Pembagian route konseptual:

- / : public website.
- /templates : katalog.
- /admin : administrator.
- /dashboard : pelanggan.
- /studio : editor.
- /[slug] : halaman undangan publik.
- /api : backend endpoints.

Struktur modul harus dipisahkan agar pengembangan tidak menghasilkan satu kumpulan kode yang saling bergantung secara tidak terkontrol.

## 22.2 Prinsip Arsitektur

- Separation of concerns.
- Reusable components.
- Server-side validation.
- Typed data.
- Modular business logic.
- Consistent error handling.
- Database transaction.
- Centralized authorization.
- Versioned template rendering.

---

# 23. NON-FUNCTIONAL REQUIREMENTS

## 23.1 Performance

- Website harus ringan.
- Optimasi gambar.
- Lazy loading.
- Optimasi font.
- Minimalkan JavaScript yang tidak diperlukan.
- Query database efisien.
- Halaman undangan harus cepat dibuka.

## 23.2 Responsiveness

Dukungan:
- Smartphone.
- Tablet.
- Laptop.
- Desktop.

## 23.3 Accessibility

- Kontras warna memadai.
- Label input jelas.
- Navigasi dapat digunakan dengan keyboard.
- Alt text untuk gambar yang bermakna.
- Pesan error dapat dipahami.

## 23.4 Reliability

- Penanganan error.
- Retry untuk operasi yang aman diulang.
- Backup.
- Monitoring.
- Logging.
- Recovery dari kegagalan penyimpanan.

## 23.5 SEO

- Metadata dinamis.
- Sitemap.
- Robots configuration.
- Open Graph.
- Canonical URL.
- Structured data jika relevan.

---

# 24. ANALYTICS DAN BUSINESS METRICS

YUMNA perlu mengukur performa bisnis.

Metrik:
- Pengunjung website.
- Pengunjung katalog.
- Template yang paling sering dilihat.
- Jumlah pengguna yang memulai editor.
- Jumlah draft.
- Jumlah checkout.
- Conversion rate pembayaran.
- Pendapatan.
- Jumlah undangan diterbitkan.
- Jumlah undangan aktif.
- Jumlah RSVP.
- Penggunaan kupon.
- Tingkat pembatalan.

Analytics harus meminimalkan pengumpulan informasi pribadi yang tidak diperlukan.

---

# 25. EDGE CASE DAN BUSINESS RULES

Sistem wajib menangani kondisi berikut.

## 25.1 Pembayaran

- Pelanggan menutup halaman pembayaran.
- Pembayaran terlambat.
- Notifikasi gateway terkirim berulang.
- Status pembayaran berbeda antara gateway dan database.
- Pembayaran berhasil tetapi browser tidak kembali ke website.
- Transaksi kedaluwarsa.
- Refund.

## 25.2 Editor

- Internet terputus ketika menyimpan.
- Upload gagal.
- Pelanggan menutup browser sebelum autosave selesai.
- Dua perangkat mengedit undangan bersamaan.
- Template diperbarui saat pelanggan sedang mengedit.
- Pelanggan mengganti template.
- Field yang sebelumnya terisi tidak tersedia di template baru.

## 25.3 Publikasi

- Slug sudah digunakan.
- Undangan kedaluwarsa.
- Template dinonaktifkan.
- Akun ditangguhkan.
- Pelanggan mencoba membuka undangan yang belum diterbitkan.

## 25.4 Media

- File terlalu besar.
- Format tidak didukung.
- File rusak.
- Upload berhasil tetapi penyimpanan metadata gagal.
- Pengguna menghapus file yang masih digunakan.
- URL media tidak tersedia.

Semua kasus tersebut harus memiliki penanganan yang jelas dan tidak menyebabkan kehilangan data permanen secara tidak sengaja.

---

# 26. ACCEPTANCE CRITERIA

Produk belum dapat dinyatakan siap apabila persyaratan inti berikut belum terpenuhi.

## 26.1 Kategori

- Admin dapat membuat kategori.
- Admin dapat mengedit kategori.
- Admin dapat mengubah status kategori.
- Kategori tampil sesuai status.
- Kategori baru tidak memerlukan perubahan kode.

## 26.2 Template

- Admin dapat menambahkan template.
- Template dapat dihubungkan dengan kategori.
- Template memiliki konfigurasi section.
- Template memiliki konfigurasi field.
- Template dapat ditampilkan dalam katalog.
- Template dapat digunakan pelanggan.
- Versi template dapat diidentifikasi.

## 26.3 Editor

- Pelanggan dapat mengisi field.
- Form menyesuaikan template.
- Pelanggan dapat mengunggah media.
- Pelanggan dapat melihat preview.
- Data dapat disimpan.
- Perubahan template tidak menghapus data lama.

## 26.4 Pembayaran

- Pesanan dapat dibuat.
- Pembayaran dapat dilakukan.
- Status pembayaran diverifikasi server.
- Notifikasi berulang tidak menghasilkan transaksi ganda.
- Riwayat transaksi tersimpan.

## 26.5 Publikasi

- Undangan memiliki slug unik.
- Undangan dapat dibuka publik setelah diterbitkan.
- Undangan yang belum diterbitkan tidak dapat diakses publik.
- Halaman responsif.
- Personalisasi penerima berjalan jika diaktifkan.

## 26.6 Keamanan

- Pelanggan hanya dapat mengakses undangan sendiri.
- Endpoint admin dilindungi.
- Input tervalidasi.
- File upload tervalidasi.
- Pembayaran diverifikasi.
- Aktivitas penting tercatat.

---

# 27. TESTING STRATEGY

Pengujian harus dilakukan pada beberapa tingkat.

## 27.1 Unit Testing
Menguji:
- Validasi.
- Business logic.
- Perhitungan harga.
- Status pesanan.
- Status undangan.
- Template field mapping.

## 27.2 Integration Testing
Menguji:
- Database.
- Prisma.
- Authentication.
- Storage.
- Payment gateway.
- Notification.

## 27.3 End-to-End Testing
Menguji alur:
- Registrasi.
- Login.
- Pemilihan template.
- Pengeditan.
- Penyimpanan.
- Checkout.
- Pembayaran.
- Publikasi.
- RSVP.
- Buku tamu.

## 27.4 Security Testing
Menguji:
- Akses antar-pelanggan.
- Hak akses admin.
- Manipulasi request.
- Upload berbahaya.
- Callback pembayaran palsu.
- Rate limiting.

## 27.5 Device Testing
Pengujian pada:
- Android.
- iPhone.
- Desktop.
- Browser modern.

---

# 28. ROADMAP PENGEMBANGAN

## Phase 1 — Foundation

- Setup repository.
- Setup Next.js.
- Setup TypeScript.
- Setup Neon.
- Setup Prisma.
- Setup Auth.
- Struktur modular.
- Role dan permission.

## Phase 2 — Public Platform

- Homepage.
- Kategori.
- Katalog template.
- Detail template.
- Demo template.
- Halaman harga.

## Phase 3 — Template Engine

- Template schema.
- Template version.
- Section registry.
- Field registry.
- Dynamic form.
- Template renderer.

## Phase 4 — Customer System

- Dashboard pelanggan.
- Daftar undangan.
- Studio editor.
- Upload media.
- Preview.
- Autosave.

## Phase 5 — Commerce

- Paket.
- Order.
- Checkout.
- Midtrans.
- Payment verification.
- Riwayat transaksi.

## Phase 6 — Publishing

- Slug.
- Public invitation.
- Personal guest URL.
- RSVP.
- Buku tamu.
- Masa aktif.

## Phase 7 — Admin

- Dashboard admin.
- Kategori.
- Template.
- Pelanggan.
- Pesanan.
- Pembayaran.
- Konten.
- Statistik.

## Phase 8 — Stabilization

- Testing.
- Security review.
- Performance.
- Backup.
- Monitoring.
- Deployment.

---

# 29. MVP DEFINITION

Peluncuran pertama harus memprioritaskan fungsi inti, bukan seluruh fitur lanjutan.

## Fitur Wajib MVP

1. Homepage.
2. Kategori dinamis.
3. Katalog template.
4. Demo template.
5. Registrasi dan login.
6. Dashboard pelanggan.
7. Studio editor.
8. Dynamic form.
9. Upload foto.
10. Live preview.
11. Autosave.
12. Sistem order.
13. Pembayaran Midtrans.
14. Publikasi undangan.
15. URL unik.
16. Halaman undangan responsif.
17. Dashboard admin.
18. Manajemen kategori.
19. Manajemen template.
20. Manajemen pesanan.
21. Manajemen pelanggan.
22. Masa aktif.
23. Keamanan dasar.
24. Backup dan logging.

## Fitur Setelah MVP

- Import tamu massal.
- Statistik undangan.
- WhatsApp automation resmi.
- Upgrade paket.
- Perpanjangan otomatis.
- Kupon kompleks.
- AI assistant.
- Marketplace desainer.
- Multi-admin dengan permission granular.

---

# 30. KEPUTUSAN PRODUK YANG HARUS DIKONFIRMASI

Bagian ini tidak boleh dianggap final sebelum disetujui pemilik produk.

### A. Registrasi dan Editor
- Rekomendasi: pengunjung dapat mencoba demo atau editor terbatas tanpa akun.
- Login diwajibkan sebelum menyimpan undangan secara permanen.

### B. Pergantian Template
- Rekomendasi: pelanggan boleh mengganti template.
- Data kompatibel dipetakan.
- Data yang tidak kompatibel tetap disimpan.

### C. Jumlah Undangan
- Rekomendasi: satu akun dapat membuat beberapa undangan.
- Batas dapat diatur berdasarkan kebijakan produk.

### D. Masa Aktif
- Rekomendasi: setiap paket memiliki masa aktif yang dapat dikonfigurasi administrator.

### E. Pengeditan Setelah Publikasi
- Rekomendasi: pelanggan tetap dapat mengedit selama masa aktif dan sesuai hak paket.
- Perubahan diperbarui pada halaman publik setelah tersimpan.

### F. Harga
- Harga masih perlu divalidasi.
- Administrator dapat mengubah harga untuk pembelian baru tanpa mengubah transaksi lama.

### G. Fitur RSVP
- Rekomendasi: RSVP menjadi fitur yang dapat diaktifkan per template dan dibatasi berdasarkan paket.

### H. Musik
- Rekomendasi: template dapat menyediakan pilihan musik yang sah digunakan atau pelanggan mengunggah musik yang memiliki hak penggunaan.

### I. Custom Design
- Rekomendasi: layanan desain khusus dapat menjadi layanan tambahan, bukan kebutuhan MVP.

---

# 31. DEFINITION OF DONE

Sebuah fitur dinyatakan selesai apabila:

1. Sesuai dengan spesifikasi.
2. Berfungsi pada desktop dan mobile.
3. Memiliki validasi frontend dan backend.
4. Hak akses diterapkan.
5. Error ditangani.
6. Data tersimpan dengan benar.
7. Tidak merusak modul lain.
8. Telah diuji.
9. Tidak memiliki masalah keamanan kritis yang diketahui.
10. Dokumentasi teknis diperbarui.

---

# 32. PRODUCT PRINCIPLES — ATURAN WAJIB PENGEMBANGAN

Seluruh pengembangan YUMNA harus mengikuti ketentuan berikut:

1. Jangan membuat kategori acara secara hardcoded sebagai satu-satunya sumber data.
2. Jangan membuat satu struktur form yang dipaksakan untuk seluruh template.
3. Jangan menggabungkan desain template dengan data pribadi pelanggan.
4. Jangan menghapus data pelanggan saat template berubah.
5. Jangan mengandalkan frontend untuk validasi keamanan.
6. Jangan menganggap pembayaran berhasil hanya karena pelanggan kembali ke halaman sukses.
7. Jangan mengizinkan pelanggan mengakses data pelanggan lain.
8. Jangan menghapus template lama yang masih digunakan tanpa mekanisme kompatibilitas.
9. Jangan membuat seluruh modul dalam satu file besar.
10. Jangan mengubah fitur yang sudah berjalan tanpa memeriksa dampaknya.
11. Jangan membuat fitur yang belum disepakati hanya berdasarkan asumsi.
12. Setiap modul harus memiliki validasi, error handling, dan pengujian.
13. Prioritaskan kualitas tampilan dan pengalaman penggunaan.
14. Setiap halaman publik harus responsif.
15. Seluruh data transaksi dan aktivitas penting harus dapat ditelusuri.

---

# PENUTUP

YUMNA dirancang sebagai platform undangan digital multi-kategori dengan sistem template yang fleksibel dan dapat dikembangkan dalam jangka panjang.

Keberhasilan produk tidak hanya ditentukan oleh banyaknya template, tetapi juga oleh kualitas desain, kemudahan editor, kestabilan sistem, keamanan transaksi, dan pengalaman pelanggan.

Dokumen ini menjadi dasar penyusunan:
1. System Architecture.
2. User Flow.
3. Database Schema.
4. UI/UX Blueprint.
5. Technical Specification.
6. Development Task Breakdown.

**Dokumen induk YUMNA — PRD v1.0.**