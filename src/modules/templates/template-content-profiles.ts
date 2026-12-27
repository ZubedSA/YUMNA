import type {
  TemplateSectionDefinition,
  TemplateVersionSchema,
} from "./types";

export type CardItem = {
  badge: string;
  title: string;
  description: string;
};

export type GalleryItem = {
  imageUrl: string;
  caption: string;
};

export type StoryChapter = {
  period: string;
  title: string;
  story: string;
};

export interface TemplateContentProfile {
  openingQuote?: {
    arabic?: string;
    text: string;
    source: string;
  };
  /** Replaces existing custom_cards section content OR adds a new one if missing. */
  infoCards?: {
    sectionKey: string;
    label: string;
    description: string;
    eyebrow: string;
    title: string;
    subtitle: string;
    items: CardItem[];
    /** If true, adds alongside love_story instead of skipping when love_story exists. */
    allowAlongsideLoveStory?: boolean;
  };
  /** Adds a love_story section if the template doesn't have one yet. */
  loveStory?: {
    heading: string;
    chapters: StoryChapter[];
  };
  /** Adds a custom_banner section (e.g., host/parents intro) if sectionKey does not exist. */
  extraBanner?: {
    sectionKey: string;
    label: string;
    description: string;
    eyebrow: string;
    title: string;
    body: string;
    imageUrl?: string;
  };
  gallery?: {
    heading: string;
    subtitle?: string;
    /** Used to replace gallery_items only when specified (e.g., thin or generic galleries). */
    items?: GalleryItem[];
  };
  video: {
    label: string;
    eyebrow: string;
    title: string;
    description: string;
    ctaLabel: string;
  };
  giftIntro?: string;
  closingMessage?: string;
}

// =============================================================================
// BATCH A — Momen Pasangan: Pernikahan (4) & Lamaran / Tunangan (2)
// =============================================================================
export const BATCH_A_PROFILES: Record<string, TemplateContentProfile> = {
  "aurelia-obsidian": {
    openingQuote: {
      arabic:
        "وَمِنْ آيَاتِهِ أَنْ خَلَقَ لَكُم مِّنْ أَنفُسِكُمْ أَزْوَاجًا لِّتَسْكُنُوا إِلَيْهَا وَجَعَلَ بَيْنَكُم مَّوَدَّةً وَرَحْمَةً",
      text: "Dan di antara tanda-tanda kebesaran-Nya ialah Dia menciptakan pasangan hidup untukmu dari jenismu sendiri, agar kamu merasa tenteram di sampingnya, serta dijadikan-Nya di antaramu rasa kasih dan sayang.",
      source: "QS. Ar-Rum : 21",
    },
    infoCards: {
      sectionKey: "wedding_protocol",
      label: "Dress Code & Etiket Malam",
      description: "Panduan busana formal malam dan fasilitas resepsi SCBD.",
      eyebrow: "Panduan Gala",
      title: "Etiket & Nuansa Busana",
      subtitle: "Merajut malam penuh keanggunan bersama keluarga dan sahabat terkasih.",
      allowAlongsideLoveStory: true,
      items: [
        {
          badge: "Dress Code",
          title: "Black Tie / Gaun Malam",
          description: "Disarankan nuansa obsidian, champagne gold, ivory, atau taupe elegan.",
        },
        {
          badge: "Kedatangan",
          title: "Layanan Valet SCBD",
          description: "Tersedia drop-off & valet di Lobby Utama District 8 mulai pukul 08.30 WIB.",
        },
        {
          badge: "Akad Nikah",
          title: "Momen Intim & Khidmat",
          description: "Mohon menjaga ketenangan serta menonaktifkan dering ponsel selama ijab kabul.",
        },
        {
          badge: "Resepsi",
          title: "Dinner & Live Quartet",
          description: "Jamuan malam ditemani alunan string quartet dan sesi foto editorial.",
        },
      ],
    },
    gallery: {
      heading: "Potret Abadi",
      subtitle: "Aurelia & Mahendra",
    },
    video: {
      label: "Film Pre-Wedding & Live Akad",
      eyebrow: "Atelier Cinema",
      title: "Aurelia & Mahendra — The Film",
      description: "Saksikan kisah singkat perjalanan cinta kami serta siaran langsung akad nikah dari The Langham Grand Ballroom.",
      ctaLabel: "Putar Film Cinta",
    },
    giftIntro:
      "Kehadiran dan doa restu Anda merupakan anugerah terindah bagi kami. Apabila berkenan mengirimkan tanda kasih secara jarak jauh, dapat disampaikan melalui rekening berikut:",
  },

  "sakinah-ivory": {
    openingQuote: {
      arabic:
        "وَمِنْ آيَاتِهِ أَنْ خَلَقَ لَكُم مِّنْ أَنفُسِكُمْ أَزْوَاجًا لِّتَسْكُنُوا إِلَيْهَا وَجَعَلَ بَيْنَكُم مَّوَدَّةً وَرَحْمَةً",
      text: "Dan di antara tanda-tanda kekuasaan-Nya ialah Dia menciptakan untukmu pasangan hidup agar kamu merasa tenteram kepadanya, serta menumbuhkan rasa cinta dan kasih sayang di antara kalian.",
      source: "QS. Ar-Rum : 21",
    },
    infoCards: {
      sectionKey: "wedding_protocol",
      label: "Busana & Adab Pendopo",
      description: "Panduan berpakaian tradisional/formal serta kenyamanan di pendopo heritage.",
      eyebrow: "Tata Krama Tamu",
      title: "Panduan Hadir di Pendopo",
      subtitle: "Menjaga kehangatan dan kekhidmatan prosesi adat serta akad nikah.",
      allowAlongsideLoveStory: true,
      items: [
        {
          badge: "Busana",
          title: "Kebaya, Beskap & Batik",
          description: "Nuansa gading, krem emas, sogan lembut, atau cokelat hangat sangat serasi dengan pendopo.",
        },
        {
          badge: "Prosesi",
          title: "Hadir Sebelum Pukul 08.00",
          description: "Prosesi akad nikah dimulai tepat waktu dilanjutkan sungkeman keluarga inti.",
        },
        {
          badge: "Fasilitas",
          title: "Akses Lansia & Musholla",
          description: "Tersedia area duduk prioritas, kursi roda, serta musholla nyaman di sayap timur.",
        },
        {
          badge: "Jamuan",
          title: "Hidangan Nusantara",
          description: "Nikmati sajian khas kerajaan dan wedang rempah hangat usai prosesi.",
        },
      ],
    },
    gallery: {
      heading: "Kenangan Suci",
      subtitle: "Nayla & Rofii",
    },
    video: {
      label: "Video Akad & Kisah Royal Heritage",
      eyebrow: "Sinema Keluarga",
      title: "Menuju Hari Sakinah",
      description: "Momen hangat persiapan pernikahan Nayla & Rofii serta tautan siaran langsung akad dari Pendopo Agung.",
      ctaLabel: "Tonton Dokumentasi",
    },
    giftIntro:
      "Doa restu Bapak/Ibu/Saudara/i adalah mahar kebahagiaan terbaik bagi keluarga kami. Bagi kerabat yang berhalangan hadir dan ingin menitipkan tanda kasih:",
  },

  "senja-botanical": {
    openingQuote: {
      text: "Cinta sejati tumbuh seperti taman yang dirawat bersama—penuh kesabaran, cahaya matahari pagi, dan akar doa yang tak pernah goyah.",
      source: "Catatan Conservatory",
    },
    infoCards: {
      sectionKey: "wedding_protocol",
      label: "Dress Code & Suasana Taman",
      description: "Panduan busana kebun rumah kaca dan kenyamanan acara sore hari.",
      eyebrow: "Garden Notes",
      title: "Nuansa Taman & Busana",
      subtitle: "Kami mengajak Anda merayakan cinta dalam kehangatan rumah kaca dan udara sejuk senja.",
      allowAlongsideLoveStory: true,
      items: [
        {
          badge: "Dress Code",
          title: "Linen & Botanical Pastel",
          description: "Pilihan warna sage, eucalyptus, butter cream, atau dusty rose sangat dianjurkan.",
        },
        {
          badge: "Alas Kaki",
          title: "Nyaman untuk Rumput Taman",
          description: "Disarankan mengenakan block heels, wedges, atau sepatu datar agar nyaman berjalan.",
        },
        {
          badge: "Waktu Terbaik",
          title: "Golden Hour Gathering",
          description: "Area kaca terbuka sejak pukul 15.30 WIB untuk menyambut cahaya senja terbaik.",
        },
        {
          badge: "Unplugged",
          title: "Nikmati Momen Langsung",
          description: "Biarkan mata dan hati menyaksikan ikrar suci sementara tim foto kami mengabadikannya.",
        },
      ],
    },
    gallery: {
      heading: "Jejak di Rumah Kaca",
      subtitle: "Hana & Dimas",
    },
    video: {
      label: "Video Pre-Wedding Botanical",
      eyebrow: "Garden Film",
      title: "Hana & Dimas — Senja di Pinewood",
      description: "Cuplikan romantis di antara kehijauan hutan pinus serta tayangan langsung momen ikrar kami.",
      ctaLabel: "Putar Video Senja",
    },
    giftIntro:
      "Kehadiran Anda di tengah taman hangat kami sudah lebih dari cukup. Jika berkenan menitipkan hadiah untuk rumah tangga baru kami:",
  },

  "nadia-minimalis": {
    openingQuote: {
      arabic: "رَبَّنَا هَبْ لَنَا مِنْ أَزْوَاجِنَا وَذُرِّيَّاتِنَا قُرَّةَ أَعْيُنٍ",
      text: "Ya Tuhan kami, anugerahkanlah kepada kami pasangan hidup dan keturunan yang menjadi penyejuk hati, serta jadikanlah kami teladan bagi orang-orang yang bertakwa.",
      source: "QS. Al-Furqan : 74",
    },
    loveStory: {
      heading: "Babak Kisah Alia & Bagas",
      chapters: [
        {
          period: "2022",
          title: "Galeri & Percakapan Pertama",
          story: "Di sela pembukaan pameran desain interior di Dharmawangsa, dua pandangan bertemu dalam obrolan hangat tentang kopi hitam dan buku arsitektur.",
        },
        {
          period: "2025",
          title: "Tumbuh Bersama dalam Tenang",
          story: "Tiga tahun perjalanan mengajarkan bahwa rumah terbaik bukan tentang megahnya ruang, melainkan ketenangan saat saling mendengarkan.",
        },
        {
          period: "April 2027",
          title: "Ikrar di Dharmawangsa",
          story: "Dengan restu kedua orang tua, kami mengikat janji suci untuk memulai lembaran hidup baru dalam kesederhanaan yang anggun.",
        },
      ],
    },
    infoCards: {
      sectionKey: "wedding_protocol",
      label: "Dress Code & Catatan Editorial",
      description: "Panduan busana monokrom hangat dan informasi parkir galeri.",
      eyebrow: "Guest Guide",
      title: "Estetika & Panduan Tamu",
      subtitle: "Merayakan kesederhanaan yang berkelas bersama lingkaran terdekat kami.",
      items: [
        {
          badge: "Dress Code",
          title: "Monochrome & Warm Ivory",
          description: "Kenakan nuansa hitam, putih gading, beige, atau charcoal untuk harmoni visual.",
        },
        {
          badge: "Intimate",
          title: "Kapasitas Terbatas",
          description: "Acara digelar secara intim; mohon konfirmasi kehadiran melalui formulir RSVP.",
        },
        {
          badge: "Akses",
          title: "The Dharmawangsa Gallery",
          description: "Tersedia layanan valet gratis dan petunjuk ruang dari tim penyambut tamu.",
        },
        {
          badge: "Kenyamanan",
          title: "Suasana Tenang & Syahdu",
          description: "Resepsi disajikan bergaya seated dinner yang hangat dan penuh percakapan.",
        },
      ],
    },
    gallery: {
      heading: "Monokrom & Rasa",
      subtitle: "Alia & Bagas",
    },
    video: {
      label: "Editorial Love Film",
      eyebrow: "Visual Journal",
      title: "Alia & Bagas — A Quiet Promise",
      description: "Film pendek bernuansa editorial mengenai perjalanan sederhana kami menuju hari akad dan resepsi.",
      ctaLabel: "Tonton Film",
    },
    giftIntro:
      "Doa tulus dan kehadiran Anda adalah bentuk apresiasi tertinggi bagi kami. Bila ingin mengirim tanda kasih secara digital:",
  },

  "sienna-atelier-lamaran": {
    openingQuote: {
      text: "Pertunangan bukan sekadar bertukar cincin, melainkan menyatukan dua keluarga dalam satu doa yang sama menuju hari pernikahan.",
      source: "Catatan Pertunangan",
    },
    infoCards: {
      sectionKey: "engagement_guide",
      label: "Prosesi & Busana Khitbah",
      description: "Urutan prosesi hangat lamaran Kania & Arga.",
      eyebrow: "Rangkaian Lamaran",
      title: "Prosesi & Nuansa Busana",
      subtitle: "Menyambut awal niat baik dua keluarga di Sienna Glasshouse Courtyard.",
      allowAlongsideLoveStory: true,
      items: [
        {
          badge: "09.30 WIB",
          title: "Penyambutan & Sambutan",
          description: "Kedatangan keluarga besar Arga disambut hangat di courtyard utama.",
        },
        {
          badge: "10.00 WIB",
          title: "Ikrar Khitbah & Cincin",
          description: "Penyampaian niat baik, penerimaan keluarga Kania, dan penyematan cincin.",
        },
        {
          badge: "Dress Code",
          title: "Terracotta, Sand & Silk",
          description: "Nuansa sienna, cokelat susu, krem pasir, atau sage lembut agar serasi difoto.",
        },
        {
          badge: "11.00 WIB",
          title: "Foto Keluarga & Brunch",
          description: "Potret bersama kedua keluarga dilanjutkan jamuan brunch hangat.",
        },
      ],
    },
    gallery: {
      heading: "Momen Menuju Akad",
      subtitle: "Kania & Arga",
    },
    video: {
      label: "Video Kisah Pertunangan",
      eyebrow: "Rekam Jejak",
      title: "Kania & Arga — The Engagement Reel",
      description: "Cuplikan manis perjalanan cinta dan persiapan hari lamaran kedua keluarga besar kami.",
      ctaLabel: "Putar Reel",
    },
    giftIntro:
      "Kehadiran dan doa restu keluarga adalah hadiah terindah pada hari khitbah ini. Bagi kerabat yang berhalangan hadir:",
  },

  "camellia-atelier-tunangan": {
    openingQuote: {
      arabic: "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ",
      text: "Dengan menyebut nama Allah, dua hati memantapkan langkah dengan restu ayah dan bunda menuju ikatan suci yang diridhai.",
      source: "Doa Pertunangan",
    },
    infoCards: {
      sectionKey: "engagement_rundown",
      label: "Agenda & Dress Code Pertunangan",
      description: "Urutan momen intim pertunangan Shafira & Reyhan.",
      eyebrow: "Intimate Gathering",
      title: "Agenda & Palet Busana",
      subtitle: "Suasana lembut penuh kehangatan di Camellia Lounge & Conservatory.",
      items: [
        {
          badge: "10.00 WIB",
          title: "Kedatangan & Teh Hangat",
          description: "Penyambutan kerabat dekat dengan jamuan teh kamelia dan kudapan klasik.",
        },
        {
          badge: "10.30 WIB",
          title: "Khitbah & Doa Bersama",
          description: "Ikrar niat baik dari perwakilan keluarga Reyhan dan penerimaan keluarga Shafira.",
        },
        {
          badge: "11.15 WIB",
          title: "Tukar Cincin & Hantaran",
          description: "Simbol ikatan suci dan penyerahan seserahan penuh makna dari kedua keluarga.",
        },
        {
          badge: "Dress Code",
          title: "Pearl Blush & Cream",
          description: "Sentuhan blush pastel, mutiara, ivory, atau abu lembut untuk nuansa romantis.",
        },
      ],
    },
    gallery: {
      heading: "Kilau Pertunangan",
      subtitle: "Shafira & Reyhan",
      items: [
        { imageUrl: "/images/templates/wedding-botanical-bride.jpg", caption: "Potret Shafira" },
        { imageUrl: "/images/templates/wedding-botanical-detail.jpg", caption: "Rangkaian Hantaran Camellia" },
        { imageUrl: "/images/templates/wedding-royal-closeup.jpg", caption: "Detail Cincin Pertunangan" },
        { imageUrl: "/images/templates/wedding-table-closeup.jpg", caption: "Jamuan Conservatory" },
      ],
    },
    video: {
      label: "Video Kilas Balik Shafira & Reyhan",
      eyebrow: "Kisah Intim",
      title: "Menuju Hari Pertunangan",
      description: "Kilas balik momen manis serta doa hangat dari kedua keluarga besar untuk Shafira & Reyhan.",
      ctaLabel: "Lihat Video",
    },
    giftIntro:
      "Doa restu Bapak/Ibu/Saudara/i untuk kelancaran menuju pernikahan adalah anugerah terbesar. Jika ingin menitipkan tanda kasih:",
  },
};

export function applyContentProfileToTemplate(
  tpl: TemplateVersionSchema,
  profile: TemplateContentProfile | undefined,
  helpers: {
    makeOpeningQuoteSection: (q: { arabic?: string; text: string; source: string }) => TemplateSectionDefinition;
    makeHighlightCardsSection: (cfg: {
      sectionKey: string;
      label: string;
      description: string;
      eyebrow: string;
      title: string;
      subtitle: string;
      items: CardItem[];
    }) => TemplateSectionDefinition;
    makeGallerySection: (items: GalleryItem[], heading?: string, subtitle?: string) => TemplateSectionDefinition;
    makeVideoSection: (cfg: {
      label: string;
      eyebrow: string;
      title: string;
      description: string;
      ctaLabel: string;
    }) => TemplateSectionDefinition;
  }
): TemplateSectionDefinition[] {
  if (!profile) return tpl.sections;

  const sections: TemplateSectionDefinition[] = tpl.sections.map((s) => ({
    ...s,
    fields: s.fields.map((f) => ({ ...f })),
  }));

  // 1. Opening quote — update existing or add
  if (profile.openingQuote) {
    const qSec = sections.find((s) => s.componentKey === "opening_quote");
    if (qSec) {
      for (const f of qSec.fields) {
        if (f.fieldKey === "quote_arabic" && profile.openingQuote.arabic) {
          f.defaultValue = profile.openingQuote.arabic;
        }
        if (f.fieldKey === "quote_text" || f.fieldKey === "opening_quote") {
          f.defaultValue = profile.openingQuote.text;
        }
        if (f.fieldKey === "quote_source") {
          f.defaultValue = profile.openingQuote.source;
        }
      }
      if (
        profile.openingQuote.arabic &&
        !qSec.fields.some((f) => f.fieldKey === "quote_arabic")
      ) {
        qSec.fields.unshift({
          fieldKey: "quote_arabic",
          label: "Kaligrafi Arab / Ayat",
          type: "TEXTAREA",
          isRequired: false,
          defaultValue: profile.openingQuote.arabic,
          sortOrder: 0,
        });
      }
    } else {
      sections.push(helpers.makeOpeningQuoteSection(profile.openingQuote));
    }
  }

  // 2. Love story — add if missing
  if (profile.loveStory && !sections.some((s) => s.componentKey === "love_story")) {
    sections.push({
      sectionKey: "love_story",
      componentKey: "love_story",
      label: "Kisah Perjalanan Cinta",
      description: "Lini masa momen berharga pasangan hingga hari pernikahan.",
      isRequired: false,
      isDefaultVisible: true,
      isReorderable: true,
      sortOrder: 48,
      fields: [
        {
          fieldKey: "story_heading",
          label: "Judul Kisah",
          type: "TEXT",
          isRequired: false,
          defaultValue: profile.loveStory.heading,
          sortOrder: 1,
        },
        {
          fieldKey: "story_chapters",
          label: "Babak Kisah",
          type: "REPEATER",
          isRequired: false,
          defaultValue: profile.loveStory.chapters,
          subFields: [
            { key: "period", label: "Tahun / Momen", placeholder: "2024" },
            { key: "title", label: "Judul Babak", placeholder: "Pertemuan Pertama" },
            { key: "story", label: "Cerita Singkat", type: "textarea", placeholder: "Kisah singkat..." },
          ],
          sortOrder: 2,
        },
      ],
    });
  }

  // 3. Extra banner (e.g., host or parents intro)
  if (
    profile.extraBanner &&
    !sections.some((s) => s.sectionKey === profile.extraBanner!.sectionKey)
  ) {
    const b = profile.extraBanner;
    const prefix = b.sectionKey;
    sections.push({
      sectionKey: prefix,
      componentKey: "custom_banner",
      label: b.label,
      description: b.description,
      isRequired: false,
      isDefaultVisible: true,
      isReorderable: true,
      sortOrder: 28,
      fields: [
        {
          fieldKey: `${prefix}_eyebrow`,
          label: "Label Kecil Atas",
          type: "TEXT",
          isRequired: false,
          defaultValue: b.eyebrow,
          sortOrder: 1,
        },
        {
          fieldKey: `${prefix}_title`,
          label: "Judul Bagian",
          type: "TEXT",
          isRequired: false,
          defaultValue: b.title,
          sortOrder: 2,
        },
        {
          fieldKey: `${prefix}_body`,
          label: "Keterangan / Sambutan",
          type: "TEXTAREA",
          isRequired: false,
          defaultValue: b.body,
          sortOrder: 3,
        },
        ...(b.imageUrl
          ? [
              {
                fieldKey: `${prefix}_image`,
                label: "Foto Pendukung",
                type: "IMAGE" as const,
                isRequired: false,
                defaultValue: b.imageUrl,
                sortOrder: 4,
              },
            ]
          : []),
      ],
    });
  }

  // 4. Info cards — replace matching custom_cards section content OR add tailored section
  if (profile.infoCards) {
    const c = profile.infoCards;
    const existingCards =
      sections.find((s) => s.sectionKey === c.sectionKey) ??
      sections.find((s) => s.componentKey === "custom_cards");

    if (existingCards) {
      const p = existingCards.sectionKey;
      existingCards.label = c.label;
      existingCards.description = c.description;
      for (const f of existingCards.fields) {
        if (f.fieldKey === `${p}_eyebrow`) f.defaultValue = c.eyebrow;
        if (f.fieldKey === `${p}_title`) f.defaultValue = c.title;
        if (f.fieldKey === `${p}_subtitle`) f.defaultValue = c.subtitle;
        if (f.fieldKey === `${p}_items`) f.defaultValue = c.items;
      }
    } else if (c.allowAlongsideLoveStory || !sections.some((s) => s.componentKey === "love_story")) {
      sections.push(helpers.makeHighlightCardsSection(c));
    }
  }

  // 5. Gallery — upgrade heading, subtitle, and optionally thin items
  if (profile.gallery) {
    const gSec = sections.find((s) => s.componentKey === "gallery");
    if (gSec) {
      for (const f of gSec.fields) {
        if (f.fieldKey === "gallery_heading") f.defaultValue = profile.gallery.heading;
        if (f.fieldKey === "gallery_subtitle" && profile.gallery.subtitle) {
          f.defaultValue = profile.gallery.subtitle;
        }
        if (f.fieldKey === "gallery_items" && profile.gallery.items) {
          f.defaultValue = profile.gallery.items;
        }
      }
    } else if (profile.gallery.items) {
      sections.push(
        helpers.makeGallerySection(
          profile.gallery.items,
          profile.gallery.heading,
          profile.gallery.subtitle
        )
      );
    }
  }

  // 6. Video section — replace instructional default copy with editorial copy
  const vSec = sections.find((s) => s.componentKey === "custom_video");
  if (vSec) {
    const p = vSec.sectionKey;
    vSec.label = profile.video.label;
    for (const f of vSec.fields) {
      if (f.fieldKey === `${p}_eyebrow`) f.defaultValue = profile.video.eyebrow;
      if (f.fieldKey === `${p}_title`) f.defaultValue = profile.video.title;
      if (f.fieldKey === `${p}_description`) f.defaultValue = profile.video.description;
      if (f.fieldKey === `${p}_cta_label`) f.defaultValue = profile.video.ctaLabel;
    }
  } else {
    sections.push(helpers.makeVideoSection(profile.video));
  }

  // 7. Digital gift intro
  if (profile.giftIntro) {
    const giftSec = sections.find((s) => s.componentKey === "digital_gift");
    if (giftSec) {
      const introField = giftSec.fields.find((f) => f.fieldKey === "gift_intro");
      if (introField) introField.defaultValue = profile.giftIntro;
    }
  }

  // 8. Closing message
  if (profile.closingMessage) {
    const clsSec = sections.find((s) => s.componentKey === "closing");
    if (clsSec) {
      const msgField = clsSec.fields.find((f) => f.fieldKey === "closing_message");
      if (msgField) msgField.defaultValue = profile.closingMessage;
    }
  }

  return sections;
}
