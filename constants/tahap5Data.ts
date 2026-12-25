export interface Tahap5Optimization {
  id: string;
  title: string;
  area: string;
  before: string;
  after: string;
  impact: string;
  evidence: string;
}

export const TAHAP5_OPTIMIZATIONS: Tahap5Optimization[] = [
  {
    id: 'OPT-01',
    title: 'Pemisahan DiagnosticsContext',
    area: 'State & Re-render',
    before:
      'Setiap log request API memperbarui AppContext sehingga seluruh layar yang memakai useApp() ikut dirender ulang.',
    after:
      'Log API dipindahkan ke DiagnosticsContext. Hanya layar Lab T3/T4/T5 yang berlangganan log; AppContext tidak lagi berubah saat aktivitas jaringan terjadi.',
    impact:
      'Menghilangkan re-render global akibat log API dan memisahkan tanggung jawab state diagnostik dari state domain.',
    evidence: 'context/DiagnosticsContext.tsx + __tests__/context/diagnosticsContext.test.tsx',
  },
  {
    id: 'OPT-02',
    title: 'FlatList + performance props pada 10 layar daftar',
    area: 'Rendering Daftar',
    before:
      'Layar daftar memakai ScrollView + map sehingga seluruh baris dirender sekaligus dan tetap ter-mount di luar viewport.',
    after:
      '10 layar daftar utama memakai FlatList dengan initialNumToRender, maxToRenderPerBatch, windowSize, updateCellsBatchingPeriod, dan removeClippedSubviews (Android) melalui LIST_PERF_PROPS.',
    impact:
      'Jumlah baris yang dirender per batch dibatasi dan memori daftar panjang lebih terkendali saat data bertambah.',
    evidence: 'components/common/listConfig.ts + app/(ustadz)/students.tsx, (ustadz)/attendance-history.tsx, (ustadz)/tahfidz-history.tsx, (wali)/notifications.tsx, (wali)/payments.tsx, (wali)/payment-history.tsx, (musyrif)/permissions.tsx, (musyrif)/permission-history.tsx, (santri)/cashless.tsx, (santri)/library.tsx',
  },
  {
    id: 'OPT-03',
    title: 'React.memo pada komponen kartu bersama',
    area: 'Komponen UI',
    before:
      'Komponen kartu bersama dirender ulang setiap parent berubah meskipun props tidak berubah.',
    after:
      'RoleProfileCard, QuickMenuGrid, MetricSummaryRow, GradeCircleBadge, dan StatusBadge dibungkus React.memo.',
    impact:
      'Render ulang komponen kartu dengan props identik dilewati, termasuk badge status yang muncul puluhan kali per layar.',
    evidence: 'components/cards/AppCards.tsx',
  },
  {
    id: 'OPT-04',
    title: 'useMemo pada filter & pencarian daftar',
    area: 'Komputasi Daftar',
    before:
      'Filter pencarian, kategori, dan status dijalankan ulang setiap render layar.',
    after:
      'Hasil filter di-memoize dengan useMemo dan handler navigasi baris dibungkus useCallback (contoh: Daftar Santri Binaan).',
    impact:
      'Komputasi filter tidak diulang saat state lain berubah dan referensi data stabil untuk FlatList.',
    evidence: 'app/(ustadz)/students.tsx, (wali)/payments.tsx, (ustadz)/tahfidz-history.tsx, (ustadz)/attendance-history.tsx, (musyrif)/permission-history.tsx',
  },
  {
    id: 'OPT-05',
    title: 'Release build web + konfigurasi EAS',
    area: 'Rilis & Distribusi',
    before:
      'Belum ada artefak build final, ikon aplikasi, maupun profil build Android.',
    after:
      'Versi 5.0.0 dengan ikon aplikasi, favicon, eas.json (development/preview APK/production AAB), dan web build statis teroptimasi di dist/ serta arsip release/IHSANKU-TAHAP5-WEB.zip.',
    impact:
      'Produk siap didistribusikan sebagai web final dan siap dibangun menjadi APK/AAB melalui EAS Build.',
    evidence: 'app.json, eas.json, assets/, dist/, release/IHSANKU-TAHAP5-WEB.zip',
  },
];

export interface Tahap5ReleaseChecklistItem {
  id: string;
  title: string;
  done: boolean;
  detail: string;
}

export const TAHAP5_RELEASE_CHECKLIST: Tahap5ReleaseChecklistItem[] = [
  {
    id: 'final-product',
    title: 'APK/Web final',
    done: true,
    detail:
      'Web final v5.0.0 live di https://ilhamantonika.github.io/ dan diarsipkan di release/IHSANKU-TAHAP5-WEB.zip. APK preview dan AAB production sudah dibangun melalui EAS dan tersedia di GitHub Releases.',
  },
  {
    id: 'source-release',
    title: 'Source code dan release',
    done: true,
    detail:
      'Source code Tahap 5 v5.0.0 di repository GitHub, release notes, changelog, tag v5.0.0, dan aset rilis APK/AAB.',
  },
  {
    id: 'demo-video',
    title: 'Demo video',
    done: true,
    detail:
      'Video demo publikasi 1:56 tersedia di https://youtu.be/C-K-8oHC8kY; video teknis 3:27 tersedia di docs/video/DEMO_TAHAP5.mp4.',
  },
  {
    id: 'poster-docs',
    title: 'Poster/dokumentasi',
    done: true,
    detail:
      'Poster Tahap 5 tersedia di docs/poster/POSTER_TAHAP5.png dan .pdf; dokumentasi lengkap di README, docs/DOKUMENTASI_SINGKAT_TAHAP_5.md, dan docs/OPTIMASI_TAHAP_5.md.',
  },
  {
    id: 'reflection-publication',
    title: 'Refleksi dan ringkasan publikasi',
    done: true,
    detail:
      'Refleksi 5 pertanyaan dan ringkasan publikasi tersedia di docs/REFLEKSI_TAHAP_5.md dan docs/PENGUMPULAN_KOGNOVA_TAHAP_5.md.',
  },
];

export const TAHAP5_RELEASE_METRICS = [
  { label: 'Versi', value: 'v5.0.0', tone: 'primary' as const, icon: '🚀' },
  { label: 'Optimasi', value: '5', tone: 'success' as const, icon: '⚡' },
  { label: 'Layar FlatList', value: '10', tone: 'warning' as const, icon: '📜' },
  { label: 'Checklist', value: '5/5', tone: 'success' as const, icon: '✅' },
];

export const TAHAP5_PUBLICATION = {
  title: 'IHSANKU — Aplikasi Mobile Manajemen Pesantren dan Portal Wali Santri',
  tagline: 'Satu aplikasi untuk lima peran: Ustadz, Musyrif, Wali, Pimpinan, dan Santri.',
  summary:
    'IHSANKU menyelesaikan masalah pencatatan manual pesantren yang terpisah-pisah dengan menghadirkan satu aplikasi mobile inklusif untuk presensi, tahfidz, kedisiplinan, perizinan, kesehatan, keuangan, perpustakaan, cashless, dan pengawasan asrama. Produk akhir v5.0.0 telah melalui 135 test otomatis (24 suite), audit keamanan, audit aksesibilitas, profiling performa, optimasi render, serta tersedia sebagai web final publik dan APK/AAB melalui EAS Build.',
  keywords: [
    'manajemen pesantren',
    'portal wali santri',
    'React Native Expo',
    'offline-first',
    'aksesibilitas',
    'IHSANKU',
  ],
  githubUrl: 'https://github.com/IlhamAntonika/APP-IHSANKU',
  webUrl: 'https://ilhamantonika.github.io/',
  youtubeUrl: 'https://youtu.be/C-K-8oHC8kY',
  releaseUrl: 'https://github.com/IlhamAntonika/APP-IHSANKU/releases/tag/v5.0.0',
  webBuildArtifact: 'release/IHSANKU-TAHAP5-WEB.zip',
  posterPath: 'docs/poster/POSTER_TAHAP5.png',
  evidencePath: 'docs/evidence/EVIDENCE_TAHAP5.pdf',
};

export const TAHAP5_TEAM = [
  {
    name: 'Ilham Antonika Wijaya',
    role: 'Ketua Tim',
    nim: '202410370110452',
    jobDesk:
      'Koordinasi rilis, optimasi DiagnosticsContext & FlatList, konfigurasi app.json/eas.json, build web, verifikasi akhir.',
    score: 100,
  },
  {
    name: 'Muhammad Fayyad Hudzaqi',
    role: 'Anggota',
    nim: '202410370110450',
    jobDesk:
      'Audit keamanan akhir, verifikasi RBAC & SecureStore, pengujian ulang suite keamanan, review dokumentasi rilis.',
    score: 100,
  },
  {
    name: 'Abu Bakar Hadun',
    role: 'Anggota',
    nim: '202410370110477',
    jobDesk:
      'Optimasi layar daftar wali/ustadz, pengujian offline queue & sinkronisasi, penyusunan bukti test run Tahap 5.',
    score: 100,
  },
  {
    name: 'Abid Abdullah Ghani',
    role: 'Anggota',
    nim: '202410370110485',
    jobDesk:
      'Demo video dan poster, dokumentasi publikasi, pengujian LBS/sensor/notifikasi pada perangkat, unggah video YouTube.',
    score: 100,
  },
];

export const TAHAP5_DEMO_SCENES = [
  {
    time: '0:00–0:16',
    title: 'Masalah nyata pesantren',
    detail: 'Pencatatan manual yang terpisah-pisah dan dampaknya bagi pesantren, wali, dan pimpinan.',
  },
  {
    time: '0:16–0:31',
    title: 'Satu aplikasi, lima peran',
    detail: 'IHSANKU sebagai solusi terpadu untuk Ustadz, Musyrif, Wali Santri, Pimpinan, dan Santri.',
  },
  {
    time: '0:31–0:57',
    title: 'Fitur inti Ustadz & Wali',
    detail: 'Pencatatan presensi, tahfidz, nilai, serta pemantauan anak oleh wali dari mana saja.',
  },
  {
    time: '0:57–1:20',
    title: 'Keuangan transparan',
    detail: 'Alur tagihan, QRIS/VA, dan ringkasan keuangan dengan catatan prototipe masih simulasi.',
  },
  {
    time: '1:20–1:34',
    title: 'Fasilitas digital lain',
    detail: 'Kartu digital, cashless, perpustakaan, dan patroli asrama.',
  },
  {
    time: '1:34–1:56',
    title: 'Ekosistem & penutup',
    detail: 'Satu sumber data untuk semua peran, identitas IHSANKU, dan penutup.',
  },
];
