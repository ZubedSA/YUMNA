import type { TemplateContentProfile } from "./template-content-profiles";

// =============================================================================
// BATCH C — Religius & Keluarga:
// Aqiqah (3), Khitanan (3), Pengajian (3), Baby Shower (2), Acara Keluarga (2)
// =============================================================================
export const BATCH_C_PROFILES: Record<string, TemplateContentProfile> = {
  // ---------------------------------------------------------------------------
  // AQIQAH (3)
  // ---------------------------------------------------------------------------
  "rahma-aqiqah": {
    openingQuote: {
      arabic:
        "بَارَكَ اللَّهُ لَكَ فِي الْمَوْهُوبِ لَكَ، وَشَكَرْتَ الْوَاهِبَ، وَبَلَغَ أَشُدَّهُ، وَرُزِقْتَ بِرَّهُ",
      text: "Semoga Allah memberkahi anak yang dikaruniakan kepadamu, engkau mensyukuri Sang Pemberi, ia mencapai dewasa, dan engkau dikaruniai baktinya.",
      source: "Doa Menyambut Kelahiran",
    },
    infoCards: {
      sectionKey: "aqiqah_meaning",
      label: "Arti Nama Aisyah Humaira & Panduan",
      description: "Makna nama buah hati serta panduan menghadiri tasyakuran aqiqah.",
      eyebrow: "Makna & Doa",
      title: "Arti Nama Aisyah Humaira",
      subtitle: "Untaian doa terbaik dari Bapak Fajar Pratama & Ibu Zahra Amelia.",
      items: [
        {
          badge: "Aisyah",
          title: "Hidup Penuh Kebaikan & Kecerdasan",
          description: "Terinspirasi dari teladan wanita mulia yang cerdas, dermawan, dan lembut hatinya.",
        },
        {
          badge: "Humaira",
          title: "Bercahaya & Berseri Hangat",
          description: "Doa agar senantiasa memancarkan kasih sayang dan keteduhan bagi sekelilingnya.",
        },
        {
          badge: "Rangkaian",
          title: "Marhaban & Cukur Rambut",
          description: "Diawali pembacaan dzikir, doa bersama, tahnik, serta gunting rambut simbolik.",
        },
        {
          badge: "Kenyamanan",
          title: "Busana Sopan & Ramah Balita",
          description: "Nuansa putih atau pastel lembut; tersedia ruang menyusui tenang di lantai dasar.",
        },
      ],
    },
    gallery: {
      heading: "Potret Kecil Aisyah",
      subtitle: "Aisyah Humaira Putri Pratama",
      items: [
        { imageUrl: "/images/templates/aqiqah-pearl-cover.jpg", caption: "Senyum Pertama Aisyah" },
        { imageUrl: "/images/templates/cloud-storybook-table.jpg", caption: "Hampers & Souvenir Doa" },
        { imageUrl: "/images/templates/wedding-table-closeup.jpg", caption: "Jamuan Syukuran Keluarga" },
      ],
    },
    video: {
      label: "Video Kelahiran & Marhaban Aisyah",
      eyebrow: "Kenangan Pertama",
      title: "Selamat Datang, Aisyah Humaira",
      description: "Cuplikan hari pertama kelahiran Aisyah hingga momen hangat pembacaan doa aqiqah di rumah.",
      ctaLabel: "Putar Video",
    },
    giftIntro:
      "Doa tulus agar Aisyah tumbuh menjadi putri yang sehat, cerdas, dan shalihah adalah hadiah paling berharga. Bila ingin menitipkan kado:",
  },

  "aqiqah-pearl-sanctuary": {
    openingQuote: {
      arabic:
        "أُعِيذُكُمَا بِكَلِمَاتِ اللَّهِ التَّامَّةِ مِنْ كُلِّ شَيْطَانٍ وَهَامَّةٍ وَمِنْ كُلِّ عَيْنٍ لَامَّةٍ",
      text: "Aku memohon perlindungan untukmu dengan kalimat-kalimat Allah yang sempurna dari segala gangguan dan pandangan yang membahayakan.",
      source: "Doa Perlindungan Bayi (HR. Bukhari)",
    },
    infoCards: {
      sectionKey: "aqiqah_meaning",
      label: "Arti Nama Zayna Almahyra & Acara",
      description: "Makna nama Zayna Almahyra dan informasi jamuan Bale Asri Pavilion.",
      eyebrow: "Doa dalam Nama",
      title: "Zayna Almahyra",
      subtitle: "Harapan indah dari Bapak Ahmad Zaki & Ibu Hana Salsabila.",
      items: [
        {
          badge: "Zayna",
          title: "Keanggunan & Akhlak Mulia",
          description: "Bermakna perhiasan indah yang mencerminkan kelembutan tutur dan keluhuran budi.",
        },
        {
          badge: "Almahyra",
          title: "Cerdas, Beruntung & Manfaat",
          description: "Doa agar setiap langkahnya membawa kemudahan, ilmu, dan keberkahan luas.",
        },
        {
          badge: "Prosesi",
          title: "Tasmiyah & Doa Syukur",
          description: "Pembacaan doa di Bale Asri Pavilion dilanjutkan ramah tamah bersama keluarga besar.",
        },
        {
          badge: "Dress Code",
          title: "Pearl White & Soft Cream",
          description: "Busana muslim/sopan bernuansa putih mutiara, krem, atau dusty champagne.",
        },
      ],
    },
    gallery: {
      heading: "Pearl Sanctuary Moments",
      subtitle: "Zayna Almahyra",
      items: [
        { imageUrl: "/images/templates/aqiqah-pearl-cover.jpg", caption: "Potret Newborn Zayna" },
        { imageUrl: "/images/templates/wonderland-birthday-decor.jpg", caption: "Sudut Dekorasi Mutiara" },
        { imageUrl: "/images/templates/cloud-storybook-table.jpg", caption: "Bingkisan Syukuran" },
      ],
    },
    video: {
      label: "Video Newborn Zayna Almahyra",
      eyebrow: "Lullaby Film",
      title: "Menyambut Hadirnya Zayna",
      description: "Momen lembut penyambutan buah hati kami serta untaian doa dari kakek, nenek, dan kerabat.",
      ctaLabel: "Tonton Video",
    },
    giftIntro:
      "Kehadiran dan doa keberkahan bagi Zayna merupakan karunia utama bagi kami. Bagi kerabat yang berhalangan hadir:",
  },

  "aqiqah-sage-garden": {
    openingQuote: {
      arabic: "رَبَّنَا هَبْ لَنَا مِنْ أَزْوَاجِنَا وَذُرِّيَّاتِنَا قُرَّةَ أَعْيُنٍ",
      text: "Ya Tuhan kami, anugerahkanlah kepada kami keturunan yang menjadi penyejuk hati dan jadikanlah ia pemimpin bagi orang-orang yang bertakwa.",
      source: "QS. Al-Furqan : 74",
    },
    infoCards: {
      sectionKey: "aqiqah_meaning",
      label: "Arti Nama Arsenio Malik & Acara",
      description: "Makna nama Arsenio Malik dan panduan tasyakuran taman di Kemang.",
      eyebrow: "Makna & Harapan",
      title: "Arsenio Malik Nugroho",
      subtitle: "Titipan terindah Bapak Fajar Nugroho & Ibu Nadya Rahma.",
      items: [
        {
          badge: "Arsenio",
          title: "Berani, Teguh & Berjiwa Ksatria",
          description: "Harapan agar ananda tumbuh tangguh menghadapi tantangan dengan hati yang tenang.",
        },
        {
          badge: "Malik",
          title: "Pemimpin Bijaksana",
          description: "Doa agar kelak menjadi pribadi amanah yang mampu mengayomi sesama.",
        },
        {
          badge: "Acara",
          title: "Doa Pagi & Garden Brunch",
          description: "Rangkaian dzikir syukur dan santap bersama di Taman Pendopo Kemang.",
        },
        {
          badge: "Dress Code",
          title: "Sage Green & Earth Linen",
          description: "Pakaian santun bernuansa hijau sage, krem, atau putih bersih agar sejuk.",
        },
      ],
    },
    gallery: {
      heading: "Tumbuh Penuh Berkah",
      subtitle: "Arsenio Malik",
      items: [
        { imageUrl: "/images/templates/aqiqah-pearl-cover.jpg", caption: "Potret Kecil Arsenio" },
        { imageUrl: "/images/templates/little-safari-table.jpg", caption: "Meja Jamuan Taman Sage" },
        { imageUrl: "/images/templates/wedding-botanical-detail.jpg", caption: "Dekorasi Daun & Bunga" },
      ],
    },
    video: {
      label: "Video Syukuran Arsenio",
      eyebrow: "Garden Keepsake",
      title: "Langkah Pertama Arsenio Malik",
      description: "Cerita hangat hari kelahiran Arsenio dan doa syukur penuh cinta dari kedua orang tua.",
      ctaLabel: "Putar Video",
    },
    giftIntro:
      "Doa tulus untuk kesehatan dan kesalehan Arsenio adalah hadiah terbaik. Bila ingin mengirim tanda kasih secara digital:",
  },

  // ---------------------------------------------------------------------------
  // KHITANAN (3)
  // ---------------------------------------------------------------------------
  "farhan-khitan": {
    openingQuote: {
      arabic: "رَبِّ هَبْ لِي مِنَ الصَّالِحِينَ",
      text: "Ya Tuhanku, anugerahkanlah kepadaku anak yang saleh, berbakti kepada kedua orang tua, serta menjadi cahaya kebaikan bagi masyarakat.",
      source: "QS. As-Saffat : 100",
    },
    infoCards: {
      sectionKey: "khitan_guide",
      label: "Agenda Walimatul Khitan Farhan",
      description: "Susunan acara tasyakuran khitan Muhammad Farhan Al-Ghifari.",
      eyebrow: "Urutan Walimah",
      title: "Rangkaian & Adab Acara",
      subtitle: "Mohon doa restu agar Farhan tumbuh sehat, tangguh, dan berakhlak mulia.",
      items: [
        {
          badge: "09.00 WIB",
          title: "Tilawah & Doa Syukur",
          description: "Pembukaan dengan pembacaan ayat suci Al-Qur'an dan dzikir bersama.",
        },
        {
          badge: "09.45 WIB",
          title: "Tausiyah Menyambut Baligh",
          description: "Nasihat ringan mengenai tanggung jawab ibadah dan bakti kepada orang tua.",
        },
        {
          badge: "10.30 WIB",
          title: "Sungkem & Ramah Tamah",
          description: "Sesi doa restu dari sesepuh keluarga dilanjutkan santap siang di Bale Harmoni.",
        },
        {
          badge: "Dress Code",
          title: "Busana Muslim / Batik Rapi",
          description: "Nuansa putih, emerald, navy, atau krem yang santun dan nyaman.",
        },
      ],
    },
    gallery: {
      heading: "Kenangan Farhan",
      subtitle: "Muhammad Farhan Al-Ghifari",
      items: [
        { imageUrl: "/images/templates/khitan-royal-cover.jpg", caption: "Potret Muhammad Farhan" },
        { imageUrl: "/images/templates/pengajian-serenity-cover.jpg", caption: "Suasana Doa Bersama" },
        { imageUrl: "/images/templates/wedding-table-closeup.jpg", caption: "Jamuan Bale Harmoni" },
      ],
    },
    video: {
      label: "Video Kilas Balik & Doa Farhan",
      eyebrow: "Walimah Film",
      title: "Langkah Baru Muhammad Farhan",
      description: "Cuplikan kebersamaan keluarga dan doa restu hangat menyambut hari walimatul khitan Farhan.",
      ctaLabel: "Tonton Video",
    },
    giftIntro:
      "Doa restu Bapak/Ibu/Saudara/i untuk kesalehan dan kesehatan Farhan adalah karunia terindah. Jika ingin mengirim uang saku atau tanda kasih:",
  },

  "khitan-andalusia-emerald": {
    openingQuote: {
      arabic: "رَبِّ اجْعَلْنِي مُقِيمَ الصَّلَاةِ وَمِن ذُرِّيَّتِي",
      text: "Ya Tuhanku, jadikanlah aku dan anak cucuku orang-orang yang tetap mendirikan shalat; perkenankanlah doa kami.",
      source: "QS. Ibrahim : 40",
    },
    infoCards: {
      sectionKey: "khitan_guide",
      label: "Susunan Acara Graha Andalusia",
      description: "Rangkaian walimatul khitan Muhammad Zaydan Alfarisi.",
      eyebrow: "Andalusian Celebration",
      title: "Prosesi & Panduan Tamu",
      subtitle: "Menyambut masa remaja Muhammad Zaydan dengan penuh syukur dan keberkahan.",
      items: [
        {
          badge: "08.30 WIB",
          title: "Arak-arakan Shalawat",
          description: "Penyambutan hangat ananda Zaydan diiringi lantunan rebana dan shalawat.",
        },
        {
          badge: "09.15 WIB",
          title: "Doa Bersama & Mauidhoh",
          description: "Untaian doa kesalehan dan nasihat penuh hikmah bagi generasi muda Muslim.",
        },
        {
          badge: "10.30 WIB",
          title: "Jamuan Timur Tengah",
          description: "Hidangan nasi kebuli, sajian Nusantara, dan bingkisan untuk para tamu.",
        },
        {
          badge: "Dress Code",
          title: "Emerald, Gold & Ivory",
          description: "Paduan warna zamrud, emas lembut, atau putih agar selaras dengan ballroom.",
        },
      ],
    },
    gallery: {
      heading: "Galeri Andalusia",
      subtitle: "Muhammad Zaydan Alfarisi",
      items: [
        { imageUrl: "/images/templates/khitan-royal-cover.jpg", caption: "Potret Zaydan" },
        { imageUrl: "/images/templates/pengajian-serenity-cover.jpg", caption: "Lantunan Shalawat" },
        { imageUrl: "/images/templates/wedding-royal-closeup.jpg", caption: "Detail Graha Andalusia" },
      ],
    },
    video: {
      label: "Video Dokumentasi Walimatul Khitan",
      eyebrow: "Andalusia Reel",
      title: "Tasyakuran Muhammad Zaydan",
      description: "Momen hangat keluarga besar H. Salman Alfarisi dalam mengiringi babak baru kehidupan Zaydan.",
      ctaLabel: "Putar Video",
    },
    giftIntro:
      "Kehadiran dan lantunan doa dari Bapak/Ibu/Saudara/i sungguh berarti bagi keluarga kami. Bila ingin menitipkan tanda kasih untuk Zaydan:",
  },

  "khitan-heritage-velvet": {
    openingQuote: {
      arabic: "وَالَّذِينَ يَقُولُونَ رَبَّنَا هَبْ لَنَا مِنْ أَزْوَاجِنَا وَذُرِّيَّاتِنَا قُرَّةَ أَعْيُنٍ",
      text: "Semoga ananda Raffa tumbuh menjadi generasi Qurani yang rendah hati, berilmu luas, dan membawa kesejukan bagi sesama.",
      source: "Doa Keluarga Gunawan Wibowo",
    },
    infoCards: {
      sectionKey: "khitan_guide",
      label: "Tata Acara Pendopo Agung Mataram",
      description: "Jadwal walimatul khitan Raffa Al-Kautsar Wibowo bernuansa klasik Jawa.",
      eyebrow: "Heritage Schedule",
      title: "Susunan Acara & Busana",
      subtitle: "Memadukan kehangatan tradisi keluarga dan doa tasyakuran khitan.",
      items: [
        {
          badge: "09.00 WIB",
          title: "Sungkeman & Doa Sesepuh",
          description: "Raffa memohon doa restu kepada kedua orang tua dan para sesepuh keluarga.",
        },
        {
          badge: "10.00 WIB",
          title: "Tahlil & Doa Tasyakuran",
          description: "Pembacaan doa selamat bersama kerabat serta masyarakat sekitar.",
        },
        {
          badge: "11.00 WIB",
          title: "Jamuan Klasik Mataram",
          description: "Hidangan tradisional hangat disajikan di serambi utama Pendopo Agung.",
        },
        {
          badge: "Dress Code",
          title: "Batik Sogan / Koko Krem",
          description: "Busana batik klasik, kebaya lembut, atau koko berwarna hangat nan sopan.",
        },
      ],
    },
    gallery: {
      heading: "Jejak Heritage Raffa",
      subtitle: "Raffa Al-Kautsar Wibowo",
      items: [
        { imageUrl: "/images/templates/khitan-royal-cover.jpg", caption: "Potret Raffa" },
        { imageUrl: "/images/templates/wedding-royal-closeup.jpg", caption: "Nuansa Velvet & Emas" },
        { imageUrl: "/images/templates/wedding-table-closeup.jpg", caption: "Sajian Pendopo Mataram" },
      ],
    },
    video: {
      label: "Video Tasyakuran Raffa",
      eyebrow: "Heritage Film",
      title: "Menyambut Kedewasaan Raffa",
      description: "Potret hangat kebersamaan keluarga besar Gunawan Wibowo dalam merayakan syukuran khitan Raffa.",
      ctaLabel: "Tonton Video",
    },
    giftIntro:
      "Doa restu dan kehadiran kerabat adalah karunia paling utama bagi keluarga kami. Jika berkenan mengirimkan hadiah atau uang saku:",
  },

  // ---------------------------------------------------------------------------
  // PENGAJIAN (3) — digital_gift tetap isDefaultVisible: false
  // ---------------------------------------------------------------------------
  "nur-kajian": {
    openingQuote: {
      arabic:
        "مَنْ سَلَكَ طَرِيقًا يَلْتَمِسُ فِيهِ عِلْمًا سَهَّلَ اللَّهُ لَهُ بِهِ طَرِيقًا إِلَى الْجَنَّةِ",
      text: "Barang siapa menempuh suatu jalan untuk mencari ilmu, maka Allah akan memudahkan baginya jalan menuju surga.",
      source: "HR. Muslim",
    },
    infoCards: {
      sectionKey: "majelis_rundown",
      label: "Susunan Majelis & Adab Kajian",
      description: "Urutan kajian keluarga bersama K.H. Abdullah Karim di Masjid Al-Ikhlas.",
      eyebrow: "Agenda Majelis",
      title: "Rangkaian Kajian Keluarga",
      subtitle: "Merawat keberkahan dan ketenteraman rumah tangga melalui majelis ilmu.",
      items: [
        {
          badge: "08.30 WIB",
          title: "Dzikir Pagi & Tilawah",
          description: "Pembukaan majelis dengan lantunan ayat suci Al-Qur'an bersama jamaah.",
        },
        {
          badge: "09.00 WIB",
          title: "Kajian Inti Keluarga",
          description: "Materi tematik oleh K.H. Abdullah Karim, Lc., M.A. dilanjutkan tanya jawab.",
        },
        {
          badge: "Adab",
          title: "Busana Muslim & Mode Senyap",
          description: "Mohon mengenakan busana tertutup yang sopan serta menonaktifkan dering ponsel.",
        },
        {
          badge: "11.00 WIB",
          title: "Doa & Ramah Tamah",
          description: "Penutupan dengan doa kafaratul majelis dan sajian sederhana di serambi.",
        },
      ],
    },
    gallery: {
      heading: "Suasana Majelis",
      subtitle: "Masjid Al-Ikhlas",
      items: [
        { imageUrl: "/images/templates/pengajian-serenity-cover.jpg", caption: "Serambi Utama Masjid" },
        { imageUrl: "/images/templates/wedding-table-closeup.jpg", caption: "Jamuan Jamaah" },
        { imageUrl: "/images/templates/wedding-royal-closeup.jpg", caption: "Sudut Tenang Kajian" },
      ],
    },
    video: {
      label: "Siaran Langsung Kajian",
      eyebrow: "Live Streaming",
      title: "Ikuti Majelis dari Rumah",
      description: "Bagi jamaah yang berhalangan hadir langsung, kajian ini dapat diikuti bersama secara daring.",
      ctaLabel: "Buka Siaran Kajian",
    },
    giftIntro:
      "Kehadiran dan doa bersama adalah keberkahan utama majelis ini. Saluran infaq majelis hanya dibuka apabila diperlukan oleh panitia.",
  },

  "pengajian-majelis-ivory": {
    openingQuote: {
      arabic: "أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ",
      text: "Ingatlah, hanya dengan mengingat Allah hati menjadi tenteram dan langkah terasa lapang.",
      source: "QS. Ar-Ra'd : 28",
    },
    infoCards: {
      sectionKey: "majelis_rundown",
      label: "Jadwal Kajian & Doa Bersama",
      description: "Susunan acara pengajian keluarga besar H. Abdul Rahman.",
      eyebrow: "Majelis Ivory",
      title: "Susunan Acara & Adab",
      subtitle: "Mengajak sanak saudara duduk bersama dalam ketenangan dzikir dan doa.",
      items: [
        {
          badge: "09.00 WIB",
          title: "Istighotsah & Pembukaan",
          description: "Dzikir pembuka dipimpin panitia keluarga di aula utama Masjid Al-Ikhlas.",
        },
        {
          badge: "09.45 WIB",
          title: "Tausiyah Penyejuk Hati",
          description: "Nasihat bersama Ustadz Dr. H. Ahmad Zaini, Lc., M.A. tentang harmoni keluarga.",
        },
        {
          badge: "10.45 WIB",
          title: "Doa Bersama & Muhasabah",
          description: "Memohon kelapangan rezeki, kesehatan, dan keberkahan bagi seluruh kerabat.",
        },
        {
          badge: "Adab",
          title: "Nuansa Putih / Gading",
          description: "Dianjurkan mengenakan pakaian sopan berwarna cerah atau putih bersih.",
        },
      ],
    },
    gallery: {
      heading: "Teduhnya Majelis",
      subtitle: "Keluarga Besar H. Abdul Rahman",
      items: [
        { imageUrl: "/images/templates/pengajian-serenity-cover.jpg", caption: "Aula & Ruang Dzikir" },
        { imageUrl: "/images/templates/wedding-botanical-detail.jpg", caption: "Rangkaian Putih Majelis" },
        { imageUrl: "/images/templates/wedding-table-closeup.jpg", caption: "Jamuan Silaturahmi" },
      ],
    },
    video: {
      label: "Tayangan Daring Kajian",
      eyebrow: "Kajian Online",
      title: "Live Majelis Ivory",
      description: "Tautan siaran langsung bagi keluarga di luar kota yang ingin turut mengaminkan doa bersama.",
      ctaLabel: "Ikuti Live Kajian",
    },
    giftIntro:
      "Doa tulus dan kehadiran jamaah adalah sebaik-baik hadiah. Kolom infaq tetap tersembunyi secara bawaan demi kekhusyukan majelis.",
  },

  "pengajian-qalbu-midnight": {
    openingQuote: {
      arabic:
        "سُبْحَانَ الَّذِي سَخَّرَ لَنَا هَٰذَا وَمَا كُنَّا لَهُ مُقْرِنِينَ وَإِنَّا إِلَىٰ رَبِّنَا لَمُنقَلِبُونَ",
      text: "Maha Suci Allah yang telah menundukkan semua ini bagi kami, padahal kami sebelumnya tidak mampu menguasainya, dan sesungguhnya kepada Tuhan kami-lah kami akan kembali.",
      source: "Doa Safar (QS. Az-Zukhruf : 13–14)",
    },
    infoCards: {
      sectionKey: "majelis_rundown",
      label: "Rangkaian Walimatussafar Umrah",
      description: "Susunan acara doa safar keberangkatan umrah H. Yusuf & Hj. Rahmawati.",
      eyebrow: "Walimatussafar",
      title: "Agenda Doa Keberangkatan",
      subtitle: "Memohon keikhlasan hati, keselamatan perjalanan, dan umrah yang mabrur.",
      items: [
        {
          badge: "18.30 WIB",
          title: "Shalat Maghrib & Pembukaan",
          description: "Dilaksanakan berjamaah di kediaman keluarga H. Yusuf sebelum doa dimulai.",
        },
        {
          badge: "19.15 WIB",
          title: "Tausiyah Persiapan Baitullah",
          description: "Pesan rohani oleh K.H. Muhammad Fathurrahman mengenai adab dan keikhlasan.",
        },
        {
          badge: "20.00 WIB",
          title: "Doa Safar & Pamitan",
          description: "Doa bersama serta permohonan maaf lahir dan batin menjelang keberangkatan.",
        },
        {
          badge: "Jamuan",
          title: "Santap Malam & Oleh-oleh",
          description: "Ramah tamah hangat bersama tetangga dan kerabat terdekat.",
        },
      ],
    },
    gallery: {
      heading: "Cahaya Baitullah",
      subtitle: "H. Yusuf & Hj. Rahmawati",
      items: [
        { imageUrl: "/images/templates/pengajian-serenity-cover.jpg", caption: "Malam Doa Safar" },
        { imageUrl: "/images/templates/aurelia-obsidian-bg-silk.jpg", caption: "Nuansa Qalbu Midnight" },
        { imageUrl: "/images/templates/wedding-table-closeup.jpg", caption: "Jamuan Hangat Jamaah" },
      ],
    },
    video: {
      label: "Live Doa Safar Umrah",
      eyebrow: "Siaran Keluarga",
      title: "Doa Bersama dari Mana Saja",
      description: "Disediakan bagi sanak saudara di perantauan agar dapat turut hadir dan mengaminkan doa safar.",
      ctaLabel: "Buka Siaran Doa",
    },
    giftIntro:
      "Kami hanya memohon doa restu agar perjalanan ibadah umrah diberi kelancaran dan predikat mabrur.",
  },

  // ---------------------------------------------------------------------------
  // BABY SHOWER (2)
  // ---------------------------------------------------------------------------
  "baby-shower-cloud-pearl": {
    openingQuote: {
      text: "Tujuh bulan penuh syukur dan harap—menanti tangis pertama yang kelak menjadi melodi paling indah di rumah kami.",
      source: "Reza & Clarissa",
    },
    extraBanner: {
      sectionKey: "parents_intro",
      label: "Calon Ayah & Bunda",
      description: "Sapaan hangat dari Reza & Clarissa menjelang kelahiran Baby A.",
      eyebrow: "Parents To Be",
      title: "Reza & Clarissa",
      body: "Dengan rasa syukur atas karunia kehamilan tujuh bulan ini, kami mengundang keluarga dan sahabat terdekat untuk berbagi doa kelancaran persalinan serta kehangatan bersama di The Conservatory Tea Room.",
      imageUrl: "/images/templates/wonderland-birthday-cover.jpg",
    },
    infoCards: {
      sectionKey: "baby_shower_guide",
      label: "Agenda 7 Bulanan & Baby Wishlist",
      description: "Rangkaian acara hangat menyambut kelahiran Baby A.",
      eyebrow: "Tea Time & Mitoni",
      title: "Agenda & Baby Wishlist",
      subtitle: "Merayakan momen manis menjelang hadirnya anggota baru keluarga kami.",
      items: [
        {
          badge: "14.00 WIB",
          title: "Welcome Tea & Doa Bersama",
          description: "Sapaan hangat dan doa agar ibu serta calon bayi senantiasa sehat dan lancar.",
        },
        {
          badge: "14.45 WIB",
          title: "Mitoni & Games Sahabat",
          description: "Sesi foto maternity, tebak berat bayi, dan tulis pesan di kartu kapsul waktu.",
        },
        {
          badge: "Dress Code",
          title: "Cloud White & Pearl Cream",
          description: "Warna lembut putih, krem, atau sampanye untuk nuansa tenang dan fotogenik.",
        },
        {
          badge: "Wishlist",
          title: "Kado Pilihan (Opsional)",
          description: "Perlengkapan katun organik 0–6 bulan, bedong netral, atau buku dongeng bayi.",
        },
      ],
    },
    gallery: {
      heading: "Menanti Baby A",
      subtitle: "Reza & Clarissa",
      items: [
        { imageUrl: "/images/templates/wonderland-birthday-cover.jpg", caption: "Sudut Dekorasi Cloud Pearl" },
        { imageUrl: "/images/templates/cloud-storybook-table.jpg", caption: "Meja Teh & Hampers" },
        { imageUrl: "/images/templates/wonderland-birthday-decor.jpg", caption: "Detail Manis 7 Bulanan" },
      ],
    },
    video: {
      label: "Video Maternity & Doa 7 Bulanan",
      eyebrow: "Waiting For You",
      title: "Perjalanan Tujuh Bulan Kami",
      description: "Kilas balik momen haru sejak kabar pertama kehamilan hingga persiapan menyambut Baby A.",
      ctaLabel: "Putar Video",
    },
    giftIntro:
      "Doa tulus untuk keselamatan ibu dan Baby A adalah kado terbaik bagi kami. Bila ingin menitipkan kado secara digital:",
  },

  "baby-shower-sage-linen": {
    openingQuote: {
      text: "Biru langit atau merah muda lembut—apa pun jawabannya nanti, cintaku dan doa kami sudah menunggumu sejak lama.",
      source: "Dimas & Sinta",
    },
    extraBanner: {
      sectionKey: "parents_intro",
      label: "Calon Ayah & Bunda",
      description: "Profil singkat Dimas & Sinta pada momen Gender Reveal.",
      eyebrow: "Expecting Parents",
      title: "Dimas & Sinta",
      body: "Siapkah Anda menebak apakah buah hati kecil kami seorang pangeran kecil atau putri manis? Mari bergabung dalam sore penuh tawa, doa, dan kejutan di Hutan Kota Garden Terrace.",
      imageUrl: "/images/templates/wedding-botanical-bride.jpg",
    },
    infoCards: {
      sectionKey: "baby_shower_guide",
      label: "Jadwal Kejutan Gender Reveal",
      description: "Urutan momen menebak dan membuka kejutan bersama Dimas & Sinta.",
      eyebrow: "Reveal Timeline",
      title: "Alur Acara & Permainan",
      subtitle: "Jangan lupa siapkan tebakan terbaikmu sebelum momen hitung mundur!",
      items: [
        {
          badge: "15.30 WIB",
          title: "Voting Team Boy / Girl",
          description: "Tempelkan stiker pilihanmu pada papan prediksi dan ambil gelang tim.",
        },
        {
          badge: "16.15 WIB",
          title: "Mini Games & Garden Tea",
          description: "Kuis seru seputar parenting serta camilan hangat bersama para sahabat.",
        },
        {
          badge: "16.45 WIB",
          title: "The Big Reveal!",
          description: "Hitung mundur bersama untuk mengungkap jenis kelamin calon buah hati kami.",
        },
        {
          badge: "17.15 WIB",
          title: "Doa Bersama & Foto Taman",
          description: "Penutup penuh syukur dilanjutkan sesi potret sore di Hutan Kota Terrace.",
        },
      ],
    },
    gallery: {
      heading: "He or She?",
      subtitle: "Dimas & Sinta",
      items: [
        { imageUrl: "/images/templates/little-safari-table.jpg", caption: "Sudut Sage Linen" },
        { imageUrl: "/images/templates/cloud-storybook-cover.jpg", caption: "Teaser Biru atau Blush" },
        { imageUrl: "/images/templates/wedding-botanical-detail.jpg", caption: "Rangkaian Hutan Kota" },
      ],
    },
    video: {
      label: "Video Teaser Gender Reveal",
      eyebrow: "Reveal Preview",
      title: "Momen Kejutan Dimas & Sinta",
      description: "Saksikan momen persiapan dan reaksi penuh haru saat kami membuka amplop kejutan bersama.",
      ctaLabel: "Tonton Momen",
    },
    giftIntro:
      "Kehadiran dan tebakan seru Anda sudah menghangatkan hati kami. Bagi kerabat yang ingin menitipkan hadiah untuk si kecil:",
  },

  // ---------------------------------------------------------------------------
  // ACARA KELUARGA (2)
  // ---------------------------------------------------------------------------
  "keluarga-pendopo-heritage": {
    openingQuote: {
      text: "Sejauh apa pun jarak memisahkan langkah, silaturahmi selalu mempertemukan hati dalam hangatnya pelukan keluarga besar.",
      source: "Trah Wijaya",
    },
    extraBanner: {
      sectionKey: "host_family",
      label: "Sambutan Tuan Rumah Trah Wijaya",
      description: "Pesan hangat panitia silaturahmi dan halal bihalal keluarga besar.",
      eyebrow: "Tuan Rumah",
      title: "Keluarga Besar Trah Wijaya",
      body: "Dengan penuh rasa syukur atas nikmat sehat dan kesempatan berkumpul kembali, panitia mengundang seluruh cabang keluarga besar Wijaya dari berbagai kota untuk hadir melepas rindu, bermaaf-maafan, dan menyapa generasi penerus di Pendopo Ndalem Suryowijayan.",
      imageUrl: "/images/templates/wedding-royal-closeup.jpg",
    },
    infoCards: {
      sectionKey: "family_rundown",
      label: "Susunan Halal Bihalal & Reuni",
      description: "Jadwal silaturahmi, doa bersama, dan foto per generasi Trah Wijaya.",
      eyebrow: "Agenda Reuni",
      title: "Rundown Silaturahmi",
      subtitle: "Merajut kenangan lintas generasi di Pendopo Ndalem Suryowijayan.",
      items: [
        {
          badge: "09.00 WIB",
          title: "Registrasi & Sapa Kangen",
          description: "Penyambutan hangat seluruh cabang keluarga dengan teh tubruk dan jajanan pasar.",
        },
        {
          badge: "10.00 WIB",
          title: "Doa Bersama & Ikrar Maaf",
          description: "Sambutan sesepuh Trah Wijaya dilanjutkan doa arwah dan halal bihalal.",
        },
        {
          badge: "11.00 WIB",
          title: "Foto Bersama per Generasi",
          description: "Potret keluarga besar lengkap dari generasi pertama hingga cicit.",
        },
        {
          badge: "Dress Code",
          title: "Batik Heritage / Earth Tone",
          description: "Busana batik senada atau cokelat hangat untuk dokumentasi tahunan.",
        },
      ],
    },
    gallery: {
      heading: "Arsip Kebersamaan",
      subtitle: "Trah Wijaya",
      items: [
        { imageUrl: "/images/templates/wedding-royal-closeup.jpg", caption: "Suasana Pendopo Heritage" },
        { imageUrl: "/images/templates/wedding-table-closeup.jpg", caption: "Jamuan Lintas Generasi" },
        { imageUrl: "/images/templates/wedding-botanical-detail.jpg", caption: "Sudut Ramah Tamah" },
      ],
    },
    video: {
      label: "Video Kilas Balik Reuni Wijaya",
      eyebrow: "Family Archive",
      title: "Cerita Hangat Tahun ke Tahun",
      description: "Kompilasi dokumentasi reuni keluarga besar Wijaya dari pertemuan sebelumnya hingga tahun ini.",
      ctaLabel: "Putar Arsip",
    },
    giftIntro:
      "Kehadiran Bapak/Ibu/Saudara/i sekeluarga adalah kebahagiaan terbesar panitia. Saluran ini opsional bagi yang ingin ikut berkontribusi.",
  },

  "keluarga-maison-ivory": {
    openingQuote: {
      text: "Dua puluh lima tahun perjalanan bukan hanya tentang lamanya waktu, melainkan kesetiaan memilih satu sama lain setiap hari.",
      source: "Hendra & Ratna",
    },
    infoCards: {
      sectionKey: "family_guide",
      label: "Agenda 25th Silver Anniversary",
      description: "Susunan makan malam intim perayaan ulang tahun perak Hendra & Ratna.",
      eyebrow: "Silver Jubilee",
      title: "Malam Syukuran 25 Tahun",
      subtitle: "Merayakan seperempat abad cinta di Maison Private Dining Room.",
      items: [
        {
          badge: "18.30 WIB",
          title: "Welcome Drink & Galeri Foto",
          description: "Menikmati minuman hangat sambil menyusuri potret perjalanan 25 tahun.",
        },
        {
          badge: "19.15 WIB",
          title: "Toast & Pesan Anak-Anak",
          description: "Untaian terima kasih hangat dari putra-putri dan kerabat inti.",
        },
        {
          badge: "19.45 WIB",
          title: "Intimate Family Dinner",
          description: "Jamuan makan malam hangat ditemani lagu-lagu klasik kenangan tahun 2002.",
        },
        {
          badge: "Dress Code",
          title: "Ivory, Silver & Champagne",
          description: "Sentuhan putih gading, perak lembut, atau champagne formal santai.",
        },
      ],
    },
    gallery: {
      heading: "25 Tahun Berdua",
      subtitle: "Hendra & Ratna",
      items: [
        { imageUrl: "/images/templates/wedding-table-closeup.jpg", caption: "Private Dining Setup" },
        { imageUrl: "/images/templates/wedding-royal-closeup.jpg", caption: "Detail Silver Anniversary" },
        { imageUrl: "/images/templates/wedding-botanical-detail.jpg", caption: "Rangkaian Putih Maison" },
      ],
    },
    video: {
      label: "Video 25 Tahun Perjalanan",
      eyebrow: "Jubilee Film",
      title: "Hendra & Ratna — 2002 to 2027",
      description: "Kilas balik foto lawas, tawa keluarga, dan ucapan hangat sahabat lama merayakan ulang tahun perak.",
      ctaLabel: "Tonton Film",
    },
    giftIntro:
      "Doa dan kebersamaan di meja makan malam ini adalah hadiah terbaik bagi Hendra & Ratna. Bila berhalangan hadir:",
  },
};
