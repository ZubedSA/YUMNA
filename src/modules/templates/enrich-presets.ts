import type {
  TemplateSectionDefinition,
  TemplateVersionSchema,
} from "./types";
import {
  BATCH_A_PROFILES,
  applyContentProfileToTemplate,
  type TemplateContentProfile,
} from "./template-content-profiles";
import { TEMPLATE_MOTION_ASSIGNMENTS } from "./motion-profiles";
import { BATCH_B_PROFILES } from "./template-profiles-batch-b";
import { BATCH_C_PROFILES } from "./template-profiles-batch-c";

const ALL_TEMPLATE_PROFILES: Record<string, TemplateContentProfile> = {
  ...BATCH_A_PROFILES,
  ...BATCH_B_PROFILES,
  ...BATCH_C_PROFILES,
};

interface CategoryContentKit {
  quote: {
    arabic?: string;
    text: string;
    source: string;
  };
  highlightSection: {
    sectionKey: string;
    label: string;
    description: string;
    eyebrow: string;
    title: string;
    subtitle: string;
    items: Array<{ badge: string; title: string; description: string }>;
  };
  galleryImages: Array<{ imageUrl: string; caption: string }>;
  videoSection: {
    label: string;
    eyebrow: string;
    title: string;
    description: string;
    ctaLabel: string;
  };
  giftSection: {
    label: string;
    isDefaultVisible: boolean;
    intro: string;
  };
}

const CATEGORY_CONTENT_KITS: Record<string, CategoryContentKit> = {
  pernikahan: {
    quote: {
      arabic:
        "وَمِنْ آيَاتِهِ أَنْ خَلَقَ لَكُمْ مِنْ أَنْفُسِكُمْ أَزْوَاجًا لِتَسْكُنُوا إِلَيْهَا وَجَعَلَ بَيْنَكُمْ مَوَدَّةً وَرَحْمَةً",
      text: "Dan di antara tanda-tanda kekuasaan-Nya ialah Dia menciptakan untukmu pasangan hidup dari jenismu sendiri, supaya kamu cenderung dan merasa tenteram kepadanya.",
      source: "QS. Ar-Rum: 21",
    },
    highlightSection: {
      sectionKey: "wedding_protocol",
      label: "Dress Code & Panduan Tamu",
      description: "Informasi busana dan kenyamanan selama menghadiri akad maupun resepsi.",
      eyebrow: "Panduan Kehadiran",
      title: "Etiket & Nuansa Busana",
      subtitle: "Demi kenyamanan bersama selama rangkaian perayaan berlangsung.",
      items: [
        {
          badge: "Dress Code",
          title: "Formal / Kebaya & Batik",
          description: "Disarankan mengenakan nuansa ivory, champagne, sage, atau earth tone yang hangat.",
        },
        {
          badge: "Parkir & Akses",
          title: "Valet & Area Parkir Luas",
          description: "Tersedia layanan valet serta akses ramah lansia dan kursi roda di pintu utama.",
        },
        {
          badge: "Ketepatan Waktu",
          title: "Hadir 15 Menit Lebih Awal",
          description: "Mohon hadir sebelum prosesi akad/pembukaan dimulai demi kekhidmatan acara.",
        },
        {
          badge: "Dokumentasi",
          title: "Unplugged Moment Saat Akad",
          description: "Nikmati momen sakral bersama kami dan biarkan tim fotografer mengabadikannya.",
        },
      ],
    },
    galleryImages: [
      { imageUrl: "/images/templates/wedding-royal-closeup.jpg", caption: "Detail Cincin & Stationery" },
      { imageUrl: "/images/templates/wedding-table-closeup.jpg", caption: "Jamuan Intim" },
      { imageUrl: "/images/templates/wedding-botanical-detail.jpg", caption: "Rangkaian Floral Putih" },
    ],
    videoSection: {
      label: "Video Pre-Wedding & Live",
      eyebrow: "Sinema Cinta",
      title: "Film Pendek & Siaran Langsung",
      description: "Tempelkan tautan YouTube/Vimeo video pre-wedding atau siaran langsung akad nikah Anda.",
      ctaLabel: "Tonton di YouTube",
    },
    giftSection: {
      label: "Amplop Digital & Tanda Kasih",
      isDefaultVisible: true,
      intro: "Doa restu Anda merupakan karunia terindah bagi kami. Namun jika ingin memberi tanda kasih, dapat melalui rekening di bawah ini:",
    },
  },
  "lamaran-tunangan": {
    quote: {
      arabic: "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ",
      text: "Setiap perjalanan indah berawal dari satu niat baik yang dijaga bersama doa kedua keluarga.",
      source: "Catatan Pertunangan",
    },
    highlightSection: {
      sectionKey: "engagement_guide",
      label: "Dress Code & Susunan Lamaran",
      description: "Panduan busana dan urutan prosesi hangat antar dua keluarga.",
      eyebrow: "Panduan Acara",
      title: "Nuansa Busana & Prosesi",
      subtitle: "Momen hangat penuh syukur menyatukan dua keluarga besar.",
      items: [
        {
          badge: "Prosesi",
          title: "Sambutan & Khitbah",
          description: "Penyampaian niat baik dari keluarga besar pria serta penerimaan dari keluarga wanita.",
        },
        {
          badge: "Simbolik",
          title: "Tukar Cincin & Foto",
          description: "Penyematan cincin pertunangan dilanjutkan sesi foto bersama keluarga inti.",
        },
        {
          badge: "Dress Code",
          title: "Earth Tone / Pastel Lembut",
          description: "Nuansa terakota, krem, blush, atau champagne agar foto keluarga tampak harmonis.",
        },
        {
          badge: "Jamuan",
          title: "Ramah Tamah Keluarga",
          description: "Sesi santap bersama dan perkenalan hangat antar kerabat kedua belah pihak.",
        },
      ],
    },
    galleryImages: [
      { imageUrl: "/images/templates/wedding-botanical-bride.jpg", caption: "Potret Pertunangan" },
      { imageUrl: "/images/templates/wedding-botanical-detail.jpg", caption: "Rangkaian Hantaran & Floral" },
      { imageUrl: "/images/templates/wedding-table-closeup.jpg", caption: "Meja Jamuan Keluarga" },
    ],
    videoSection: {
      label: "Video Kisah & Momen",
      eyebrow: "Rekam Jejak",
      title: "Video Singkat Pertunangan",
      description: "Tambahkan tautan YouTube/Vimeo video kenangan atau siaran langsung prosesi lamaran.",
      ctaLabel: "Buka Video",
    },
    giftSection: {
      label: "Tanda Kasih Digital",
      isDefaultVisible: true,
      intro: "Kehadiran dan doa restu Anda adalah hadiah terindah. Bagi kerabat yang berhalangan hadir dan ingin mengirim tanda kasih:",
    },
  },
  "ulang-tahun": {
    quote: {
      text: "Setiap tahun yang bertambah adalah bab baru penuh tawa, rasa syukur, dan kenangan berharga bersama orang-orang tercinta.",
      source: "Catatan Perayaan",
    },
    highlightSection: {
      sectionKey: "party_rundown",
      label: "Rundown & Dress Code Pesta",
      description: "Urutan kegiatan seru serta panduan pakaian untuk para tamu.",
      eyebrow: "Agenda Perayaan",
      title: "Rundown & Dress Code",
      subtitle: "Mari rayakan momen istimewa ini dengan penuh keceriaan!",
      items: [
        {
          badge: "15.00 WIB",
          title: "Welcome & Foto Booth",
          description: "Tamu disambut dengan minuman segar dan sesi foto bersama di sudut dekorasi.",
        },
        {
          badge: "16.00 WIB",
          title: "Games & Tiup Lilin",
          description: "Permainan interaktif berhadiah seru diikuti prosesi potong kue ulang tahun.",
        },
        {
          badge: "17.00 WIB",
          title: "Makan Bersama & Souvenir",
          description: "Menikmati hidangan spesial serta pembagian goodie bag / kenang-kenangan.",
        },
        {
          badge: "Dress Code",
          title: "Smart Casual / Pastel Ceria",
          description: "Kenakan pakaian paling nyaman sesuai palet warna tema pesta.",
        },
      ],
    },
    galleryImages: [
      { imageUrl: "/images/templates/birthday-festive-cover.jpg", caption: "Suasana Perayaan" },
      { imageUrl: "/images/templates/wonderland-birthday-decor.jpg", caption: "Dekorasi Meja Kue" },
      { imageUrl: "/images/templates/lumiere-birthday-party.jpg", caption: "Momen Kebersamaan" },
    ],
    videoSection: {
      label: "Video Kilas Balik & Ucapan",
      eyebrow: "Video Momen",
      title: "Highlight & Video Ucapan",
      description: "Tempelkan tautan YouTube/Vimeo video kenangan pertumbuhan atau highlight pesta.",
      ctaLabel: "Putar Video",
    },
    giftSection: {
      label: "Kirim Hadiah Digital",
      isDefaultVisible: true,
      intro: "Doa dan kehadiran Anda adalah hadiah terbaik. Bila ingin mengirimkan kado secara digital:",
    },
  },
  wisuda: {
    quote: {
      text: "Ilmu yang ditekuni dengan sabar adalah cahaya yang menuntun langkah baru menuju kebermanfaatan bagi sesama.",
      source: "Refleksi Kelulusan",
    },
    highlightSection: {
      sectionKey: "academic_highlights",
      label: "Perjalanan Studi & Dress Code",
      description: "Jejak pencapaian akademik dan panduan menghadiri tasyakuran kelulusan.",
      eyebrow: "Jejak Akademik",
      title: "Sorotan Studi & Panduan",
      subtitle: "Merayakan kerja keras, doa orang tua, dan awal langkah karier baru.",
      items: [
        {
          badge: "Pencapaian",
          title: "Predikat & Tugas Akhir",
          description: "Tuliskan judul skripsi/tesis, predikat kelulusan, atau penghargaan kampus Anda.",
        },
        {
          badge: "Organisasi",
          title: "Pengalaman & Komunitas",
          description: "Soroti kegiatan organisasi, riset, magang, atau proyek sosial berkesan.",
        },
        {
          badge: "Dress Code",
          title: "Semi-Formal / Batik Modern",
          description: "Gunakan busana rapi bernuansa navy, krem, atau cokelat hangat untuk sesi foto.",
        },
        {
          badge: "Titik Kumpul",
          title: "Sesi Foto Bersama",
          description: "Datang tepat waktu agar tidak ketinggalan momen foto bersama keluarga & sahabat.",
        },
      ],
    },
    galleryImages: [
      { imageUrl: "/images/templates/wisuda-oxford-cover.jpg", caption: "Potret Kelulusan" },
      { imageUrl: "/images/templates/wisuda-laurel-bouquet.jpg", caption: "Buket & Kenangan" },
      { imageUrl: "/images/templates/wisuda-oxford-celebration.jpg", caption: "Jamuan Syukuran" },
    ],
    videoSection: {
      label: "Video Perjalanan & Ucapan",
      eyebrow: "Video Wisuda",
      title: "Kilas Balik Masa Studi",
      description: "Sematkan tautan YouTube/Vimeo video kenangan kuliah atau dokumentasi wisuda.",
      ctaLabel: "Tonton Video",
    },
    giftSection: {
      label: "Apresiasi & Tanda Kasih",
      isDefaultVisible: true,
      intro: "Kehadiran dan doa restu Anda sungguh berarti. Jika berhalangan hadir dan ingin mengirim apresiasi:",
    },
  },
  aqiqah: {
    quote: {
      arabic:
        "بَارَكَ اللَّهُ لَكَ فِي الْمَوْهُوبِ لَكَ، وَشَكَرْتَ الْوَاهِبَ، وَبَلَغَ أَشُدَّهُ، وَرُزِقْتَ بِرَّهُ",
      text: "Semoga Allah memberkahi anak yang dikaruniakan kepadamu, engkau mensyukuri Sang Pemberi, ia mencapai dewasa, dan engkau dikaruniai baktinya.",
      source: "Doa Menyambut Kelahiran",
    },
    highlightSection: {
      sectionKey: "aqiqah_meaning",
      label: "Arti Nama & Info Jamuan",
      description: "Makna indah nama buah hati serta panduan menghadiri tasyakuran aqiqah.",
      eyebrow: "Doa & Harapan",
      title: "Makna Nama & Panduan Acara",
      subtitle: "Mengharap buah hati tumbuh menjadi insan saleh/salehah yang penuh berkah.",
      items: [
        {
          badge: "Arti Nama",
          title: "Doa dalam Setiap Huruf",
          description: "Tuliskan arti nama lengkap buah hati sebagai doa terbaik dari ayah dan bunda.",
        },
        {
          badge: "Rangkaian",
          title: "Doa & Pencukuran Rambut",
          description: "Pembacaan doa bersama dilanjutkan prosesi tahnik & gunting rambut simbolik.",
        },
        {
          badge: "Dress Code",
          title: "Busana Muslim / Sopan",
          description: "Nuansa putih, krem, mutiara, atau sage agar suasana tampak teduh dan bersih.",
        },
        {
          badge: "Kenyamanan",
          title: "Ramah Anak & Menyusui",
          description: "Tersedia ruang tenang untuk ibu menyusui dan area bermain ringan bagi balita.",
        },
      ],
    },
    galleryImages: [
      { imageUrl: "/images/templates/aqiqah-pearl-cover.jpg", caption: "Potret Buah Hati" },
      { imageUrl: "/images/templates/cloud-storybook-table.jpg", caption: "Hampers & Souvenir" },
      { imageUrl: "/images/templates/wedding-table-closeup.jpg", caption: "Jamuan Syukuran" },
    ],
    videoSection: {
      label: "Video Momen Buah Hati",
      eyebrow: "Kenangan Pertama",
      title: "Video Newborn & Doa",
      description: "Sematkan tautan YouTube/Vimeo video kelahiran atau dokumentasi aqiqah.",
      ctaLabel: "Putar Video",
    },
    giftSection: {
      label: "Kado & Tanda Kasih",
      isDefaultVisible: true,
      intro: "Doa tulus untuk kesehatan dan keberkahan buah hati kami adalah hadiah terindah. Bagi yang ingin mengirimkan kado:",
    },
  },
  khitanan: {
    quote: {
      arabic: "رَبِّ هَبْ لِي مِنَ الصَّالِحِينَ",
      text: "Ya Tuhanku, anugerahkanlah kepadaku anak yang saleh, berbakti kepada orang tua, dan bermanfaat bagi agama serta bangsa.",
      source: "QS. As-Saffat: 100",
    },
    highlightSection: {
      sectionKey: "khitan_guide",
      label: "Doa & Rangkaian Khitanan",
      description: "Susunan acara walimatul khitan dan panduan kehadiran untuk keluarga & kerabat.",
      eyebrow: "Panduan Acara",
      title: "Rangkaian & Adab Walimah",
      subtitle: "Mohon doa agar ananda senantiasa sehat, tangguh, dan menjadi kebanggaan keluarga.",
      items: [
        {
          badge: "Pembukaan",
          title: "Tilawah & Doa Bersama",
          description: "Pembacaan ayat suci Al-Qur'an serta doa bersama dipimpin oleh ustadz/sesepuh.",
        },
        {
          badge: "Tausiyah",
          title: "Nasihat Singkat untuk Ananda",
          description: "Pesan kebaikan menyambut babak baru menuju masa akil baligh.",
        },
        {
          badge: "Dress Code",
          title: "Busana Muslim / Batik Rapi",
          description: "Dianjurkan mengenakan nuansa emerald, navy, krem, atau putih yang sopan.",
        },
        {
          badge: "Jamuan",
          title: "Ramah Tamah & Souvenir",
          description: "Santap siang bersama kerabat dan pembagian bingkisan syukuran.",
        },
      ],
    },
    galleryImages: [
      { imageUrl: "/images/templates/khitan-royal-cover.jpg", caption: "Potret Ananda" },
      { imageUrl: "/images/templates/pengajian-serenity-cover.jpg", caption: "Suasana Doa Bersama" },
      { imageUrl: "/images/templates/wedding-table-closeup.jpg", caption: "Jamuan Walimah" },
    ],
    videoSection: {
      label: "Video Dokumentasi & Doa",
      eyebrow: "Momen Berharga",
      title: "Highlight Walimatul Khitan",
      description: "Tambahkan tautan YouTube/Vimeo video kenangan atau dokumentasi acara khitanan.",
      ctaLabel: "Tonton Video",
    },
    giftSection: {
      label: "Tanda Kasih & Uang Saku",
      isDefaultVisible: true,
      intro: "Doa restu Bapak/Ibu/Saudara/i untuk kesalehan ananda adalah karunia utama. Bila ingin mengirim tanda kasih:",
    },
  },
  pengajian: {
    quote: {
      arabic:
        "مَنْ سَلَكَ طَرِيقًا يَلْتَمِسُ فِيهِ عِلْمًا سَهَّلَ اللَّهُ لَهُ بِهِ طَرِيقًا إِلَى الْجَنَّةِ",
      text: "Barang siapa menempuh suatu jalan untuk mencari ilmu, maka Allah akan memudahkan baginya jalan menuju surga.",
      source: "HR. Muslim",
    },
    highlightSection: {
      sectionKey: "majelis_rundown",
      label: "Susunan Acara & Adab Majelis",
      description: "Materi kajian, urutan acara, dan panduan adab selama majelis berlangsung.",
      eyebrow: "Agenda Majelis",
      title: "Susunan Acara & Adab",
      subtitle: "Semoga Allah meringankan langkah kita menuju taman-taman ilmu.",
      items: [
        {
          badge: "Sesi 1",
          title: "Pembukaan & Tilawah",
          description: "Dzikir pembuka serta pembacaan ayat suci Al-Qur'an bersama jamaah.",
        },
        {
          badge: "Sesi 2",
          title: "Tausiyah & Tanya Jawab",
          description: "Penyampaian materi kajian inti dilanjutkan sesi diskusi singkat.",
        },
        {
          badge: "Adab",
          title: "Busana Sopan & Ponsel Senyap",
          description: "Mohon mengenakan busana muslim/sopan dan mengaktifkan mode senyap selama kajian.",
        },
        {
          badge: "Penutup",
          title: "Doa Bersama & Ramah Tamah",
          description: "Ditutup dengan doa kafaratul majelis dan jamuan hangat sederhana.",
        },
      ],
    },
    galleryImages: [
      { imageUrl: "/images/templates/pengajian-serenity-cover.jpg", caption: "Suasana Majelis" },
      { imageUrl: "/images/templates/wedding-table-closeup.jpg", caption: "Jamuan Jamaah" },
    ],
    videoSection: {
      label: "Live Streaming Kajian",
      eyebrow: "Siaran Langsung",
      title: "Ikuti Kajian Secara Daring",
      description: "Tempelkan tautan YouTube Live atau Zoom/Vimeo bagi jamaah yang mengikuti dari rumah.",
      ctaLabel: "Buka Live Streaming",
    },
    giftSection: {
      label: "Infaq / Donasi Majelis (Opsional)",
      isDefaultVisible: false, // Respectfully hidden by default for religious gatherings
      intro: "Bagian ini opsional. Aktifkan hanya apabila acara memiliki rekening infaq/wakaf/donasi resmi.",
    },
  },
  "baby-shower": {
    quote: {
      text: "Sebuah kehidupan kecil segera hadir membawa kehangatan, tawa lembut, dan cinta tanpa batas di tengah keluarga kami.",
      source: "Catatan Menyambut Buah Hati",
    },
    highlightSection: {
      sectionKey: "baby_shower_guide",
      label: "Agenda, Games & Baby Wishlist",
      description: "Rangkaian acara hangat, tema pakaian, serta inspirasi kado untuk calon bayi.",
      eyebrow: "Detail Perayaan",
      title: "Agenda & Baby Wishlist",
      subtitle: "Merayakan momen penuh cinta menjelang kelahiran si kecil.",
      items: [
        {
          badge: "Agenda",
          title: "Tea Time & Doa Bersama",
          description: "Sapaan hangat, doa kelancaran persalinan, dan jamuan camilan manis.",
        },
        {
          badge: "Seru",
          title: "Games Tebak Nama & Momen",
          description: "Permainan ringan berhadiah untuk mempererat kebersamaan sahabat & keluarga.",
        },
        {
          badge: "Dress Code",
          title: "Putih, Krem, atau Pastel",
          description: "Warna lembut agar suasana terasa hangat, manis, dan fotogenik.",
        },
        {
          badge: "Wishlist",
          title: "Kado Pilihan (Opsional)",
          description: "Perlengkapan bayi netral, buku cerita anak, atau pakaian katun organik 0–6 bulan.",
        },
      ],
    },
    galleryImages: [
      { imageUrl: "/images/templates/wonderland-birthday-cover.jpg", caption: "Sudut Dekorasi Pastel" },
      { imageUrl: "/images/templates/cloud-storybook-table.jpg", caption: "Meja Jamuan & Kado" },
      { imageUrl: "/images/templates/wonderland-birthday-decor.jpg", caption: "Detail Manis Acara" },
    ],
    videoSection: {
      label: "Video Maternity & Gender Reveal",
      eyebrow: "Momen Spesial",
      title: "Video Menanti Si Kecil",
      description: "Sematkan tautan YouTube/Vimeo video maternity shoot atau gender reveal.",
      ctaLabel: "Putar Video",
    },
    giftSection: {
      label: "Kirim Kado Digital",
      isDefaultVisible: true,
      intro: "Doa untuk kesehatan ibu dan calon bayi adalah hal terpenting. Jika ingin menitipkan kado secara digital:",
    },
  },
  "acara-keluarga": {
    quote: {
      text: "Sejauh apa pun langkah masing-masing, keluarga selalu menjadi rumah terhangat tempat cerita kembali pulang.",
      source: "Silaturahmi Keluarga Besar",
    },
    highlightSection: {
      sectionKey: "family_guide",
      label: "Sambutan, Rundown & Dress Code",
      description: "Susunan acara silaturahmi, reuni, syukuran rumah, atau anniversary keluarga.",
      eyebrow: "Info Keluarga",
      title: "Agenda & Nuansa Acara",
      subtitle: "Mari pererat tali silaturahmi dalam suasana hangat penuh kebersamaan.",
      items: [
        {
          badge: "Sambutan",
          title: "Sapaan Tuan Rumah & Doa",
          description: "Pembukaan hangat dari perwakilan sesepuh keluarga dilanjutkan doa bersama.",
        },
        {
          badge: "Kebersamaan",
          title: "Foto Keluarga per Generasi",
          description: "Sesi foto bersama agar seluruh kenangan keluarga tersimpan abadi.",
        },
        {
          badge: "Dress Code",
          title: "Batik / Earth Tone Santai",
          description: "Busana nyaman dan serasi untuk acara dalam maupun luar ruangan.",
        },
        {
          badge: "Jamuan",
          title: "Santap Bersama & Tukar Cerita",
          description: "Hidangan tradisional favorit keluarga lengkap dengan sudut kopi & kue.",
        },
      ],
    },
    galleryImages: [
      { imageUrl: "/images/templates/wedding-table-closeup.jpg", caption: "Meja Jamuan Keluarga" },
      { imageUrl: "/images/templates/wedding-royal-closeup.jpg", caption: "Detail Acara" },
      { imageUrl: "/images/templates/wedding-botanical-detail.jpg", caption: "Nuansa Hangat Ruangan" },
    ],
    videoSection: {
      label: "Video Kilas Balik Keluarga",
      eyebrow: "Kenangan Bersama",
      title: "Video Dokumentasi Keluarga",
      description: "Tempelkan tautan YouTube/Vimeo video kenangan keluarga atau reuni sebelumnya.",
      ctaLabel: "Tonton Video",
    },
    giftSection: {
      label: "Tanda Kasih (Opsional)",
      isDefaultVisible: true,
      intro: "Kehadiran Anda adalah hadiah terbaik bagi keluarga kami. Bagian ini dapat disembunyikan jika tidak diperlukan.",
    },
  },
};

function makeOpeningQuoteSection(
  kit: CategoryContentKit["quote"]
): TemplateSectionDefinition {
  return {
    sectionKey: "opening_quote",
    componentKey: "opening_quote",
    label: "Kutipan & Doa Pembuka",
    description: "Untaian doa, ayat, atau pesan pembuka yang autentik sesuai tema acara.",
    isRequired: false,
    isDefaultVisible: true,
    isReorderable: true,
    sortOrder: 15,
    fields: [
      ...(kit.arabic
        ? [
            {
              fieldKey: "quote_arabic",
              label: "Kaligrafi Arab / Ayat",
              type: "TEXTAREA" as const,
              isRequired: false,
              defaultValue: kit.arabic,
              sortOrder: 1,
            },
          ]
        : []),
      {
        fieldKey: "quote_text",
        label: "Isi Kutipan / Doa",
        type: "TEXTAREA",
        isRequired: false,
        defaultValue: kit.text,
        sortOrder: 2,
      },
      {
        fieldKey: "quote_source",
        label: "Sumber Kutipan",
        type: "TEXT",
        isRequired: false,
        defaultValue: kit.source,
        sortOrder: 3,
      },
    ],
  };
}

function makeHighlightCardsSection(
  cfg: CategoryContentKit["highlightSection"]
): TemplateSectionDefinition {
  const prefix = cfg.sectionKey;
  return {
    sectionKey: prefix,
    componentKey: "custom_cards",
    label: cfg.label,
    description: cfg.description,
    isRequired: false,
    isDefaultVisible: true,
    isReorderable: true,
    sortOrder: 52,
    fields: [
      {
        fieldKey: `${prefix}_eyebrow`,
        label: "Label Kecil Atas",
        type: "TEXT",
        isRequired: false,
        defaultValue: cfg.eyebrow,
        sortOrder: 1,
      },
      {
        fieldKey: `${prefix}_title`,
        label: "Judul Bagian",
        type: "TEXT",
        isRequired: false,
        defaultValue: cfg.title,
        sortOrder: 2,
      },
      {
        fieldKey: `${prefix}_subtitle`,
        label: "Subjudul Singkat",
        type: "TEXTAREA",
        isRequired: false,
        defaultValue: cfg.subtitle,
        sortOrder: 3,
      },
      {
        fieldKey: `${prefix}_items`,
        label: "Daftar Kartu Informasi",
        type: "REPEATER",
        isRequired: false,
        defaultValue: cfg.items,
        subFields: [
          { key: "badge", label: "Badge / Label", placeholder: "Dress Code / Jam" },
          { key: "title", label: "Judul Kartu", placeholder: "Judul informasi" },
          {
            key: "description",
            label: "Penjelasan",
            type: "textarea",
            placeholder: "Tulis detail singkat...",
          },
        ],
        sortOrder: 4,
      },
    ],
  };
}

function makeGallerySection(
  items: CategoryContentKit["galleryImages"],
  heading = "Galeri Momen",
  subtitle?: string
): TemplateSectionDefinition {
  return {
    sectionKey: "gallery",
    componentKey: "gallery",
    label: "Galeri Foto & Lightbox",
    description: "Koleksi foto momen pilihan (jumlah otomatis mengikuti paket aktif: 6 / 15 / 30 foto).",
    isRequired: false,
    isDefaultVisible: true,
    isReorderable: true,
    sortOrder: 60,
    fields: [
      {
        fieldKey: "gallery_heading",
        label: "Judul Galeri",
        type: "TEXT",
        isRequired: false,
        defaultValue: heading,
        sortOrder: 1,
      },
      ...(subtitle
        ? [
            {
              fieldKey: "gallery_subtitle",
              label: "Subjudul Galeri",
              type: "TEXT" as const,
              isRequired: false,
              defaultValue: subtitle,
              sortOrder: 2,
            },
          ]
        : []),
      {
        fieldKey: "gallery_items",
        label: "Foto-Foto Galeri",
        type: "REPEATER",
        isRequired: false,
        defaultValue: items,
        subFields: [
          { key: "imageUrl", label: "Foto", type: "image" },
          { key: "caption", label: "Keterangan Foto", placeholder: "Momen berharga" },
        ],
        sortOrder: 3,
      },
    ],
  };
}

function makeVideoSection(
  cfg: CategoryContentKit["videoSection"]
): TemplateSectionDefinition {
  const prefix = "highlight_video";
  return {
    sectionKey: prefix,
    componentKey: "custom_video",
    label: cfg.label,
    description: "Tersedia untuk paket Premium (1 video) & Exclusive (hingga 3 slot video).",
    isRequired: false,
    isDefaultVisible: true,
    isReorderable: true,
    sortOrder: 65,
    fields: [
      {
        fieldKey: `${prefix}_eyebrow`,
        label: "Label Kecil Atas",
        type: "TEXT",
        isRequired: false,
        defaultValue: cfg.eyebrow,
        sortOrder: 1,
      },
      {
        fieldKey: `${prefix}_title`,
        label: "Judul Video",
        type: "TEXT",
        isRequired: false,
        defaultValue: cfg.title,
        sortOrder: 2,
      },
      {
        fieldKey: `${prefix}_description`,
        label: "Deskripsi Singkat",
        type: "TEXTAREA",
        isRequired: false,
        defaultValue: cfg.description,
        sortOrder: 3,
      },
      {
        fieldKey: `${prefix}_video_url`,
        label: "URL YouTube / Vimeo",
        type: "URL",
        placeholder: "https://www.youtube.com/watch?v=...",
        isRequired: false,
        defaultValue: "",
        sortOrder: 4,
      },
      {
        fieldKey: `${prefix}_cta_label`,
        label: "Teks Tombol Video",
        type: "TEXT",
        isRequired: false,
        defaultValue: cfg.ctaLabel,
        sortOrder: 5,
      },
    ],
  };
}

function makeDigitalGiftSection(
  cfg: CategoryContentKit["giftSection"]
): TemplateSectionDefinition {
  return {
    sectionKey: "digital_gift",
    componentKey: "digital_gift",
    label: cfg.label,
    description: "Amplop digital & rekening tanda kasih (otomatis aktif di paket Premium & Exclusive).",
    isRequired: false,
    isDefaultVisible: cfg.isDefaultVisible,
    isReorderable: true,
    sortOrder: 80,
    fields: [
      {
        fieldKey: "enable_digital_gift",
        label: "Tampilkan Amplop Digital",
        type: "BOOLEAN",
        isRequired: false,
        defaultValue: cfg.isDefaultVisible,
        sortOrder: 1,
      },
      {
        fieldKey: "gift_intro",
        label: "Kalimat Pengantar",
        type: "TEXTAREA",
        isRequired: false,
        defaultValue: cfg.intro,
        sortOrder: 2,
      },
      {
        fieldKey: "gift_bank_name",
        label: "Bank / E-Wallet Utama",
        type: "TEXT",
        isRequired: false,
        defaultValue: "BCA",
        sortOrder: 3,
      },
      {
        fieldKey: "gift_account_number",
        label: "Nomor Rekening / E-Wallet",
        type: "TEXT",
        isRequired: false,
        defaultValue: "",
        sortOrder: 4,
      },
      {
        fieldKey: "gift_account_holder",
        label: "Atas Nama Rekening",
        type: "TEXT",
        isRequired: false,
        defaultValue: "",
        sortOrder: 5,
      },
      {
        fieldKey: "gift_secondary_bank",
        label: "Bank / E-Wallet Kedua (Opsional)",
        type: "TEXT",
        isRequired: false,
        defaultValue: "DANA",
        sortOrder: 6,
      },
      {
        fieldKey: "gift_secondary_number",
        label: "Nomor Rekening Kedua (Opsional)",
        type: "TEXT",
        isRequired: false,
        defaultValue: "",
        sortOrder: 7,
      },
    ],
  };
}

/**
 * Ensures every template across all 9 categories is complete, authentic,
 * harmoniously ordered, and wired for every package tier (Basic / Premium / Exclusive).
 */
export function enrichAllTemplatePresets(
  presets: TemplateVersionSchema[]
): TemplateVersionSchema[] {
  return presets.map((tpl) => {
    const kit =
      CATEGORY_CONTENT_KITS[tpl.categorySlug] ??
      CATEGORY_CONTENT_KITS["acara-keluarga"];

    const existingComponents = new Set(tpl.sections.map((s) => s.componentKey));
    const existingKeys = new Set(tpl.sections.map((s) => s.sectionKey));
    const nextSections: TemplateSectionDefinition[] = [...tpl.sections];

    // 1. Opening quote / doa authentic to the category
    if (!existingComponents.has("opening_quote") && !existingKeys.has("opening_quote")) {
      nextSections.push(makeOpeningQuoteSection(kit.quote));
      existingKeys.add("opening_quote");
    }

    // 2. Category-specific editorial highlight / rundown / dress code cards
    const hasCustomInfo =
      existingComponents.has("custom_cards") ||
      existingComponents.has("love_story");
    if (!hasCustomInfo && !existingKeys.has(kit.highlightSection.sectionKey)) {
      nextSections.push(makeHighlightCardsSection(kit.highlightSection));
      existingKeys.add(kit.highlightSection.sectionKey);
    }

    // 3. Gallery section (supports 6 / 15 / 30 photo package limits)
    if (!existingComponents.has("gallery") && !existingKeys.has("gallery")) {
      nextSections.push(makeGallerySection(kit.galleryImages));
      existingKeys.add("gallery");
    }

    // 4. Video / live stream section (supports Premium 1 / Exclusive 3 video slots)
    if (
      !existingComponents.has("custom_video") &&
      !existingKeys.has("highlight_video")
    ) {
      nextSections.push(makeVideoSection(kit.videoSection));
      existingKeys.add("highlight_video");
    }

    // 5. Digital gift section (respectfully hidden by default on Pengajian)
    if (!existingComponents.has("digital_gift") && !existingKeys.has("digital_gift")) {
      nextSections.push(makeDigitalGiftSection(kit.giftSection));
      existingKeys.add("digital_gift");
    }

    // 6. Apply bespoke per-template authentic content profile (Batches A, B, C)
    const profiledSections = applyContentProfileToTemplate(
      { ...tpl, sections: nextSections },
      ALL_TEMPLATE_PROFILES[tpl.templateSlug],
      {
        makeOpeningQuoteSection,
        makeHighlightCardsSection,
        makeGallerySection,
        makeVideoSection,
      }
    );

    // Normalize luxury narrative flow order (cover first, closing last)
    const sectionRank = (sec: TemplateSectionDefinition): number => {
      if (sec.sectionKey === "parents_intro" || sec.sectionKey === "host_family") {
        return 3;
      }
      switch (sec.componentKey) {
        case "cover":
          return 1;
        case "opening_quote":
          return 2;
        case "couple_profile":
        case "birthday_profile":
        case "aqiqah_profile":
        case "khitan_profile":
        case "pengajian_info":
        case "graduation_profile":
          return 3;
        case "countdown":
          return 4;
        case "event_details":
          return 5;
        case "location":
          return 6;
        case "love_story":
          return 7;
        case "custom_cards":
        case "custom_banner":
          return 7.5;
        case "gallery":
          return 8;
        case "custom_video":
          return 9;
        case "rsvp":
          return 10;
        case "guestbook":
          return 11;
        case "digital_gift":
          return 12;
        case "closing":
          return 99;
        default:
          return 50;
      }
    };

    const sorted = [...profiledSections].sort((a, b) => {
      const ra = sectionRank(a);
      const rb = sectionRank(b);
      if (ra !== rb) return ra - rb;
      return a.sortOrder - b.sortOrder;
    });

    const normalized = sorted.map((sec, idx) => ({
      ...sec,
      sortOrder: sec.componentKey === "closing" ? 99 : (idx + 1) * 5,
    }));

    const motionAssignment = TEMPLATE_MOTION_ASSIGNMENTS[tpl.templateSlug];

    return {
      ...tpl,
      designConfig: motionAssignment
        ? {
            ...tpl.designConfig,
            motionStyle: tpl.designConfig.motionStyle ?? motionAssignment.motionStyle,
            motionSpeed: tpl.designConfig.motionSpeed ?? motionAssignment.motionSpeed,
            coverTransition:
              tpl.designConfig.coverTransition ?? motionAssignment.coverTransition,
            ambientEffect:
              tpl.designConfig.ambientEffect ?? motionAssignment.ambientEffect,
          }
        : tpl.designConfig,
      sections: normalized,
    };
  });
}
