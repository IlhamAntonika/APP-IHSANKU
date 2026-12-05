# IHSANKU — Aplikasi Mobile Manajemen Pesantren & Portal Wali Santri
**Tugas Besar Mata Kuliah Pemrograman Mobile — Tahap 4: Testing dan Profiling**  
**Program Studi S-1 Informatika — Fakultas Teknik — Universitas Muhammadiyah Malang (UMM)**

### Tim Pengembang (Kelompok Tim Abu)
| Nama Mahasiswa | NIM |
| :--- | :--- |
| **Muhammad Fayyad Hudzaqi** | `202410370110450` |
| **Ilham Antonika Wijaya** *(Ketua)* | `202410370110452` |
| **Abu Bakar Hadun** | `202410370110477` |
| **Abid Abdullah Ghani** | `202410370110485` |
| **Rifat Akmal Setianto** | `202410370110494` |

---

## 1. Ringkasan Pengembangan Tahap 3 → Tahap 4

Project **APP-IHSANKU-TAHAP-4** merupakan kelanjutan langsung dari **APP-IHSANKU-TAHAP-3** dengan mempertahankan 100% identitas visual Emerald Green (`#065F46`), 5 role pengguna (**Ustadz, Musyrif, Wali Santri, Pimpinan, Santri**), 36+ screen, *Interactive Onboarding*, 7 kondisi offline, REST API Client + JWT/OAuth PKCE, LBS & sensor, telephony, notifikasi, dan lifecycle. Tahap 4 berfokus pada **mutu perangkat lunak** melalui 5 checklist wajib:

1. **Test Case dan Hasil Uji:** 22 suite Jest + jest-expo dengan **129 test otomatis yang seluruhnya lulus** mencakup unit, integrasi API, UI/component, async, keamanan, dan aksesibilitas. Hasil eksekusi tersimpan di `docs/evidence/`.
2. **Bug/Perbaikan Tercatat:** 7 bug nyata ditemukan, diperbaiki, dan diverifikasi (detail pada `docs/BUG_TRACKER_TAHAP_4.md` dan Lab T4).
3. **API/UI/Async Testing:** Pengujian REST API (mock & remote fetch), retry/backoff, timeout `AbortController`, auto-refresh 401 single-flight, antrean offline + idempotency + konflik 409, pengujian komponen dengan React Native Testing Library, serta pengujian async dengan fake timers.
4. **Profiling Report:** Instrumentasi `services/performance/performanceMonitor.ts` (frame rate, React Profiler, task CPU, heap JS) + dashboard interaktif `Lab T4` + panduan Android Studio Profiler/adb `gfxinfo`/`batterystats`; laporan pada `docs/PROFILING_REPORT_TAHAP_4.md`.
5. **Validasi Keamanan dan Aksesibilitas:** Audit keamanan otomatis (HTTPS enforcement, redaksi token, sanitasi URL, validasi input, pemisahan SecureStore/AsyncStorage) dan audit aksesibilitas WCAG 2.1 (kontras terukur, target sentuh ≥44/48 dp, role/label/state), dengan perbaikan nyata pada komponen UI.

### Perubahan Utama Tahap 4
- **Infrastruktur pengujian:** `jest-expo`, `jest` 30, `@testing-library/react-native` 14, `test-renderer`, konfigurasi coverage & evidence.
- **Halaman baru:** `app/(shared)/tahap4-lab.tsx` — pusat pengujian & profiling interaktif.
- **Service baru:** `services/performance/performanceMonitor.ts`, `services/security/securityAudit.ts`, `services/accessibility/accessibilityAudit.ts`, `utils/urlSafety.ts`.
- **Hardening:** penolakan transport HTTP non-lokal pada mode remote, redaksi `X-Api-Key`, perbaikan target sentuh header/chip, penambahan role/label/state aksesibilitas.
- **Dependency baru:** `expo-battery` untuk pembacaan status baterai nyata pada Lab T4.

---

## 2. Struktur Direktori Terbaru (`APP-IHSANKU-TAHAP-4`)

```text
APP-IHSANKU-TAHAP-4/
├── .gitignore
├── .env.example
├── app.json
├── package.json
├── tsconfig.json
├── jest.setup.ts                              # Mock modul native Expo untuk pengujian
├── __tests__/                                 # 22 suite / 129 test otomatis
│   ├── api/                                   # httpClient, mockApiAdapter, parsers, common
│   ├── auth/                                  # authService, tokenStorage
│   ├── offline/                               # syncQueueManager, networkMonitor
│   ├── device/                                # locationService, sensorService
│   ├── communication/                         # telephonyService, notificationService
│   ├── lifecycle/                             # lifecycleService
│   ├── repositories/                          # ihsankuRepository
│   ├── performance/                           # performanceMonitor
│   ├── security/                              # securityAudit
│   ├── accessibility/                         # accessibilityAudit
│   ├── components/                            # AppForms, StatusBadge (UI + a11y)
│   ├── services/                              # storageService
│   └── utils/                                 # formatters, urlSafety
├── config/env.ts
├── types/api/                                 # common, dto, parsers
├── services/
│   ├── api/                                   # endpoints, httpClient (+HTTPS guard), mockApiAdapter
│   ├── auth/                                  # tokenStorage, authService, oauthService
│   ├── repositories/                          # ihsankuRepository
│   ├── offline/                               # networkMonitor, syncQueueManager
│   ├── device/                                # locationService, sensorService
│   ├── communication/                         # telephonyService, notificationService
│   ├── lifecycle/                             # lifecycleService
│   ├── performance/                           # performanceMonitor.ts (Baru Tahap 4)
│   ├── security/                              # securityAudit.ts (Baru Tahap 4)
│   └── accessibility/                         # accessibilityAudit.ts (Baru Tahap 4)
├── app/
│   ├── (shared)/tahap3-lab.tsx                # Lab Tahap 3 (dipertahankan)
│   ├── (shared)/tahap4-lab.tsx                # Lab Tahap 4 (Baru: testing & profiling)
│   └── ... (seluruh 36+ screen 5 role dipertahankan)
├── components/                                # AppHeader (+ Lab T4), OfflineSyncBanner, dll.
├── constants/tahap4Data.ts                    # Snapshot hasil uji, bug, ambang profiling
├── context/AppContext.tsx
├── data/mockData.ts
├── docs/                                      # Dokumentasi Tahap 2–4
└── docs/evidence/                             # Log Jest, hasil JSON, coverage, ringkasan
```

---

## 3. Instalasi, Konfigurasi & Menjalankan Aplikasi

1. **Masuk ke direktori project dan instal dependency:**
   ```bash
   cd APP-IHSANKU-TAHAP-4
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
   npm test                 # 129 test, 22 suite
   npm run test:coverage    # + laporan coverage di docs/evidence/coverage
   npm run test:ci          # + docs/evidence/jest-results.json
   ```
4. **Jalankan Expo Development Server:**
   ```bash
   npx expo start
   ```
5. **Pengujian di perangkat:**
   - Buka aplikasi via **Expo Go** pada perangkat fisik Android/iOS.
   - Ketuk **`Lab T4`** pada App Header (atau menu Lab Tahap 4 di dashboard Musyrif) untuk:
     - melihat ringkasan hasil test otomatis & coverage;
     - sampling frame rate, React Profiler, task CPU, heap, dan status baterai;
     - menjalankan audit keamanan & aksesibilitas secara langsung;
     - membaca daftar bug/perbaikan serta panduan profiling perangkat.
   - Lab Tahap 3 tetap dapat dibuka melalui tombol di dalam Lab T4.

---

## 4. Daftar Dokumentasi Tahap 4
- [`docs/DOKUMENTASI_SINGKAT_TAHAP_4.md`](docs/DOKUMENTASI_SINGKAT_TAHAP_4.md) — **ringkasan singkat implementasi & hasil pengujian**
- [`docs/TEST_PLAN_TAHAP_4.md`](docs/TEST_PLAN_TAHAP_4.md) — rencana & matriks test case
- [`docs/TESTING_TAHAP_4.md`](docs/TESTING_TAHAP_4.md) — laporan eksekusi & bukti
- [`docs/BUG_TRACKER_TAHAP_4.md`](docs/BUG_TRACKER_TAHAP_4.md) — bug, akar masalah, perbaikan, verifikasi
- [`docs/PROFILING_REPORT_TAHAP_4.md`](docs/PROFILING_REPORT_TAHAP_4.md) — profiling CPU, memori, baterai, frame rate
- [`docs/SECURITY_ACCESSIBILITY.md`](docs/SECURITY_ACCESSIBILITY.md) — validasi keamanan & aksesibilitas
- [`docs/CHANGELOG_TAHAP_4.md`](docs/CHANGELOG_TAHAP_4.md) — perubahan Tahap 3 → Tahap 4
- [`docs/TEAM_CONTRIBUTION.md`](docs/TEAM_CONTRIBUTION.md) — kontribusi tim + **5 jawaban siap salin Draft Editor Tahap 4**
- [`docs/evidence/`](docs/evidence/) — log Jest, hasil JSON, coverage, ringkasan pengujian

Dokumentasi Tahap 2–3 sebelumnya tetap dipertahankan pada folder `docs/`.

---

## 5. Hasil Pengujian Ringkas (per 3 Desember 2026)
| Metrik | Hasil |
| :--- | :--- |
| Test suite | **22 / 22 lulus** |
| Test otomatis | **129 / 129 lulus (100%)** |
| Statement coverage | **66,17%** |
| Line coverage | **66,75%** |
| Function coverage | **55,33%** |
| Branch coverage | **51,94%** |
| `tsc --noEmit` | **0 error** |
| Audit keamanan | **8 kontrol lulus, skor 100/100** (mode mock) |
| Audit aksesibilitas | **14 pemeriksaan otomatis lulus, skor 100/100** |
