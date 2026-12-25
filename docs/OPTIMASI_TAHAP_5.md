# LAPORAN OPTIMASI TAHAP 5 — IHSANKU v5.0.0

**Tanggal:** 23 Desember 2026  
**Basis:** IHSANKU Tahap 4 (v4.0.0) → Tahap 5 (v5.0.0)  
**Tujuan:** Meningkatkan efisiensi render, skalabilitas daftar, dan kesiapan rilis tanpa mengubah perilaku fungsional.

---

## 1. Ringkasan Eksekutif

Lima optimasi diterapkan pada produk akhir:

| Kode | Optimasi | Area | Bukti utama |
| :--- | :--- | :--- | :--- |
| OPT-01 | Pemisahan `DiagnosticsContext` | State & re-render | `context/DiagnosticsContext.tsx`, `__tests__/context/diagnosticsContext.test.tsx` |
| OPT-02 | `FlatList` + `LIST_PERF_PROPS` pada 10 layar daftar | Rendering daftar | `components/common/listConfig.ts` + 10 layar |
| OPT-03 | `React.memo` pada komponen kartu bersama | Komponen UI | `components/cards/AppCards.tsx` |
| OPT-04 | `useMemo` / `useCallback` pada filter & handler | Komputasi daftar | Layar daftar & pencarian |
| OPT-05 | Web build final + konfigurasi EAS | Rilis & distribusi | `app.json`, `eas.json`, `assets/`, `dist/` |

Verifikasi akhir: **24 suite / 135 test lulus**, `tsc --noEmit` **0 error**, web build **1,64 MB** (sebelum kompresi), dan seluruh alur lima peran yang direkam untuk video demo berjalan tanpa error konsol.

---

## 2. Baseline dan Temuan Tahap 4

Laporan `docs/PROFILING_REPORT_TAHAP_4.md` mencatat tiga risiko performa:

1. **Re-render konteks global saat log API berubah.** `AppContext` menyimpan `apiLogs`, sehingga setiap request yang menulis log memicu perubahan nilai context dan render ulang layar konsumen `useApp()`.
2. **Daftar panjang berbasis `ScrollView`.** Sepuluh layar daftar merender seluruh baris sekaligus dan mempertahankannya di luar viewport.
3. **Komponen kartu tanpa memoization.** Badge status, kartu profil, dan badge nilai ikut dirender ulang meskipun props tidak berubah.

Optimasi Tahap 5 diarahkan langsung pada ketiga temuan tersebut, ditambah pemantapan rilis.

---

## 3. Detail Optimasi

### OPT-01 — Pemisahan `DiagnosticsContext`

**Masalah:** `apiLogs` berada di `AppContext` dan diperbarui melalui `subscribeApiRequestLogs`. Karena nilai `AppContext.Provider` dibuat ulang setiap render, setiap aktivitas jaringan berpotensi merender ulang seluruh layar yang memakai `useApp()`.

**Implementasi:**
- `context/DiagnosticsContext.tsx` menyediakan `DiagnosticsProvider` dan hook `useDiagnostics()`.
- `DiagnosticsProvider` berlangganan `subscribeApiRequestLogs` dan menyimpan `apiLogs` sendiri dengan `useMemo` untuk nilai context.
- `apiLogs` dihapus dari `AppContext` (interface, state, subscription, dan value).
- `app/_layout.tsx` membungkus navigasi dengan `DiagnosticsProvider` di dalam `AppProvider`.
- `app/(shared)/tahap3-lab.tsx` dan `app/(shared)/tahap4-lab.tsx` mengambil log dari `useDiagnostics()`; `tahap5-lab.tsx` juga memakainya.

**Dampak:** perubahan log API hanya merender konsumen `DiagnosticsContext`, yaitu layar Lab. Layar domain seperti dashboard, daftar santri, tagihan, dan perizinan tidak lagi terpengaruh aktivitas log.

**Bukti:** `__tests__/context/diagnosticsContext.test.tsx` membuktikan provider mengekspos log dari subscription dan melempar error yang jelas bila hook dipakai di luar provider.

**Risiko:** rendah. Kontrak `apiLogs` tetap sama, hanya sumber context yang berubah.

---

### OPT-02 — `FlatList` + `LIST_PERF_PROPS` pada 10 layar daftar

**Masalah:** `ScrollView` + `.map()` merender semua baris sekaligus. Saat data bertambah, biaya mount, memori, dan waktu render naik linear.

**Implementasi:**
- `components/common/listConfig.ts` mengekspor `LIST_PERF_PROPS`:
  - `initialNumToRender: 8`
  - `maxToRenderPerBatch: 8`
  - `updateCellsBatchingPeriod: 50`
  - `windowSize: 7`
  - `removeClippedSubviews: Platform.OS === 'android'`
- Sepuluh layar dikonversi:
  1. `app/(ustadz)/students.tsx`
  2. `app/(ustadz)/attendance-history.tsx`
  3. `app/(ustadz)/tahfidz-history.tsx`
  4. `app/(wali)/notifications.tsx`
  5. `app/(wali)/payments.tsx`
  6. `app/(wali)/payment-history.tsx`
  7. `app/(musyrif)/permissions.tsx`
  8. `app/(musyrif)/permission-history.tsx`
  9. `app/(santri)/cashless.tsx`
  10. `app/(santri)/library.tsx`

**Catatan:** `app/(pimpinan)/finance-summary.tsx` tetap memakai struktur kartu rekap karena daftar transaksi berada di dalam satu kartu ringkasan. Layar tersebut dapat dipecah menjadi header dan baris `FlatList` pada iterasi berikutnya bila volume transaksi bertambah besar.

**Dampak:** jumlah baris yang dirender per batch dibatasi delapan, jendela render dibatasi tujuh viewport, dan baris di luar layar dilepas pada Android. Header (pencarian, tab, banner) ditempatkan di `ListHeaderComponent`, sedangkan tombol bawah di `ListFooterComponent`.

**Bukti:** `npm run typecheck` dan seluruh test lulus; screenshot layar daftar pada `docs/screenshots/` menunjukkan tata letak tetap konsisten.

**Risiko:** rendah. `FlatList` adalah komponen resmi React Native; `removeClippedSubviews` hanya aktif di Android dan dapat dinonaktifkan bila ditemukan masalah clipping.

---

### OPT-03 — `React.memo` pada komponen kartu bersama

**Masalah:** Komponen kartu bersama dirender ulang setiap parent berubah meskipun props identik.

**Implementasi:** `components/cards/AppCards.tsx` membungkus lima komponen dengan `React.memo`:
- `RoleProfileCard`
- `QuickMenuGrid`
- `MetricSummaryRow`
- `GradeCircleBadge`
- `StatusBadge`

**Dampak:** `StatusBadge` yang muncul puluhan kali per layar melewati render ulang bila label dan tone tidak berubah. `RoleProfileCard` dan `GradeCircleBadge` juga stabil untuk props primitif.

**Catatan:** `QuickMenuGrid` dan `MetricSummaryRow` menerima array baru dari parent; manfaat penuh baru terasa bila parent juga mememoisasi array tersebut. Keduanya tetap dibungkus untuk konsistensi dan kesiapan optimasi berikutnya.

**Bukti:** test komponen `StatusBadge` yang sudah ada tetap lulus; tidak ada perubahan kontrak props.

---

### OPT-04 — `useMemo` dan `useCallback`

**Masalah:** Filter pencarian, kategori, dan status dijalankan ulang setiap render; handler navigasi membuat fungsi baru setiap render.

**Implementasi:**
- `app/(ustadz)/students.tsx`: `filteredStudents` dengan `useMemo`; `handleOpenStudent` dengan `useCallback`; baris `StudentRow` dibungkus `React.memo`.
- `app/(wali)/payments.tsx`: `filteredPayments` dengan `useMemo`.
- `app/(ustadz)/tahfidz-history.tsx`: `filtered` dengan `useMemo`.
- `app/(ustadz)/attendance-history.tsx`: `filtered` dengan `useMemo`.
- `app/(musyrif)/permission-history.tsx`: `filtered` dengan `useMemo`.
- `app/(shared)/tahap5-lab.tsx`: `handleOpenUrl` dengan `useCallback`.

**Dampak:** perhitungan filter hanya diulang ketika data atau kriteria berubah; referensi data stabil untuk `FlatList` dan baris memoized.

---

### OPT-05 — Web build final dan konfigurasi EAS

**Masalah:** Belum ada artefak build final, ikon aplikasi, maupun profil build Android.

**Implementasi:**
- `app.json`: versi `5.0.0`, slug `ihsanku-tahap-5`, `android.versionCode: 5`, `ios.buildNumber: "5.0.0"`, `icon`, `adaptiveIcon.foregroundImage`, `web.favicon`.
- `assets/icon.png`, `assets/adaptive-icon.png`, `assets/favicon.png` dibuat dengan identitas Emerald Green.
- `eas.json`: profil `development`, `preview` (APK), `production` (AAB, `autoIncrement`).
- `package.json`: skrip `verify`, `export:web`, `build:android:preview`, `build:android:production`; `test:ci` menulis `docs/evidence/jest-results-tahap5.json`.
- `npx expo export --platform web --output-dir dist` menghasilkan build statis 1,64 MB; arsip `release/IHSANKU-TAHAP5-WEB.zip`.
- Web final live di https://ilhamantonika.github.io/ melalui GitHub Pages.
- EAS project `@ilhamantonika/ihsanku-tahap-5` (`9cfe601a-c44b-4573-89bb-8d64b6f28542`); APK preview (90,55 MB, versionCode 5) dan AAB production (63,25 MB, versionCode 6) berhasil dibangun dan tersedia di GitHub Releases `v5.0.0`.

**Dampak:** produk dapat didemokan sebagai web final publik dan dipasang sebagai APK preview; AAB production siap untuk tahap Play Console.

**Keterbatasan:** build APK/AAB dilakukan melalui EAS Build cloud karena Android SDK/JDK tidak tersedia di mesin lokal; pengujian perangkat fisik belum dilakukan.

---

## 4. Verifikasi

| Pemeriksaan | Hasil |
| :--- | :--- |
| `npm run typecheck` | 0 error |
| `npm test` | 24 suite / 135 test lulus |
| `npm run test:coverage` | statement 66,30%; line 66,89%; function 55,33%; branch 51,94% |
| `npx expo export --platform web` | sukses, `dist/` 1,64 MB; live di https://ilhamantonika.github.io/ |
| `eas build -p android --profile preview` | sukses, APK 90,55 MB (versionCode 5) |
| `eas build -p android --profile production` | sukses, AAB 63,25 MB (versionCode 6) |
| Uji web lima peran (Edge headless) | login, dashboard, daftar, Lab T3/T4/T5 dan Riwayat Pembayaran berjalan tanpa error konsol |
| Uji karakter Kognova | jawaban Tahap 5 tidak memuat tanda pembanding lebih-kecil |

**Perintah reproduksi:**

```bash
npm install
npm run typecheck
npm test
npm run test:coverage
npm run export:web
```

---

## 5. Rekomendasi Lanjutan

1. **Uji Android:** pasang APK preview di perangkat fisik, lakukan UAT lima peran, lalu siapkan unggah AAB ke Play Console.
2. **Deploy web:** web sudah live di GitHub Pages; hosting kampus atau domain kustom dapat dipertimbangkan untuk produksi.
3. **Backend produksi:** aktifkan mode `remote` dengan API HTTPS, OAuth PKCE, dan EAS Project ID.
4. **Virtualisasi lanjutan:** bila data pesantren mencapai ribuan baris, pertimbangkan `FlashList` dan pagination server.
5. **Pengukuran lanjutan:** gunakan React DevTools Profiler dan Android Studio Profiler pada perangkat fisik untuk membandingkan jumlah commit sebelum dan sesudah optimasi.
6. **Perluasan test:** tambahkan pengujian layar dengan RNTL dan end-to-end dengan Detox atau Maestro.
