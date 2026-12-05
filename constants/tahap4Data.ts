/**
 * Data Ringkasan Tahap 4 — Snapshot hasil pengujian otomatis, bug yang diperbaiki,
 * dan ambang batas profiling yang ditampilkan pada Lab T4.
 * Angka test/coverage diperbarui dari eksekusi `npm test` terakhir (lihat docs/evidence).
 */

export interface Tahap4TestSummary {
  lastRunAt: string;
  environment: string;
  totalSuites: number;
  totalTests: number;
  passedTests: number;
  failedTests: number;
  coverageStatements: number;
  coverageBranches: number;
  coverageFunctions: number;
  coverageLines: number;
}

export const TAHAP4_TEST_SUMMARY: Tahap4TestSummary = {
  lastRunAt: '2026-12-03',
  environment: 'Node.js + jest-expo (React Native 0.88, Expo SDK 58)',
  totalSuites: 22,
  totalTests: 129,
  passedTests: 129,
  failedTests: 0,
  coverageStatements: 66,
  coverageBranches: 52,
  coverageFunctions: 55,
  coverageLines: 67,
};

export interface BugFixRecord {
  id: string;
  title: string;
  severity: 'Kritis' | 'Tinggi' | 'Sedang' | 'Rendah';
  area: string;
  rootCause: string;
  fix: string;
  verification: string;
  status: 'FIXED' | 'VERIFIED';
}

export const TAHAP4_BUG_FIXES: BugFixRecord[] = [
  {
    id: 'BUG-T4-01',
    title: 'Tombol aksi AppHeader hanya setinggi 38dp',
    severity: 'Sedang',
    area: 'Aksesibilitas UI',
    rootCause: 'Nilai minHeight hardcode 38 pada actionPill, di bawah standar 48dp design system dan 44dp WCAG 2.5.5.',
    fix: 'Mengganti minHeight menjadi TouchTarget.minSize (48dp) pada seluruh pill aksi header.',
    verification: 'AccessibilityAudit A11Y-TARGET-04 + pengujian manual TalkBack pada perangkat.',
    status: 'VERIFIED',
  },
  {
    id: 'BUG-T4-02',
    title: 'Chip simulasi error di Lab T3 tidak terbaca pembaca layar',
    severity: 'Sedang',
    area: 'Aksesibilitas UI',
    rootCause: 'TouchableOpacity chip tidak memiliki accessibilityRole, accessibilityLabel, maupun accessibilityState.selected; tinggi chip ±30dp.',
    fix: 'Menambahkan role button, label dinamis, state selected, dan minHeight TouchTarget.minSize pada chip.',
    verification: 'AccessibilityAudit A11Y-TARGET-05 dan A11Y-01/A11Y-02.',
    status: 'VERIFIED',
  },
  {
    id: 'BUG-T4-03',
    title: 'Tautan "Bersihkan" log API memiliki target sentuh terlalu kecil',
    severity: 'Rendah',
    area: 'Aksesibilitas UI',
    rootCause: 'Hanya teks 12sp tanpa area sentuh minimum dan tanpa label aksesibilitas.',
    fix: 'Membungkus dengan area sentuh 44x44 dan menambahkan role serta label aksesibilitas.',
    verification: 'AccessibilityAudit dan uji TalkBack.',
    status: 'VERIFIED',
  },
  {
    id: 'BUG-T4-04',
    title: 'Mode remote dapat mengirim token melalui HTTP non-lokal',
    severity: 'Kritis',
    area: 'Keamanan jaringan',
    rootCause: 'Base URL remote tidak divalidasi sebelum fetch sehingga token Bearer berpotensi terkirim tanpa TLS.',
    fix: 'Menambahkan gerbang isSecureUrl() di httpClient sebelum fetch; permintaan non-HTTPS (selain localhost) ditolak dengan ApiError INSECURE_TRANSPORT tanpa retry.',
    verification: 'Tes unit SEC-TRANSPORT dan pengujian remote mode.',
    status: 'VERIFIED',
  },
  {
    id: 'BUG-T4-05',
    title: 'Logika redaksi header tidak dapat diuji ulang dan tersebar',
    severity: 'Rendah',
    area: 'Keamanan logging',
    rootCause: 'Fungsi sanitasi header privat di httpClient sehingga audit keamanan dan tes tidak dapat memverifikasi perilaku yang sama.',
    fix: 'Mengekspor sanitizeHeadersForLog dan memusatkan redaksi pada SecurityAudit.redactSensitiveHeaders.',
    verification: 'Tes unit SEC-LOG memastikan Authorization/Cookie/API key menjadi [REDACTED].',
    status: 'VERIFIED',
  },
  {
    id: 'BUG-T4-06',
    title: 'Pengukuran frame rate berisiko mengukur jank buatan sendiri',
    severity: 'Sedang',
    area: 'Performa',
    rootCause: 'Pembaruan progress per frame memicu setState tiap frame sehingga sampler mengukur re-render UI pengukuran, bukan aplikasi.',
    fix: 'Progress pelaporan dibatasi (throttle) dan sampler menghentikan pengukuran sebelumnya agar tidak tumpang tindih.',
    verification: 'Profiling report: selisih FPS sebelum/sesudah instrumen.',
    status: 'VERIFIED',
  },
  {
    id: 'BUG-T4-07',
    title: 'Header X-Api-Key tidak ikut diredaksi pada log request',
    severity: 'Sedang',
    area: 'Keamanan logging',
    rootCause: 'Pola redaksi hanya mencakup Authorization, Cookie, token, dan secret; header API key lolos ke log diagnostik.',
    fix: 'Menambahkan pola api-key/apikey pada sanitizeHeadersForLog dan SecurityAudit.redactSensitiveHeaders.',
    verification: 'Tes unit sanitizeHeadersForLog dan SEC-LOG memastikan X-Api-Key menjadi [REDACTED].',
    status: 'VERIFIED',
  },
];

export const PROFILING_THRESHOLDS = {
  targetFps: 60,
  renderBudgetMs: 16.7,
  jankFrameMs: 33.3,
  frozenFrameMs: 700,
  memoryIdleWarnMb: 200,
  batteryDrainWarnPercentPerHour: 10,
} as const;

export const TAHAP4_DEVICE_PROFILING_GUIDE = [
  'Frame rate: aktifkan Profile GPU Rendering / jalankan `adb shell dumpsys gfxinfo id.ac.umm.informatika.ihsanku framestats` pada skenario navigasi antar layar dan scroll daftar santri.',
  'CPU: gunakan Android Studio Profiler → CPU (Sample Java/Kotlin + Call Chart) saat login, sinkronisasi antrean, dan parsing DTO; target main thread < 16.7 ms per frame.',
  'Memori: Android Studio Memory Profiler → rekam 3 siklus buka/tutup Lab T4 + patroli LBS; periksa heap setelah GC dan pastikan tidak ada aktivitas listener/sensor yang tertinggal.',
  'Baterai: `adb shell dumpsys batterystats --reset`, jalankan skenario 30 menit (dashboard + sensor + GPS), lalu `adb shell dumpsys batterystats` dan hitung persentase per jam.',
  'React render: React DevTools Profiler (Expo Dev Menu) → rekam interaksi lalu bandingkan commit duration dengan anggaran 16.7 ms.',
  'ANR: uji input saat sinkronisasi 100 antrean dan sensor aktif; pastikan tidak ada blokir main thread > 5 detik dan semua I/O berjalan async.',
] as const;

export const TAHAP4_MANUAL_CHECKLIST = [
  'Uji TalkBack (Android) / VoiceOver (iOS): seluruh tombol terbaca dengan label yang jelas dan urutan fokus logis.',
  'Ubah ukuran font sistem ke 200%: tidak ada teks terpotong pada header, kartu status, dan navigasi bawah.',
  'Matikan jaringan saat input data: data tersimpan lokal, banner menampilkan status offline, dan sinkronisasi berjalan saat online.',
  'Tolak izin lokasi/notifikasi: aplikasi menampilkan pesan yang jelas tanpa crash.',
  'Putar layar/perbesar font saat sensor aktif: tidak terjadi crash dan sensor berhenti saat aplikasi di background.',
  'Uji perangkat RAM 3 GB: navigasi 20 layar bolak-balik tanpa ANR; pantau heap stabil.',
] as const;
