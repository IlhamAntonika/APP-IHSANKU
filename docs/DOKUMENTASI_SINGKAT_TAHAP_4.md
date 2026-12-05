# DOKUMENTASI SINGKAT — IHSANKU TAHAP 4 (TESTING DAN PROFILING)

**Proyek:** IHSANKU — Aplikasi Mobile Manajemen Pesantren & Portal Wali Santri  
**Tahap:** 4 (Testing dan Profiling)  
**Kelompok:** Tim Abu — S-1 Informatika, Fakultas Teknik, Universitas Muhammadiyah Malang  
**Versi aplikasi:** 4.0.0  
**Tanggal:** 3 Desember 2026

---

## 1. Tujuan Tahap 4

Menguji fungsi, integrasi, aksesibilitas, keamanan, performa, konsumsi baterai, memory leak, dan risiko ANR pada aplikasi IHSANKU yang telah dibangun pada Tahap 1–3.

**Checklist wajib yang dipenuhi:**

| No | Kriteria | Status |
| :---: | :--- | :---: |
| 1 | Test case dan hasil uji | Terpenuhi |
| 2 | Bug/perbaikan tercatat | Terpenuhi |
| 3 | API/UI/async testing | Terpenuhi |
| 4 | Profiling report | Terpenuhi |
| 5 | Validasi keamanan dan aksesibilitas | Terpenuhi |

---

## 2. Perubahan Utama

| Area | Implementasi |
| :--- | :--- |
| **Testing otomatis** | Jest 30 + jest-expo 58 + React Native Testing Library 14; 22 suite, 129 test |
| **Lab T4** | `app/(shared)/tahap4-lab.tsx` — test summary, profiling FPS/render/CPU/memori/baterai, audit keamanan & aksesibilitas, bug tracker |
| **Instrumentasi performa** | `services/performance/performanceMonitor.ts` — FrameRateSampler, React Profiler, task CPU, heap snapshot |
| **Audit keamanan** | `services/security/securityAudit.ts` + `utils/urlSafety.ts` |
| **Audit aksesibilitas** | `services/accessibility/accessibilityAudit.ts` — kontras WCAG 2.1, target sentuh, checklist manual |
| **Hardening** | HTTPS wajib pada mode remote, redaksi `X-Api-Key`, perbaikan target sentuh & label aksesibilitas |
| **Konfigurasi** | `package.json` v4.0.0, `app.json` slug `ihsanku-tahap-4`, dependency `expo-battery`, `jest.setup.ts` |
| **Dokumentasi** | Test plan, testing report, bug tracker, profiling report, security & accessibility, changelog, 5 jawaban Draft Editor |

Fitur Tahap 1–3 **tidak dihapus**: 5 role, 36+ screen, REST API + JWT/OAuth PKCE, offline-first, LBS/sensor, telephony, notifikasi, dan lifecycle tetap berjalan.

---

## 3. Hasil Pengujian

| Metrik | Hasil |
| :--- | :--- |
| Test suite | **22 / 22 lulus** |
| Test otomatis | **129 / 129 lulus (100%)** |
| TypeScript strict (`tsc --noEmit`) | **0 error** |
| Statement coverage | **66,17%** |
| Line coverage | **66,75%** |
| Function coverage | **55,33%** |
| Branch coverage | **51,94%** |
| Audit keamanan otomatis | **100/100** (8/8 kontrol) |
| Audit aksesibilitas otomatis | **100/100** (14/14 pemeriksaan) |
| `npx expo-doctor` | 19/20 (hanya peringatan patch versi bawaan Tahap 3) |

**Cakupan test:** parser DTO, HTTP client (retry/timeout/401 refresh/HTTPS guard), Mock API Adapter, autentikasi & SecureStore, antrean offline + idempotency + konflik 409, LBS & sensor, telephony & notifikasi, lifecycle, repository, performa, keamanan, aksesibilitas, UI component, dan storage.

---

## 4. Bug yang Ditemukan & Diperbaiki

| ID | Bug | Severity | Status |
| :--- | :--- | :---: | :---: |
| BUG-T4-01 | Tombol aksi header 38 dp (< 48 dp) | Sedang | Diperbaiki |
| BUG-T4-02 | Chip Lab T3 tanpa role/label/state & terlalu kecil | Sedang | Diperbaiki |
| BUG-T4-03 | Target sentuh tombol “Bersihkan” log terlalu kecil | Rendah | Diperbaiki |
| BUG-T4-04 | Mode remote menerima HTTP non-lokal (risiko token) | **Kritis** | Diperbaiki |
| BUG-T4-05 | Redaksi header privat & tidak dapat diaudit | Rendah | Diperbaiki |
| BUG-T4-06 | Instrumen FPS berpotensi menciptakan jank sendiri | Sedang | Diperbaiki |
| BUG-T4-07 | `X-Api-Key` tidak diredaksi pada log | Sedang | Diperbaiki |

Tidak ada bug terbuka; seluruh perbaikan diverifikasi ulang melalui test regresi.

---

## 5. Struktur File Penting

```text
APP-IHSANKU-TAHAP-4/
├── __tests__/                          # 22 suite / 129 test
├── jest.setup.ts                       # Mock modul native Expo
├── app/(shared)/tahap4-lab.tsx         # Dashboard testing & profiling
├── services/performance/               # performanceMonitor.ts
├── services/security/                  # securityAudit.ts
├── services/accessibility/             # accessibilityAudit.ts
├── utils/urlSafety.ts                  # HTTPS & sanitasi tautan
├── constants/tahap4Data.ts             # Snapshot hasil uji & bug
└── docs/evidence/                      # Log Jest, JSON, coverage
```

---

## 6. Cara Menjalankan & Menguji

```bash
cd "E:\SEMESTER 5\PEMROGRAMAN MOBILE TUBES\Tugas 4\APP-IHSANKU-TAHAP-4"
npm install
npm run typecheck
npm test
npm run test:coverage
npm run test:ci
npx expo start
```

**Di perangkat:** buka Expo Go → scan QR → login → tekan **Lab T4** → jalankan sampling frame, render, CPU, baterai, audit keamanan & aksesibilitas.

**Jika HP dan laptop berbeda jaringan:** `npx expo start --tunnel`.

---

## 7. Bukti & Dokumentasi Lengkap

| Dokumen | Lokasi |
| :--- | :--- |
| Test plan & matriks test case | `docs/TEST_PLAN_TAHAP_4.md` |
| Laporan eksekusi & coverage | `docs/TESTING_TAHAP_4.md` |
| Bug tracker | `docs/BUG_TRACKER_TAHAP_4.md` |
| Profiling report | `docs/PROFILING_REPORT_TAHAP_4.md` |
| Keamanan & aksesibilitas | `docs/SECURITY_ACCESSIBILITY.md` |
| Changelog Tahap 4 | `docs/CHANGELOG_TAHAP_4.md` |
| 5 jawaban Draft Editor | `docs/TEAM_CONTRIBUTION.md` |
| Log & hasil test | `docs/evidence/` |

---

## 8. Catatan

- Pengukuran **native CPU/memori/baterai** dan checklist **TalkBack/font scaling/GPS/sensor** harus dijalankan pada **perangkat fisik** melalui Lab T4 dan prosedur di `docs/PROFILING_REPORT_TAHAP_4.md`.
- Mode API default `mock`, sehingga aplikasi dapat diuji tanpa backend. Untuk mode remote, base URL **wajib HTTPS**.
- Seluruh hasil test dapat direproduksi dengan `npm test` dan `npm run test:coverage`.
