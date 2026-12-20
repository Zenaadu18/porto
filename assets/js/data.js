/**
 * Portfolio Single Source of Truth (Immutable Data Layer)
 * Edit this file to update profile info, projects, skills, services, or testimonials.
 */

export const PORTFOLIO_DATA = Object.freeze({
  profile: Object.freeze({
    brandShort: "SC",
    brandFirst: "Sena",
    brandSecond: "Code",
    fullName: "Sena",
    role: "Web Developer & UI/UX Designer",
    email: "zenaadu18@gmail.com",
    github: "https://github.com/Zenaadu18",
    phoneDisplay: "0853-3372-8954",
    whatsapp: "https://wa.me/6285333728954",
    location: "Kupang, NTT, Indonesia",
    heroPortraitLocal: "assets/images/profile.jpg",
    heroPortraitFallback: "assets/images/profile.jpg",
    aboutPortraitLocal: "assets/images/about.jpg",
    aboutPortraitFallback: "assets/images/about.jpg",
  }),

  projects: Object.freeze([
    {
      id: "siberut",
      featured: true,
      category: "Dashboard",
      badge: "Dashboard",
      title: "SIBERUT · BPAD NTT",
      domain: "siberut.senacode.my.id",
      url: "https://siberut.senacode.my.id/",
      image: "assets/images/projects/siberut.png",
      summary:
        "Sistem Informasi Belanja Rutin UPTD BPAD Provinsi NTT dengan analitik tren pengeluaran bulanan, alokasi rekening, serta ekspor PDF & Excel.",
      details:
        "Platform monitoring keuangan dan belanja rutin UPTD BPAD Provinsi NTT yang memisahkan API backend (Laravel 12, Sanctum, DomPDF, Maatwebsite Excel) dan SPA frontend (React 19, Tailwind CSS v4, Recharts) untuk analitik real-time dan pelaporan instan.",
      tags: ["Laravel 12", "React 19", "Recharts"],
      highlights: [
        "Ringkasan KPI real-time (total pengeluaran, transaksi & rata-rata)",
        "Grafik tren pengeluaran bulanan & alokasi rekening interaktif",
        "Ekspor laporan otomatis ke format PDF (DomPDF) & Excel",
      ],
    },
    {
      id: "map-pkb",
      featured: true,
      category: "GIS",
      badge: "GIS Map",
      title: "SIG Objek PKB Provinsi NTT",
      domain: "map.senacode.my.id",
      url: "https://map.senacode.my.id/",
      image: "assets/images/projects/map-pkb.png",
      summary:
        "Sistem Informasi Geografis interaktif untuk memantau 1,24 juta+ objek Pajak Kendaraan Bermotor dan tingkat kepatuhan di 319 kecamatan NTT.",
      details:
        "Aplikasi WebGIS choropleth interaktif berbasis PHP dan JavaScript yang memvisualisasikan sebaran objek Pajak Kendaraan Bermotor (PKB), tunggakan, dan rasio kepatuhan per kecamatan di seluruh Provinsi NTT secara cepat.",
      tags: ["PHP", "JavaScript", "WebGIS"],
      highlights: [
        "Peta choropleth interaktif mencakup 319 kecamatan di Provinsi NTT",
        "Filter wilayah & ringkasan statistik 1,24 juta+ data kendaraan",
        "Mode analisis kepatuhan dan tunggakan pajak secara geografis",
      ],
    },
    {
      id: "patriot-nusantara",
      featured: true,
      category: "Website",
      badge: "EdTech Platform",
      title: "Bimbel Patriot Nusantara",
      domain: "patriot-nusantara.my.id",
      url: "https://patriot-nusantara.my.id/",
      image: "assets/images/projects/patriot-nusantara.png",
      summary:
        "Platform persiapan Sekolah Kedinasan, CPNS & Tryout CAT di Kupang dengan manajemen paket belajar, bank soal, dan rekap nilai otomatis.",
      details:
        "Website dan platform bimbingan belajar online yang membantu pengelolaan peserta, pendaftaran paket belajar, simulasi Tryout CAT, serta pelaporan hasil evaluasi berbasis Excel menggunakan Laravel 12, Breeze, Alpine.js, dan Tailwind CSS.",
      tags: ["Laravel 12", "Alpine.js", "Tailwind"],
      highlights: [
        "Sistem simulasi Tryout CAT & manajemen paket bimbingan",
        "Impor & ekspor data peserta serta nilai via Maatwebsite Excel",
        "Landing page responsif dengan galeri alumni & pendaftaran cepat",
      ],
    },
    {
      id: "bpad-portal",
      featured: false,
      category: "GovTech",
      badge: "GovTech",
      title: "Pajak.In · Layanan BPAD NTT",
      domain: "bpad.senacode.my.id",
      url: "https://bpad.senacode.my.id/",
      image: "assets/images/projects/bpad-portal.png",
      summary:
        "Portal layanan pajak kendaraan bermotor NTT lengkap dengan cek pajak nopol (DH/EB/ED), simulasi BBN 2, katalog NJKB, dan cek massal.",
      details:
        "Aplikasi layanan publik Badan Pendapatan dan Aset Daerah Provinsi NTT berbasis Laravel 12, Tailwind CSS v4, dan Vite yang memudahkan wajib pajak melakukan estimasi pajak, simulasi balik nama, hingga pengecekan massal secara mobile-first.",
      tags: ["Laravel 12", "Tailwind v4", "Vite"],
      highlights: [
        "Cek pajak nopol NTT (DH/EB/ED) & simulasi Balik Nama (BBN 2)",
        "Katalog NJKB, cek massal, riwayat, dan integrasi Bayar PRO NTT",
        "Desain mobile-first cepat dengan optimasi media otomatis",
      ],
    },
    {
      id: "desa-digital",
      featured: false,
      category: "GovTech",
      badge: "GovTech",
      title: "Portal Desa Camplong II",
      domain: "desa2.senacode.my.id",
      url: "https://desa2.senacode.my.id/",
      image: "assets/images/projects/desa-digital.png",
      summary:
        "Portal resmi Pemerintah Desa Camplong II (Kab. Kupang, NTT) dengan layanan surat online, lapor aduan warga, BUMDes, dan statistik desa.",
      details:
        "Sistem informasi desa berbasis Laravel 12 yang dilengkapi sanitasi konten HTML (Mews Purifier), autentikasi Sanctum, dan generator surat keterangan PDF otomatis (DomPDF) untuk mempercepat pelayanan warga.",
      tags: ["Laravel 12", "Sanctum", "DomPDF"],
      highlights: [
        "Layanan surat online & generator dokumen PDF otomatis",
        "Kanal Lapor & Aduan, informasi BUMDes, Pemdes & BPD, serta statistik",
        "Sanitasi konten HTML untuk keamanan data publik",
      ],
    },
    {
      id: "dtd-connect",
      featured: false,
      category: "Web App",
      badge: "Web App · PWA",
      title: "DTD Connect · Bank NTT",
      domain: "bante.senacode.my.id",
      url: "https://bante.senacode.my.id/",
      image: "assets/images/projects/dtd-connect.png",
      summary:
        "Aplikasi Direct To Debitor berbasis PWA dengan peta interaktif Leaflet dan dashboard operasional untuk mendukung petugas lapangan.",
      details:
        "Dibangun dengan arsitektur Laravel 12 + Sanctum di sisi backend serta React 19 & Leaflet di sisi frontend. Mendukung mode Progressive Web App (PWA), autentikasi sesi aman, dan pemetaan lokasi debitur.",
      tags: ["Laravel 12", "React 19", "Leaflet"],
      highlights: [
        "Autentikasi aman berbasis Laravel Sanctum",
        "Peta spasial interaktif dengan Leaflet",
        "Optimasi PWA untuk akses cepat di perangkat mobile",
      ],
    },
    {
      id: "izin-kantor",
      featured: false,
      category: "Web App",
      badge: "HR System",
      title: "SIM-IZIN · BPAD NTT",
      domain: "izin.senacode.my.id",
      url: "https://izin.senacode.my.id/",
      image: "assets/images/projects/izin-kantor.png",
      summary:
        "Sistem Informasi & Manajemen Izin Pegawai BPAD NTT berbasis NIP/NIPPPK dengan alur persetujuan cepat dan bantuan AI.",
      details:
        "Aplikasi manajemen izin dan cuti pegawai kantor dengan antarmuka bersih modern. Menggunakan React 19, Vite, Tailwind CSS v4, Express.js, serta integrasi Gemini API sisi server.",
      tags: ["React 19", "Express", "Gemini AI"],
      highlights: [
        "Login pegawai berbasis NIP/NIPPPK & alur persetujuan terstruktur",
        "Integrasi AI sisi server menggunakan Gemini API",
        "Notifikasi interaktif dan rekap riwayat izin lengkap",
      ],
    },
  ]),

  testimonials: Object.freeze([
    {
      group: 0,
      name: "France F. G. Naibobe",
      role: "Founder, Bimbel Patriot Nusantara",
      avatar: "assets/images/testimonials/founder-patriot.png",
      quote:
        "Profesional, responsif, dan paham kebutuhan kami. Platform Bimbel & Tryout CAT berjalan sangat lancar dan membantu siswa kami di Kupang!",
    },
    {
      group: 0,
      name: "Yohana Neno",
      role: "Koordinator Operasional, UPTD BPAD NTT",
      avatar: "assets/images/testimonials/yohana.jpg",
      quote:
        "Dashboard SIBERUT membuat monitoring belanja rutin dan pelaporan bulanan jauh lebih cepat, rapi, dan akurat.",
    },
    {
      group: 0,
      name: "Arnoldus Taneo",
      role: "Analis Data & SIG, Kupang",
      avatar: "assets/images/testimonials/arnoldus.jpg",
      quote:
        "Pemetaan objek PKB se-NTT tampil sangat responsif dan informatif. Sangat membantu analisis potensi pajak per kecamatan.",
    },
    {
      group: 1,
      name: "Marten Lopo",
      role: "Koordinator IT, Layanan Pajak NTT",
      avatar: "assets/images/testimonials/marten.jpg",
      quote:
        "Portal Pajak.In sangat memudahkan masyarakat mengecek pajak nopol dan simulasi balik nama langsung dari HP.",
    },
    {
      group: 1,
      name: "Febriana Kase",
      role: "Perangkat Pelayanan, Desa Camplong II",
      avatar: "assets/images/testimonials/febriana.jpg",
      quote:
        "Portal Desa Camplong II dan fitur surat online sangat memangkas waktu pelayanan administrasi warga kami setiap hari.",
    },
    {
      group: 1,
      name: "Yohanes Bria",
      role: "Tim Operasional Lapangan, Kupang",
      avatar: "assets/images/testimonials/yohanes.jpg",
      quote:
        "Aplikasi DTD Connect berbasis PWA dan peta interaktifnya sangat ringan dipakai di lapangan dengan antarmuka yang bersih.",
    },
  ]),
});
