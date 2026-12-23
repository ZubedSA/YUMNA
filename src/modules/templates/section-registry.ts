import type { SectionComponentKey, TemplateFieldDefinition } from "./types";

export interface SectionRegistryEntry {
  componentKey: SectionComponentKey;
  label: string;
  description: string;
  scope:
    | "common"
    | "pernikahan"
    | "ulang-tahun"
    | "pengajian"
    | "aqiqah"
    | "khitanan"
    | "wisuda";
}

export const SECTION_REGISTRY: Record<SectionComponentKey, SectionRegistryEntry> = {
  cover: {
    componentKey: "cover",
    label: "Cover & Hero Sinematik",
    description:
      "Gerbang sampul layar penuh dengan fotografi editorial, tipografi kaligrafi, salam pembuka, dan personalisasi tamu.",
    scope: "common",
  },
  opening_quote: {
    componentKey: "opening_quote",
    label: "Ayat Suci & Kutipan",
    description: "Kaligrafi Arab / kutipan puitis beserta terjemahan dan sumber.",
    scope: "common",
  },
  couple_profile: {
    componentKey: "couple_profile",
    label: "Profil Mempelai & Silsilah",
    description:
      "Potret berbingkai lengkung mempelai wanita & pria, silsilah orang tua, serta tautan Instagram.",
    scope: "pernikahan",
  },
  birthday_profile: {
    componentKey: "birthday_profile",
    label: "Profil Perayaan Ulang Tahun",
    description: "Potret bintang acara, usia perayaan, tema pesta, dan dress code.",
    scope: "ulang-tahun",
  },
  pengajian_info: {
    componentKey: "pengajian_info",
    label: "Informasi Kajian & Tausiyah",
    description: "Profil penceramah/ustadz, tema kajian, dan informasi penyelenggara.",
    scope: "pengajian",
  },
  aqiqah_profile: {
    componentKey: "aqiqah_profile",
    label: "Profil Buah Hati",
    description: "Potret/ilustrasi buah hati, tanggal lahir, makna nama, dan orang tua.",
    scope: "aqiqah",
  },
  khitan_profile: {
    componentKey: "khitan_profile",
    label: "Profil Putra Walimatul Khitan",
    description: "Potret putra kebanggaan beserta doa dan silsilah orang tua.",
    scope: "khitanan",
  },
  graduation_profile: {
    componentKey: "graduation_profile",
    label: "Profil Wisudawan",
    description: "Potret wisudawan, gelar akademik, universitas, dan ungkapan syukur.",
    scope: "wisuda",
  },
  love_story: {
    componentKey: "love_story",
    label: "Kisah Perjalanan (Story Timeline)",
    description:
      "Rangkaian babak perjalanan cinta atau momen penting (Pertemuan, Lamaran, Pernikahan).",
    scope: "pernikahan",
  },
  event_details: {
    componentKey: "event_details",
    label: "Rangkaian & Jadwal Acara",
    description:
      "Kartu arsitektural sesi acara (Akad, Resepsi, Rundown) lengkap dengan lokasi & tombol peta per sesi.",
    scope: "common",
  },
  countdown: {
    componentKey: "countdown",
    label: "Hitung Mundur & Simpan Tanggal",
    description: "Medali hitung mundur real-time beserta pengingat simpan tanggal.",
    scope: "common",
  },
  location: {
    componentKey: "location",
    label: "Lokasi Utama & Navigasi",
    description: "Detail gedung/tempat utama, alamat lengkap, dan navigasi peta.",
    scope: "common",
  },
  gallery: {
    componentKey: "gallery",
    label: "Galeri Editorial & Lightbox",
    description:
      "Grid potret sinematik multi-kolom dengan fitur perbesar layar penuh (Lightbox).",
    scope: "common",
  },
  digital_gift: {
    componentKey: "digital_gift",
    label: "Amplop & Hadiah Digital",
    description:
      "Laci interaktif kartu rekening/e-wallet bergaya emboss emas dengan salin nomor instan.",
    scope: "common",
  },
  rsvp: {
    componentKey: "rsvp",
    label: "Ucapan, Doa & Konfirmasi RSVP",
    description:
      "Papan skor kehadiran langsung, formulir RSVP & doa, serta daftar ucapan tamu terverifikasi.",
    scope: "common",
  },
  guestbook: {
    componentKey: "guestbook",
    label: "Buku Tamu & Ucapan",
    description: "Pengaturan tampilan daftar doa dan ucapan dari tamu undangan.",
    scope: "common",
  },
  music: {
    componentKey: "music",
    label: "Musik Latar Sinematik",
    description: "Piringan musik mengambang dengan audio latar harmonis.",
    scope: "common",
  },
  closing: {
    componentKey: "closing",
    label: "Penutup Sinematik & Salam",
    description:
      "Potret layar penuh dengan gradasi atmosferik, ucapan terima kasih, dan tanda tangan.",
    scope: "common",
  },
  custom_banner: {
    componentKey: "custom_banner",
    label: "Blok Bebas: Teks & Banner Foto",
    description:
      "Section fleksibel untuk Dress Code, Sambutan, Protokol, Info Akomodasi, atau cerita tambahan dengan gambar & tombol aksi.",
    scope: "common",
  },
  custom_cards: {
    componentKey: "custom_cards",
    label: "Blok Bebas: Kartu & Daftar",
    description:
      "Grid kartu fleksibel untuk Rundown Acara, Turut Mengundang, Panduan Tamu, atau FAQ.",
    scope: "common",
  },
  custom_video: {
    componentKey: "custom_video",
    label: "Blok Bebas: Video & Live Streaming",
    description:
      "Sematkan video YouTube/Vimeo atau tombol siaran langsung (Live Streaming) untuk tamu jarak jauh.",
    scope: "common",
  },
};

export function getSectionMeta(
  componentKey: SectionComponentKey
): SectionRegistryEntry {
  return SECTION_REGISTRY[componentKey];
}

export function getAllRegisteredSections(): SectionRegistryEntry[] {
  return Object.values(SECTION_REGISTRY);
}

/**
 * Generates sensible starter fields when an admin adds a section in the Template Builder.
 */
export function getDefaultFieldsForComponent(
  componentKey: SectionComponentKey,
  sectionKey: string
): TemplateFieldDefinition[] {
  const prefix = sectionKey.replace(/[^a-z0-9_]/g, "_");
  switch (componentKey) {
    case "custom_banner":
      return [
        {
          fieldKey: `${prefix}_eyebrow`,
          label: "Label Kecil (Eyebrow)",
          type: "TEXT",
          isRequired: false,
          isCustomerEditable: true,
          defaultValue: "Informasi Penting",
          sortOrder: 1,
        },
        {
          fieldKey: `${prefix}_title`,
          label: "Judul Section",
          type: "TEXT",
          isRequired: true,
          isCustomerEditable: true,
          defaultValue: "Dress Code & Suasana Acara",
          sortOrder: 2,
        },
        {
          fieldKey: `${prefix}_body`,
          label: "Isi Teks / Deskripsi",
          type: "TEXTAREA",
          isRequired: false,
          isCustomerEditable: true,
          defaultValue:
            "Kami mengundang Anda hadir dengan busana bernuansa pastel, krem, atau earth-tone untuk melengkapi kehangatan momen ini.",
          sortOrder: 3,
        },
        {
          fieldKey: `${prefix}_image`,
          label: "Foto / Ilustrasi Pendukung",
          type: "IMAGE",
          isRequired: false,
          isCustomerEditable: true,
          defaultValue: "",
          sortOrder: 4,
        },
        {
          fieldKey: `${prefix}_cta_label`,
          label: "Label Tombol (Opsional)",
          type: "TEXT",
          isRequired: false,
          isCustomerEditable: true,
          defaultValue: "",
          sortOrder: 5,
        },
        {
          fieldKey: `${prefix}_cta_url`,
          label: "Tautan Tombol (Opsional)",
          type: "URL",
          isRequired: false,
          isCustomerEditable: true,
          defaultValue: "",
          sortOrder: 6,
        },
      ];
    case "custom_cards":
      return [
        {
          fieldKey: `${prefix}_eyebrow`,
          label: "Label Kecil (Eyebrow)",
          type: "TEXT",
          isRequired: false,
          isCustomerEditable: true,
          defaultValue: "Panduan Tamu",
          sortOrder: 1,
        },
        {
          fieldKey: `${prefix}_title`,
          label: "Judul Section",
          type: "TEXT",
          isRequired: true,
          isCustomerEditable: true,
          defaultValue: "Rundown & Informasi Acara",
          sortOrder: 2,
        },
        {
          fieldKey: `${prefix}_subtitle`,
          label: "Subjudul",
          type: "TEXTAREA",
          isRequired: false,
          isCustomerEditable: true,
          defaultValue: "Berikut beberapa hal yang perlu diketahui sebelum hadir.",
          sortOrder: 3,
        },
        {
          fieldKey: `${prefix}_items`,
          label: "Daftar Kartu",
          type: "REPEATER",
          isRequired: false,
          isCustomerEditable: true,
          subFields: [
            { key: "badge", label: "Label / Waktu", placeholder: "08:00 WIB", type: "text" },
            { key: "title", label: "Judul Kartu", placeholder: "Registrasi Tamu", type: "text" },
            { key: "description", label: "Keterangan", placeholder: "Detail singkat...", type: "textarea" },
          ],
          defaultValue: [
            {
              badge: "08:00 WIB",
              title: "Penyambutan Tamu",
              description: "Pengisian buku tamu dan sesi foto di area foyer.",
            },
            {
              badge: "09:00 WIB",
              title: "Acara Inti",
              description: "Rangkaian prosesi utama dimulai tepat waktu.",
            },
          ],
          sortOrder: 4,
        },
      ];
    case "custom_video":
      return [
        {
          fieldKey: `${prefix}_eyebrow`,
          label: "Label Kecil (Eyebrow)",
          type: "TEXT",
          isRequired: false,
          isCustomerEditable: true,
          defaultValue: "Siaran Langsung & Film",
          sortOrder: 1,
        },
        {
          fieldKey: `${prefix}_title`,
          label: "Judul Video / Live Streaming",
          type: "TEXT",
          isRequired: true,
          isCustomerEditable: true,
          defaultValue: "Saksikan Momen Kami Secara Langsung",
          sortOrder: 2,
        },
        {
          fieldKey: `${prefix}_description`,
          label: "Deskripsi",
          type: "TEXTAREA",
          isRequired: false,
          isCustomerEditable: true,
          defaultValue:
            "Bagi kerabat dan sahabat yang berhalangan hadir langsung, silakan bergabung melalui siaran langsung berikut.",
          sortOrder: 3,
        },
        {
          fieldKey: `${prefix}_video_url`,
          label: "URL YouTube / Live Streaming",
          type: "URL",
          isRequired: false,
          isCustomerEditable: true,
          placeholder: "https://www.youtube.com/watch?v=...",
          defaultValue: "",
          sortOrder: 4,
        },
        {
          fieldKey: `${prefix}_cta_label`,
          label: "Label Tombol Tonton",
          type: "TEXT",
          isRequired: false,
          isCustomerEditable: true,
          defaultValue: "Buka Siaran Langsung",
          sortOrder: 5,
        },
      ];
    default:
      return [
        {
          fieldKey: `${prefix}_title`,
          label: "Judul Section",
          type: "TEXT",
          isRequired: false,
          isCustomerEditable: true,
          defaultValue: SECTION_REGISTRY[componentKey]?.label ?? "Judul Section",
          sortOrder: 1,
        },
      ];
  }
}
