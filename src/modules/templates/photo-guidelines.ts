export interface PhotoGuideline {
  label: string;
  ratio: string;
  recommendedSize: string;
  orientation: "Vertikal (Portrait)" | "Mendatar (Landscape)" | "Persegi";
  tip: string;
}

const DEFAULT_PHOTO_GUIDELINE: PhotoGuideline = {
  label: "Foto Standar",
  ratio: "3:4",
  recommendedSize: "900 × 1200 px",
  orientation: "Vertikal (Portrait)",
  tip: "Gunakan foto tajam & pencahayaan terang (maks. 4 MB, dikompres otomatis).",
};

/**
 * Returns recommended photo aspect ratio, pixel dimensions, and framing tips
 * for a given invitation field key or upload purpose so user photos fit templates cleanly.
 */
export function getPhotoGuideline(fieldKeyOrPurpose: string): PhotoGuideline {
  const key = (fieldKeyOrPurpose || "").toLowerCase();

  if (key.includes("seo") || key.includes("og_image") || key.includes("share")) {
    return {
      label: "Pratinjau WhatsApp / Sosmed",
      ratio: "1.91:1",
      recommendedSize: "1200 × 630 px",
      orientation: "Mendatar (Landscape)",
      tip: "Posisikan wajah/judul di bagian tengah agar tidak terpotong saat dibagikan di WhatsApp.",
    };
  }

  if (key.startsWith("bg_") || key.includes("_bg")) {
    return {
      label: "Background Bagian",
      ratio: "9:16 atau 3:4",
      recommendedSize: "1080 × 1440 px",
      orientation: "Vertikal (Portrait)",
      tip: "Pilih gambar kalem/soft lalu atur slider Lapisan Overlay agar tulisan tetap terbaca jelas.",
    };
  }

  if (key.includes("cover") || key.includes("hero")) {
    return {
      label: "Foto Sampul & Hero",
      ratio: "9:16",
      recommendedSize: "1080 × 1920 px",
      orientation: "Vertikal (Portrait)",
      tip: "Sisakan sedikit ruang di atas dan bawah agar wajah tidak tertutup judul atau tombol Buka Undangan.",
    };
  }

  if (key.includes("closing")) {
    return {
      label: "Foto Penutup",
      ratio: "4:5 atau 3:4",
      recommendedSize: "1080 × 1350 px",
      orientation: "Vertikal (Portrait)",
      tip: "Hindari foto terlalu gelap di area bawah karena tanda tangan akan tampil di bagian bawah foto.",
    };
  }

  if (
    key.includes("bride") ||
    key.includes("groom") ||
    key.includes("profile") ||
    key.includes("speaker") ||
    key.includes("graduate") ||
    key.includes("baby") ||
    key.includes("child")
  ) {
    return {
      label: "Foto Profil / Potret",
      ratio: "3:4",
      recommendedSize: "900 × 1200 px",
      orientation: "Vertikal (Portrait)",
      tip: "Gunakan foto setengah badan dengan wajah di area tengah-atas agar pas di bingkai lengkung/oval.",
    };
  }

  if (key.includes("gallery")) {
    return {
      label: "Foto Galeri",
      ratio: "3:4",
      recommendedSize: "900 × 1200 px",
      orientation: "Vertikal (Portrait)",
      tip: "Gunakan rasio seragam (vertikal) pada semua foto galeri agar tampilan grid 2 kolom tampak rapi.",
    };
  }

  if (key.includes("banner") || key.includes("dress_code")) {
    return {
      label: "Foto Banner Pendukung",
      ratio: "4:3",
      recommendedSize: "1200 × 900 px",
      orientation: "Mendatar (Landscape)",
      tip: "Cocok untuk inspirasi dress code, ilustrasi lokasi, atau suasana acara.",
    };
  }

  if (key.includes("thumbnail") || key.includes("thumb")) {
    return {
      label: "Thumbnail Katalog",
      ratio: "3:4",
      recommendedSize: "900 × 1200 px",
      orientation: "Vertikal (Portrait)",
      tip: "Gunakan foto terbaik template agar tampil menonjol di halaman katalog.",
    };
  }

  return DEFAULT_PHOTO_GUIDELINE;
}
