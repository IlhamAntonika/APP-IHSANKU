# CHANGELOG — IHSANKU

Semua perubahan penting pada proyek IHSANKU dicatat dalam dokumen ini. Format mengikuti [Keep a Changelog](https://keepachangelog.com/) dan penomoran versi semantik.

## [5.0.0] — 2026-12-23

### Added

- **DiagnosticsContext** (`context/DiagnosticsContext.tsx`) untuk memisahkan log API dari `AppContext`.
- **Lab Tahap 5** (`app/(shared)/tahap5-lab.tsx`) yang menampilkan checklist rilis, optimasi, publikasi, storyboard demo, dan kontribusi tim.
- **Data Tahap 5** (`constants/tahap5Data.ts`) berisi 5 optimasi, checklist rilis, metrik, publikasi, tim, dan 6 adegan demo.
- **Konfigurasi daftar** (`components/common/listConfig.ts`) berisi `LIST_PERF_PROPS`.
- **Aset aplikasi**: `assets/icon.png`, `assets/adaptive-icon.png`, `assets/favicon.png`.
- **Konfigurasi EAS** (`eas.json`) untuk profil development, preview (APK), dan production (AAB).
- **Test baru**: `__tests__/context/diagnosticsContext.test.tsx` (2 test) dan `__tests__/constants/tahap5Data.test.ts` (4 test).
- **Dokumentasi Tahap 5**: `OPTIMASI_TAHAP_5.md`, `REFLEKSI_TAHAP_5.md`, `RELEASE_NOTES_TAHAP_5.md`, `CHANGELOG_TAHAP_5.md`, `DOKUMENTASI_SINGKAT_TAHAP_5.md`, `DEMO_VIDEO_TAHAP_5.md`, `PENGUMPULAN_KOGNOVA_TAHAP_5.md`.
- **Artefak publikasi**: poster PNG/PDF, video demo `DEMO_TAHAP5.mp4`, evidence `EVIDENCE_TAHAP5.pdf`, screenshot lima peran dan lab.
- **Skrip npm**: `verify`, `export:web`, `build:android:preview`, `build:android:production`.

### Changed

- `AppContext` tidak lagi menyimpan `apiLogs`; konsumen log memakai `useDiagnostics()`.
- `app/_layout.tsx` membungkus aplikasi dengan `DiagnosticsProvider`.
- `tahap3-lab.tsx`, `tahap4-lab.tsx`, dan `tahap5-lab.tsx` memakai `useDiagnostics()`.
- 10 layar daftar dimigrasikan dari `ScrollView` + `map` ke `FlatList` dengan `LIST_PERF_PROPS`:
  - `app/(ustadz)/students.tsx`
  - `app/(ustadz)/attendance-history.tsx`
  - `app/(ustadz)/tahfidz-history.tsx`
  - `app/(wali)/notifications.tsx`
  - `app/(wali)/payments.tsx`
  - `app/(wali)/payment-history.tsx`
  - `app/(musyrif)/permissions.tsx`
  - `app/(musyrif)/permission-history.tsx`
  - `app/(santri)/cashless.tsx`
  - `app/(santri)/library.tsx`
- `components/cards/AppCards.tsx`: `RoleProfileCard`, `QuickMenuGrid`, `MetricSummaryRow`, `GradeCircleBadge`, dan `StatusBadge` dibungkus `React.memo`.
- Filter daftar memakai `useMemo`; handler navigasi dan baris `StudentRow` memakai `useCallback`/`React.memo`.
- `AppHeader` mengarahkan tombol Lab ke Lab Tahap 5 dengan label `Lab T5`.
- Dashboard Musyrif menambahkan menu `Lab Tahap 5`.
- Splash screen dan login menampilkan label Tahap 5.
- `app.json`: versi `5.0.0`, slug `ihsanku-tahap-5`, `android.versionCode` 5, `ios.buildNumber` 5.0.0, ikon, favicon.
- `package.json`: nama `ihsanku-tahap-5`, versi `5.0.0`, deskripsi Tahap 5; `test:ci` menulis `docs/evidence/jest-results-tahap5.json`.
- `README.md` diperbarui untuk Tahap 5.

### Fixed

- Re-render global akibat log API yang berubah (dipindahkan ke `DiagnosticsContext`).
- Daftar panjang yang merender semua baris sekaligus (migrasi ke `FlatList`).
- Render ulang komponen kartu dengan props identik (`React.memo`).
- Perhitungan filter yang berulang setiap render (`useMemo`).
- Kesiapan rilis: ikon, favicon, versi, dan profil build Android.

### Documentation

- Laporan optimasi, release notes, changelog, refleksi, dokumentasi singkat, panduan video demo, dan draft jawaban Kognova.
- Bukti test: `docs/evidence/jest-results-tahap5.json`, `docs/evidence/coverage/coverage-summary.json`, `docs/evidence/TEST_RUN_LOG_TAHAP5.txt`, `docs/evidence/COVERAGE_RUN_LOG_TAHAP5.txt`, `docs/evidence/WEB_EXPORT_LOG_TAHAP5.txt`.

### Verification

- 24 suite / 135 test lulus.
- `tsc --noEmit` 0 error.
- Coverage: statement 66,30%, line 66,89%, function 55,33%, branch 51,94%.
- Web build 1,64 MB (69 berkas); arsip rilis 0,48 MB; live di https://ilhamantonika.github.io/.
- EAS Build: APK preview 90,55 MB (versionCode 5) dan AAB production 63,25 MB (versionCode 6) berhasil.
- Video demo publik: https://youtu.be/C-K-8oHC8kY.
- GitHub Release: https://github.com/IlhamAntonika/APP-IHSANKU/releases/tag/v5.0.0.

---

## [4.0.0] — 2026-12-03

- Tahap 4: Testing dan Profiling. 22 suite / 129 test, audit keamanan & aksesibilitas, profiling, 7 bug diperbaiki, Lab Tahap 4. Lihat `docs/CHANGELOG_TAHAP_4.md`.

## [3.0.0] — 2026-11

- Tahap 3: REST API, JWT/SecureStore/OAuth PKCE, offline-first, GPS, sensor, telephony, notifikasi, lifecycle, Lab Tahap 3. Lihat `docs/CHANGELOG_TAHAP_3.md`.

## [2.0.0] — 2026-10

- Tahap 2: SRS, UI/UX inklusif, design system, onboarding interaktif, 36 lebih layar lima peran. Lihat dokumen SRS dan analisis pengguna di `docs/`.

## [1.0.0] — 2026-09

- Tahap 1: Proposal proyek IHSANKU dan analisis masalah awal.
