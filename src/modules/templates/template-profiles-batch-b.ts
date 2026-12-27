import type { TemplateContentProfile } from "./template-content-profiles";

// =============================================================================
// BATCH B — Perayaan & Pencapaian: Ulang Tahun (5) & Wisuda (3)
// =============================================================================
export const BATCH_B_PROFILES: Record<string, TemplateContentProfile> = {
  "lumiere-noir-birthday": {
    openingQuote: {
      text: "Tujuh belas tahun bukan sekadar angka, melainkan awal dari keberanian bermimpi lebih tinggi dan bersinar dengan cara sendiri.",
      source: "Clarissa's 17th Journal",
    },
    infoCards: {
      sectionKey: "party_rundown",
      label: "Rundown Malam Gala Sweet 17",
      description: "Urutan acara malam pesta ulang tahun ke-17 Clarissa.",
      eyebrow: "Evening Schedule",
      title: "Alur Malam Gala",
      subtitle: "Malam penuh kilau di The Ritz-Carlton Pacific Ballroom.",
      items: [
        {
          badge: "18.30 WIB",
          title: "Red Carpet & Mocktail",
          description: "Registrasi tamu, sesi potret editorial di backdrop noir, dan welcome mocktail.",
        },
        {
          badge: "19.30 WIB",
          title: "Grand Entrance & Toast",
          description: "Sambutan hangat keluarga, pemotongan kue tiga tingkat, dan perayaan lilin ke-17.",
        },
        {
          badge: "20.30 WIB",
          title: "Dinner & Live Acoustic",
          description: "Jamuan makan malam ditemani penampilan band akustik dan pesan sahabat.",
        },
        {
          badge: "Dress Code",
          title: "Midnight Navy & Champagne",
          description: "Evening attire bernuansa hitam, biru malam, atau emas sampanye yang glamor.",
        },
      ],
    },
    gallery: {
      heading: "Midnight Frames",
      subtitle: "Clarissa's 17th",
    },
    video: {
      label: "Video Kilas Balik 17 Tahun",
      eyebrow: "Aftermovie Preview",
      title: "Seventeen Years of Light",
      description: "Rangkaian kenangan manis perjalanan tumbuh besar Clarissa bersama keluarga dan sahabat terdekat.",
      ctaLabel: "Putar Kilas Balik",
    },
    giftIntro:
      "Kehadiran dan doa baik teman-teman serta keluarga adalah hadiah terindah bagi Clarissa. Bila ingin mengirim kado secara digital:",
  },

  "wonderland-pastel-birthday": {
    openingQuote: {
      text: "Semoga langkah kecil Arumi selalu dipenuhi tawa lembut, kesehatan, kasih sayang keluarga, dan mimpi indah setinggi langit.",
      source: "Doa Papa & Mama",
    },
    infoCards: {
      sectionKey: "party_rundown",
      label: "Rundown Pesta Golden Carousel",
      description: "Agenda ceria ulang tahun ke-3 Arumi di Glasshouse Garden Pavilion.",
      eyebrow: "Party Timeline",
      title: "Agenda Pesta Arumi",
      subtitle: "Ayo bermain, tertawa, dan membuat kenangan manis bersama Arumi!",
      items: [
        {
          badge: "15.00 WIB",
          title: "Meet & Pastel Photo Corner",
          description: "Disambut balon awan dan sesi foto keluarga di taman rumah kaca.",
        },
        {
          badge: "15.45 WIB",
          title: "Storytelling & Magic Show",
          description: "Dongeng interaktif dan atraksi sulap ramah balita yang penuh kejutan.",
        },
        {
          badge: "16.30 WIB",
          title: "Tiup Lilin & Tea Time",
          description: "Potong kue bersama Arumi dilanjutkan sajian manis dan pembagian hampers.",
        },
        {
          badge: "Dress Code",
          title: "Pastel Blush & Ivory",
          description: "Busana nyaman bernuansa blush pink, krem, atau putih gading untuk difoto.",
        },
      ],
    },
    gallery: {
      heading: "Pastel Moments",
      subtitle: "Arumi's 3rd Birthday",
    },
    video: {
      label: "Video Tumbuh Kembang Arumi",
      eyebrow: "Little Memories",
      title: "Tiga Tahun Penuh Tawa",
      description: "Kompilasi momen menggemaskan Arumi dari langkah pertama hingga ulang tahun ke-3.",
      ctaLabel: "Tonton Video",
    },
    giftIntro:
      "Doa tulus untuk tumbuh kembang dan kesehatan Arumi adalah kado terbaik. Jika berhalangan hadir dan ingin menitipkan hadiah:",
  },

  "ceria-festive": {
    openingQuote: {
      text: "Bersyukur atas setiap perjalanan, tawa, dan persahabatan yang menghangatkan tahun demi tahun hingga hari ini.",
      source: "Rayyan's Celebration",
    },
    infoCards: {
      sectionKey: "party_rundown",
      label: "Agenda Celestial Soirée",
      description: "Rangkaian pesta ulang tahun Rayyan di La Maison Patisserie & Lounge.",
      eyebrow: "Celebration Flow",
      title: "Agenda & Dress Code",
      subtitle: "Momen hangat merayakan hari lahir bersama keluarga dan sahabat dekat.",
      items: [
        {
          badge: "16.00 WIB",
          title: "Coffee & Pastry Reception",
          description: "Kopi artisan, kue segar, dan obrolan santai menyambut kedatangan tamu.",
        },
        {
          badge: "17.00 WIB",
          title: "Birthday Toast & Wishes",
          description: "Doa bersama, pemotongan kue ulang tahun, dan ucapan dari orang terdekat.",
        },
        {
          badge: "17.45 WIB",
          title: "Dinner & Karaoke Hangat",
          description: "Santap malam bersama serta sesi foto polaroid kenang-kenangan.",
        },
        {
          badge: "Dress Code",
          title: "Cream, Champagne & Smart Casual",
          description: "Tampilan rapi namun santai dalam warna hangat sesuai tema lounge.",
        },
      ],
    },
    gallery: {
      heading: "Starlight Gallery",
      subtitle: "Rayyan Malik",
      items: [
        { imageUrl: "/images/templates/birthday-festive-cover.jpg", caption: "Suasana Perayaan Rayyan" },
        { imageUrl: "/images/templates/lumiere-birthday-party.jpg", caption: "Kebersamaan Hangat" },
        { imageUrl: "/images/templates/wedding-table-closeup.jpg", caption: "Meja Jamuan Patisserie" },
        { imageUrl: "/images/templates/lumiere-birthday-bg.jpg", caption: "Nuansa Golden Starlight" },
      ],
    },
    video: {
      label: "Video Highlight & Ucapan Sahabat",
      eyebrow: "Birthday Reel",
      title: "Rayyan's Year in Review",
      description: "Kilas balik momen seru sepanjang tahun serta kumpulan ucapan hangat dari keluarga dan sahabat.",
      ctaLabel: "Putar Highlight",
    },
    giftIntro:
      "Kehadiran dan doa terbaik Anda adalah kado terindah bagi Rayyan. Bila berkenan mengirimkan tanda kasih secara digital:",
  },

  "little-safari-birthday": {
    openingQuote: {
      text: "Selamat bertualang di usia 4 tahun, Kenzo! Semoga selalu tumbuh sehat, berani, ceria, dan penuh rasa ingin tahu yang baik.",
      source: "Doa Papa Bima & Mama Clara",
    },
    infoCards: {
      sectionKey: "safari_rundown",
      label: "Jadwal Petualangan Safari Kenzo",
      description: "Urutan aktivitas luar ruang ulang tahun ke-4 Kenzo.",
      eyebrow: "Safari Schedule",
      title: "Misi Seru Hari Pesta",
      subtitle: "Ayo pakai topi petualang dan jelajahi Lembah Rusa Garden Cafe bersama Kenzo!",
      items: [
        {
          badge: "10.00 WIB",
          title: "Check-in & Topi Penjelajah",
          description: "Setiap teman cilik mendapat stiker nama dan topi safari lucu saat tiba.",
        },
        {
          badge: "10.30 WIB",
          title: "Feeding Animals & Treasure Hunt",
          description: "Serunya memberi makan kelinci/rusa dan berburu harta karun di taman.",
        },
        {
          badge: "11.30 WIB",
          title: "Tiup Lilin Kue Safari",
          description: "Bernyanyi bersama, potong kue hutan hijau, dan foto bareng semua teman.",
        },
        {
          badge: "12.00 WIB",
          title: "Makan Siang & Goodie Bag",
          description: "Hidangan ramah anak, es krim, dan bingkisan petualangan untuk dibawa pulang.",
        },
      ],
    },
    gallery: {
      heading: "Little Milestones",
      subtitle: "Kenzo Turns 4",
    },
    video: {
      label: "Video Petualangan Kenzo",
      eyebrow: "Safari Reel",
      title: "Empat Tahun Penuh Cerita",
      description: "Cuplikan tawa, langkah ceria, dan momen bermain Kenzo sepanjang empat tahun yang penuh syukur.",
      ctaLabel: "Putar Video",
    },
    giftIntro:
      "Kehadiran teman-teman dan doa untuk kesehatan Kenzo sudah membuat pesta ini sangat sempurna. Jika ingin menitipkan kado:",
  },

  "cloud-storybook-birthday": {
    openingQuote: {
      text: "Di halaman kedua kisah hidupmu, Milo—semoga dunia selalu ramah, penuh pelukan hangat, dan bintang kecil yang menerangi langkahmu.",
      source: "Papa Daniel & Mama Karin",
    },
    infoCards: {
      sectionKey: "party_rundown",
      label: "Agenda Pesta Awan Milo",
      description: "Rangkaian aktivitas lembut ramah balita untuk ulang tahun ke-2 Milo.",
      eyebrow: "Storybook Schedule",
      title: "Alur Pagi Bersama Milo",
      subtitle: "Dirancang nyaman, hangat, dan aman untuk balita serta orang tua.",
      items: [
        {
          badge: "09.30 WIB",
          title: "Warm Welcome & Play Zone",
          description: "Tamu kecil langsung bebas bermain di area balon awan dan sensory corner.",
        },
        {
          badge: "10.15 WIB",
          title: "Bubble Party & Dongeng",
          description: "Gelembung sabun warna-warni dan cerita singkat bertema bintang kecil.",
        },
        {
          badge: "11.00 WIB",
          title: "Potong Kue Awan & Doa",
          description: "Doa bersama untuk Milo dilanjutkan foto keluarga di backdrop storybook.",
        },
        {
          badge: "11.30 WIB",
          title: "Brunch & Mini Hampers",
          description: "Sajian lembut untuk anak, kopi hangat untuk orang tua, dan bingkisan manis.",
        },
      ],
    },
    gallery: {
      heading: "Cloud Nine Memories",
      subtitle: "Milo Turns 2",
    },
    video: {
      label: "Video Kisah Dua Tahun Milo",
      eyebrow: "Storybook Film",
      title: "Chapter Two — Milo's Journey",
      description: "Kilas balik senyum pertama, kata pertama, dan momen lucu Milo di dua tahun pertamanya.",
      ctaLabel: "Tonton Cerita",
    },
    giftIntro:
      "Doa baik untuk kebahagiaan dan kesehatan Milo adalah hadiah paling berharga. Bagi yang ingin mengirimkan tanda kasih:",
  },

  "oxford-sovereign-wisuda": {
    openingQuote: {
      text: "Keadilan lahir dari ketekunan membaca, keberanian berpikir jernih, dan kerendahan hati untuk terus belajar sepanjang hayat.",
      source: "Refleksi Magister Hukum",
    },
    infoCards: {
      sectionKey: "academic_journey",
      label: "Jejak Akademik & Tesis Hukum",
      description: "Pencapaian studi Magister Hukum Raka Pradipta di Universitas Indonesia.",
      eyebrow: "Academic Record",
      title: "Pencapaian Studi & Karya",
      subtitle: "Merayakan tuntasnya perjalanan akademik dengan predikat Cum Laude.",
      items: [
        {
          badge: "Predikat",
          title: "Cum Laude — IPK 3,88",
          description: "Lulus Program Magister Hukum (LL.M.) Fakultas Hukum Universitas Indonesia.",
        },
        {
          badge: "Tesis",
          title: "Tata Kelola AI & Perlindungan Data",
          description: "Kajian komparatif regulasi privasi digital di Asia Tenggara dan Uni Eropa.",
        },
        {
          badge: "Aktivitas",
          title: "Asisten Riset & Delegasi Moot Court",
          description: "Aktif mendampingi penelitian hukum teknologi serta kompetisi peradilan semu.",
        },
        {
          badge: "Dress Code",
          title: "Formal Navy / Batik Modern",
          description: "Busana rapi bernuansa navy, abu arang, atau krem untuk sesi potret keluarga.",
        },
      ],
    },
    gallery: {
      heading: "Jejak Kampus",
      subtitle: "Raka Pradipta, S.H., LL.M.",
    },
    video: {
      label: "Video Sidang & Tasyakuran Wisuda",
      eyebrow: "Commencement Film",
      title: "Perjalanan Menuju LL.M.",
      description: "Cuplikan momen perjuangan tesis, sidang promosi, serta perayaan kelulusan bersama keluarga tercinta.",
      ctaLabel: "Putar Dokumentasi",
    },
    giftIntro:
      "Kehadiran dan doa restu Anda untuk langkah karier berikutnya sungguh berarti. Jika berhalangan hadir dan ingin mengirim apresiasi:",
  },

  "laurel-ivory-wisuda": {
    openingQuote: {
      text: "Ilmu kedokteran adalah panggilan pengabdian—merawat dengan ketulusan hati, ketepatan ilmu, dan empati yang tak pernah pudar.",
      source: "Refleksi Sumpah Dokter",
    },
    infoCards: {
      sectionKey: "academic_highlights",
      label: "Jejak Pendidikan Profesi Dokter",
      description: "Pencapaian studi kedokteran dan jadwal syukuran dr. Nadhira Azzahra.",
      eyebrow: "Medical Journey",
      title: "Sorotan Studi & Pengabdian",
      subtitle: "Bersyukur menuntaskan pendidikan profesi dokter di Universitas Airlangga.",
      items: [
        {
          badge: "Gelar Baru",
          title: "dr. Nadhira Azzahra",
          description: "Menyelesaikan stase klinik dan sumpah dokter Fakultas Kedokteran UNAIR.",
        },
        {
          badge: "Karya Ilmiah",
          title: "Edukasi Gizi Ibu & Balita",
          description: "Penelitian intervensi pencegahan stunting berbasis puskesmas di Jawa Timur.",
        },
        {
          badge: "Pengabdian",
          title: "Relawan Medis & Bakti Sosial",
          description: "Terlibat dalam pemeriksaan kesehatan gratis bersama tim mahasiswa kedokteran.",
        },
        {
          badge: "Dress Code",
          title: "Ivory, Emerald & Batik Rapi",
          description: "Nuansa lembut putih gading, hijau zamrud, atau pastel hangat untuk foto bersama.",
        },
      ],
    },
    gallery: {
      heading: "Langkah Pengabdian",
      subtitle: "dr. Nadhira Azzahra",
    },
    video: {
      label: "Video Koas & Sumpah Dokter",
      eyebrow: "Graduation Story",
      title: "Jejak Putih Abu ke Jas Dokter",
      description: "Rangkuman perjuangan masa klinik, jaga malam, hingga hari penuh syukur pelantikan dokter baru.",
      ctaLabel: "Tonton Cerita",
    },
    giftIntro:
      "Doa Anda agar setiap langkah pengabdian membawa kesembuhan dan berkah adalah hadiah terindah. Bila ingin mengirim tanda kasih:",
  },

  "karya-wisuda": {
    openingQuote: {
      text: "Setiap baris kode dan malam panjang di laboratorium akhirnya berbuah karya nyata. Terima kasih untuk semua yang percaya pada proses ini.",
      source: "Catatan Kelulusan UGM",
    },
    infoCards: {
      sectionKey: "academic_highlights",
      label: "Sorotan Skripsi & Prestasi Kampus",
      description: "Rangkuman perjalanan studi Ilmu Komputer Dinda Maheswari di UGM.",
      eyebrow: "Thesis & Milestones",
      title: "Jejak Karya & Panduan",
      subtitle: "Merayakan wisuda Sarjana Ilmu Komputer bersama orang tua dan sahabat seperjuangan.",
      items: [
        {
          badge: "Predikat",
          title: "Cum Laude — IPK 3,84",
          description: "Lulus tepat waktu Program Sarjana Ilmu Komputer Universitas Gadjah Mada.",
        },
        {
          badge: "Skripsi",
          title: "Deteksi Dini Penyakit Tanaman",
          description: "Implementasi computer vision ringan berbasis mobile untuk membantu petani lokal.",
        },
        {
          badge: "Komunitas",
          title: "Finalis Hackathon & Asisten Lab",
          description: "Berperan aktif sebagai asisten praktikum kecerdasan buatan dan mentor mahasiswa baru.",
        },
        {
          badge: "Dress Code",
          title: "Semi-Formal & Earth Tone",
          description: "Kenakan pakaian rapi yang nyaman untuk sesi foto di halaman kampus dan jamuan.",
        },
      ],
    },
    gallery: {
      heading: "Galeri Kelulusan",
      subtitle: "Dinda Maheswari, S.Kom.",
      items: [
        { imageUrl: "/images/templates/wisuda-prestige-cover.jpg", caption: "Potret Wisuda UGM" },
        { imageUrl: "/images/templates/wisuda-laurel-bouquet.jpg", caption: "Buket & Ucapan Selamat" },
        { imageUrl: "/images/templates/wisuda-oxford-celebration.jpg", caption: "Tasyakuran Keluarga" },
      ],
    },
    video: {
      label: "Video Kilas Balik Kuliah",
      eyebrow: "Campus Memories",
      title: "Empat Tahun di Yogyakarta",
      description: "Kenangan ruang kuliah, proyek tugas akhir, dan tawa sahabat sepanjang masa studi di UGM.",
      ctaLabel: "Putar Video",
    },
    giftIntro:
      "Kehadiran dan doa restu Anda mengiringi awal perjalanan karier Dinda adalah anugerah besar. Bila ingin mengirim apresiasi digital:",
  },
};
