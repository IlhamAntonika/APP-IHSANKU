# IHSANKU — Aplikasi Mobile Manajemen Pesantren & Portal Wali Santri

**Tugas Besar Mata Kuliah Pemrograman Mobile — Tahap 5: Final Product, Optimasi, dan Reflection (Proyek PjBL)**  
**Program Studi S-1 Informatika — Fakultas Teknik — Universitas Muhammadiyah Malang (UMM)**

### Tim Pengembang (Kelompok Tim Abu)
| Nama Mahasiswa | NIM | Peran |
| :--- | :--- | :--- |
| **Ilham Antonika Wijaya** | `202410370110452` | Ketua |
| **Muhammad Fayyad Hudzaqi** | `202410370110450` | Anggota |
| **Abu Bakar Hadun** | `202410370110477` | Anggota |
| **Abid Abdullah Ghani** | `202410370110485` | Anggota |

*(Daftar anggota mengikuti grup Kognova Tahap 5. Dokumentasi Tahap 4 sebelumnya juga mencantumkan Rifat Akmal Setianto sebagai kontributor Tahap 4.)*

---

## 1. Ringkasan Pengembangan Tahap 4 → Tahap 5

Project **APP-IHSANKU-TAHAP-5** merupakan kelanjutan langsung dari **APP-IHSANKU-TAHAP-4** dengan mempertahankan 100% identitas visual Emerald Green (`#065F46`), lima role pengguna (**Ustadz, Musyrif, Wali Santri, Pimpinan, Santri**), 36+ layar, Interactive Onboarding, tujuh kondisi offline, REST API Client + JWT/OAuth PKCE, LBS & sensor, telephony, notifikasi, lifecycle, serta seluruh pengujian dan audit Tahap 4. Tahap 5 berfokus pada **produk akhir, optimasi, rilis, dan publikasi**:

1. **APK/Web final:** web build statis v5.0.0 live di **https://ilhamantonika.github.io/** dan arsip `release/IHSANKU-TAHAP5-WEB.zip`; APK preview dan AAB production sudah dibangun melalui EAS Build dan tersedia di **GitHub Releases v5.0.0**.
2. **Source code dan release:** repository **https://github.com/IlhamAntonika/APP-IHSANKU**, versi `5.0.0`, ikon aplikasi, favicon, `eas.json`, release notes, changelog, tag `v5.0.0`, dan aset APK/AAB.
3. **Demo video:** video publikasi 1:56 sudah publik di **https://youtu.be/C-K-8oHC8kY**; video teknis 3:27 tersedia di `docs/video/DEMO_TAHAP5.mp4` + panduan di `docs/DEMO_VIDEO_TAHAP_5.md`.
4. **Poster/dokumentasi:** `docs/poster/POSTER_TAHAP5.png` dan `.pdf`, `docs/DOKUMENTASI_SINGKAT_TAHAP_5.md`, `docs/OPTIMASI_TAHAP_5.md`.
5. **Refleksi dan ringkasan publikasi:** `docs/REFLEKSI_TAHAP_5.md` dan `docs/PENGUMPULAN_KOGNOVA_TAHAP_5.md`.

### Perubahan Utama Tahap 5

- **OPT-01 — Pemisahan `DiagnosticsContext`:** log API tidak lagi memperbarui `AppContext`, sehingga layar domain tidak ikut dirender ulang saat aktivitas jaringan terjadi.
- **OPT-02 — `FlatList` pada 10 layar daftar:** `students`, `attendance-history`, `tahfidz-history`, `notifications`, `payments`, `payment-history`, `permissions`, `permission-history`, `cashless`, dan `library` memakai `LIST_PERF_PROPS`.
- **OPT-03 — `React.memo`:** `RoleProfileCard`, `QuickMenuGrid`, `MetricSummaryRow`, `GradeCircleBadge`, dan `StatusBadge` dibungkus `React.memo`.
- **OPT-04 — `useMemo` / `useCallback`:** filter daftar dan handler navigasi dimemoisasi; baris `StudentRow` dibungkus `React.memo`.
- **OPT-05 — Rilis:** versi 5.0.0, ikon aplikasi, favicon, `eas.json`, web build final, dan arsip rilis.
- **Halaman baru:** `app/(shared)/tahap5-lab.tsx` — pusat informasi final product, optimasi, rilis, publikasi, storyboard video, dan kontribusi tim.
- **Test baru:** `__tests__/context/diagnosticsContext.test.tsx` dan `__tests__/constants/tahap5Data.test.ts`.

---

## 2. Struktur Direktori Terbaru (`APP-IHSANKU-TAHAP-5`)

```text
APP-IHSANKU-TAHAP-5/
├── .gitignore
├── .env.example
├── app.json                                   # v5.0.0, slug ihsanku-tahap-5, ikon, favicon
├── eas.json                                   # Profil development, preview (APK), production (AAB)
├── package.json                               # v5.0.0 + skrip verify/export/build
├── tsconfig.json
├── jest.setup.ts
├── assets/                                    # icon.png, adaptive-icon.png, favicon.png
├── release/
│   ├── IHSANKU-TAHAP5-WEB.zip                 # Arsip web build final
│   └── (APK preview + AAB production)         # Diunggah ke GitHub Releases v5.0.0, tidak di-commit
├── dist/                                      # Web build final (gitignored, hasil export:web)
├── __tests__/                                 # 24 suite / 135 test otomatis
│   ├── api/ auth/ offline/ device/ communication/ lifecycle/ repositories/
│   ├── performance/ security/ accessibility/ services/ utils/
│   ├── components/                            # AppForms, StatusBadge
│   ├── constants/tahap5Data.test.ts           # Baru Tahap 5
│   └── context/diagnosticsContext.test.tsx    # Baru Tahap 5
├── config/env.ts
├── types/api/                                 # common, dto, parsers
├── services/
│   ├── api/ auth/ repositories/ offline/ device/ communication/ lifecycle/
│   ├── performance/ security/ accessibility/
├── context/
│   ├── AppContext.tsx                         # Tanpa apiLogs (Tahap 5)
│   └── DiagnosticsContext.tsx                 # Baru Tahap 5
├── app/
│   ├── (shared)/tahap3-lab.tsx                # Memakai useDiagnostics()
│   ├── (shared)/tahap4-lab.tsx                # Memakai useDiagnostics()
│   ├── (shared)/tahap5-lab.tsx                # Baru Tahap 5
│   └── ... (seluruh 36+ screen 5 role dipertahankan)
├── components/
│   ├── cards/AppCards.tsx                     # React.memo pada 5 komponen
│   ├── common/listConfig.ts                   # Baru Tahap 5: LIST_PERF_PROPS
│   ├── navigation/AppHeader.tsx               # Tombol Lab T5
│   └── ...
├── constants/
│   ├── tahap4Data.ts
│   └── tahap5Data.ts                          # Baru Tahap 5
├── data/mockData.ts
├── docs/
│   ├── PENGUMPULAN_KOGNOVA_TAHAP_5.md         # Jawaban, refleksi, job-desk, panduan submit
│   ├── OPTIMASI_TAHAP_5.md                    # Laporan optimasi
│   ├── RELEASE_NOTES_TAHAP_5.md
│   ├── CHANGELOG_TAHAP_5.md
│   ├── REFLEKSI_TAHAP_5.md
│   ├── DOKUMENTASI_SINGKAT_TAHAP_5.md
│   ├── DEMO_VIDEO_TAHAP_5.md
│   ├── poster/POSTER_TAHAP5.png|.pdf
│   ├── video/DEMO_TAHAP5.mp4
│   ├── screenshots/                           # 16 screenshot lima peran & Lab T3/T4/T5
│   ├── evidence/                              # EVIDENCE_TAHAP5.pdf, JSON test, coverage, log
│   └── ... (dokumentasi Tahap 2–4 dipertahankan)
└── README.md
```

---

## 3. Instalasi, Konfigurasi & Menjalankan Aplikasi

1. **Masuk ke direktori project dan instal dependency:**
   ```bash
   cd APP-IHSANKU-TAHAP-5
   npm install
   ```
2. **Salin template environment variable:**
   ```bash
   cp .env.example .env
   ```
   Default `EXPO_PUBLIC_API_MODE=mock` sehingga seluruh endpoint dapat diuji tanpa server eksternal.
3. **Verifikasi TypeScript & menjalankan pengujian:**
   ```bash
   npm run typecheck
   npm test                 # 135 test, 24 suite
   npm run test:coverage    # laporan coverage di docs/evidence/coverage
   npm run test:ci          # docs/evidence/jest-results-tahap5.json
   npm run verify           # typecheck + test sekaligus
   ```
4. **Jalankan Expo Development Server:**
   ```bash
   npx expo start
   ```
5. **Build web final:**
   ```bash
   npm run export:web       # menghasilkan dist/
   npx serve dist           # atau: python -m http.server 8787 --directory dist
   ```
6. **Build Android melalui EAS (memerlukan akun Expo):**
   ```bash
   npm run build:android:preview     # APK internal
   npm run build:android:production  # AAB production
   ```
7. **Pengujian di perangkat / web:**
   - Buka aplikasi via **Expo Go** pada perangkat fisik Android/iOS, atau buka web build di browser.
   - Ketuk **`Lab T5`** pada App Header (atau menu Lab Tahap 5 di dashboard Musyrif) untuk melihat checklist rilis, optimasi, publikasi, dan tautan Lab T4/T3.
   - Lab Tahap 3 dan Lab Tahap 4 tetap dapat dibuka dari Lab Tahap 5.

---

## 4. Daftar Dokumentasi Tahap 5

- [`docs/DOKUMENTASI_SINGKAT_TAHAP_5.md`](docs/DOKUMENTASI_SINGKAT_TAHAP_5.md) — ringkasan implementasi & hasil
- [`docs/OPTIMASI_TAHAP_5.md`](docs/OPTIMASI_TAHAP_5.md) — laporan lima optimasi dan verifikasi
- [`docs/RELEASE_NOTES_TAHAP_5.md`](docs/RELEASE_NOTES_TAHAP_5.md) — catatan rilis v5.0.0
- [`docs/CHANGELOG_TAHAP_5.md`](docs/CHANGELOG_TAHAP_5.md) — perubahan Tahap 4 → Tahap 5
- [`docs/REFLEKSI_TAHAP_5.md`](docs/REFLEKSI_TAHAP_5.md) — refleksi pembelajaran tim
- [`docs/DEMO_VIDEO_TAHAP_5.md`](docs/DEMO_VIDEO_TAHAP_5.md) — storyboard, naskah, panduan unggah YouTube
- [`docs/PENGUMPULAN_KOGNOVA_TAHAP_5.md`](docs/PENGUMPULAN_KOGNOVA_TAHAP_5.md) — 5 jawaban, refleksi, job-desk, panduan submit
- [`docs/poster/POSTER_TAHAP5.png`](docs/poster/POSTER_TAHAP5.png) dan `.pdf` — poster produk akhir
- [`docs/video/DEMO_TAHAP5.mp4`](docs/video/DEMO_TAHAP5.mp4) — video teknis bernarasi; video publikasi YouTube: https://youtu.be/C-K-8oHC8kY
- [`docs/evidence/EVIDENCE_TAHAP5.pdf`](docs/evidence/EVIDENCE_TAHAP5.pdf) — evidence submission Kognova
- [`docs/evidence/`](docs/evidence/) — log Jest, hasil JSON, coverage, ringkasan
- [`docs/screenshots/`](docs/screenshots/) — screenshot asli lima peran & Lab T3/T4/T5

Dokumentasi Tahap 2–4 sebelumnya tetap dipertahankan pada folder `docs/`.

---

## 5. Hasil Pengujian Ringkas (per 23 Desember 2026)

| Metrik | Hasil |
| :--- | :--- |
| Test suite | **24 / 24 lulus** |
| Test otomatis | **135 / 135 lulus (100%)** |
| Statement coverage | **66,30%** |
| Line coverage | **66,89%** |
| Function coverage | **55,33%** |
| Branch coverage | **51,94%** |
| `tsc --noEmit` | **0 error** |
| Audit keamanan | **8 kontrol lulus, skor 100/100** (mode mock) |
| Audit aksesibilitas | **14 pemeriksaan otomatis lulus, skor 100/100** |
| Web build | **1,64 MB** (69 berkas, sebelum kompresi); arsip **0,48 MB** |
| APK preview | **90,55 MB** (EAS Build, versionCode 5, Android) |
| AAB production | **63,25 MB** (EAS Build, versionCode 6, Android) |
| Checklist rilis | **5 / 5** |

**Web publik:** https://ilhamantonika.github.io/  
**Video demo publik:** https://youtu.be/C-K-8oHC8kY  
**Rilis APK/AAB:** https://github.com/IlhamAntonika/APP-IHSANKU/releases/tag/v5.0.0

---

## 6. Kesiapan Rilis & Keterbatasan

**Siap:** web final publik, APK preview, AAB production, source code, ikon, konfigurasi EAS, test, audit, poster, video demo publik, evidence PDF, dan dokumentasi.

**Langkah berikutnya:** pasang APK preview dan uji perangkat fisik, siapkan backend produksi, konfigurasi OAuth PKCE dan push notification, unggah AAB ke Play Console, serta tingkatkan coverage dan pengujian end-to-end. Detail rencana ada di `docs/REFLEKSI_TAHAP_5.md` dan `docs/PENGUMPULAN_KOGNOVA_TAHAP_5.md`.

---

## 7. Tautan

- Repository: `https://github.com/IlhamAntonika/APP-IHSANKU`
- Web demo: `https://ilhamantonika.github.io/`
- Rilis APK/AAB: `https://github.com/IlhamAntonika/APP-IHSANKU/releases/tag/v5.0.0`
- Video demo publik: `https://youtu.be/C-K-8oHC8kY`
- Video teknis repo: `docs/video/DEMO_TAHAP5.mp4`
