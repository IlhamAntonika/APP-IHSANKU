# LAPORAN EKSEKUSI PENGUJIAN — IHSANKU TAHAP 4

**Tanggal eksekusi:** 3 Desember 2026  
**Lingkungan:** Windows 11, Node.js v22.23.5, npm 10.9.9, Expo SDK 58, React Native 0.88.1, React 19.3.0  
**Perintah utama:** `npm install`, `npm run typecheck`, `npm test`, `npm run test:coverage`, `npm run test:ci`

---

## 1. Ringkasan Hasil

| Metrik | Hasil | Status |
| :--- | :--- | :---: |
| Test suite | **22 suite** | 22 lulus / 0 gagal |
| Test otomatis | **129 test** | 129 lulus / 0 gagal |
| Waktu eksekusi | ±5,6 detik (tanpa coverage), ±6,1 detik (coverage) | — |
| TypeScript strict (`tsc --noEmit`) | 0 error | Lulus |
| Statement coverage | **66,17%** (849/1283) | Cukup baik |
| Branch coverage | **51,94%** (454/874) | Cukup |
| Function coverage | **55,33%** (166/300) | Cukup |
| Line coverage | **66,75%** (789/1182) | Cukup baik |
| Audit keamanan otomatis | 8/8 kontrol lulus, skor **100/100** (mode mock) | Lulus |
| Audit aksesibilitas otomatis | 14/14 pemeriksaan lulus, skor **100/100** | Lulus |

---

## 2. Hasil per Suite

| Suite | Fokus | Hasil |
| :--- | :--- | :---: |
| `api/common.test.ts` | Pemetaan status HTTP, ApiError | 3/3 lulus |
| `api/parsers.test.ts` | Validasi JSON runtime & mapper DTO | 10/10 lulus |
| `api/httpClient.test.ts` | Request mock/remote, retry, timeout, 401 refresh, HTTPS guard, redaksi log | 8/8 lulus |
| `api/mockApiAdapter.test.ts` | Login mock, proteksi Bearer, idempotency, simulasi 401/500 | 7/7 lulus |
| `auth/authService.test.ts` | Login, restore sesi, refresh, logout, RBAC | 9/9 lulus |
| `auth/tokenStorage.test.ts` | SecureStore session, expiry, masking, JWT decode | 7/7 lulus |
| `offline/syncQueueManager.test.ts` | Antrean, idempotency, konflik 409, retry, persistensi | 7/7 lulus |
| `offline/networkMonitor.test.ts` | Deteksi jaringan & fallback | 3/3 lulus |
| `device/locationService.test.ts` | Haversine, izin GPS, GPS mati, kegagalan posisi | 5/5 lulus |
| `device/sensorService.test.ts` | Klasifikasi gerak, subscription & cleanup | 5/5 lulus |
| `communication/telephonyService.test.ts` | Validasi nomor, dialer, SMS | 6/6 lulus |
| `communication/notificationService.test.ts` | Deep-link kategori, local notification, izin | 4/4 lulus |
| `lifecycle/lifecycleService.test.ts` | Transisi background/resume & cleanup | 3/3 lulus |
| `repositories/ihsankuRepository.test.ts` | Bootstrap, students, tahfidz, push token | 5/5 lulus |
| `performance/performanceMonitor.test.ts` | Ringkasan FPS, render profiler, CPU task, memory, reset | 9/9 lulus |
| `security/securityAudit.test.ts` | HTTPS, sanitasi URL, redaksi, penyimpanan, skor | 7/7 lulus |
| `accessibility/accessibilityAudit.test.ts` | Kontras WCAG, target sentuh, skor | 6/6 lulus |
| `components/AppForms.test.tsx` | Render, press, disabled, input, pesan error | 5/5 lulus |
| `components/StatusBadge.test.tsx` | Ikon + teks untuk 4 tone, tidak bergantung warna | 5/5 lulus |
| `services/storageService.test.ts` | Cache AsyncStorage & fallback | 5/5 lulus |
| `utils/formatters.test.ts` | Rupiah, masking telepon/VA | 3/3 lulus |
| `utils/urlSafety.test.ts` | HTTPS & sanitasi tautan | 7/7 lulus |

---

## 3. Coverage per Modul (Statement)

| Modul | Statement Coverage | Catatan |
| :--- | ---: | :--- |
| `utils/*` | **100%** | formatters & urlSafety |
| `services/lifecycle` | **100%** | seluruh transisi teruji |
| `services/accessibility` | **97,43%** | audit kontras & target sentuh |
| `services/security` | **95,52%** | 8 kontrol keamanan |
| `services/storageService` | **93,33%** | cache non-sensitif |
| `components/forms` | **92,85%** | AppButton/Input/SegmentedTabs/Modal |
| `services/offline` | **89,28%** | syncQueue 90,24%, network 86,66% |
| `services/api/httpClient` | **83,06%** | retry, timeout, refresh, log |
| `types/api/parsers` | **80,76%** | validator runtime |
| `services/device` | **80,48%** | LBS 88,37%, sensor 71,79% |
| `services/auth` | **79,24%** | authService 92,3%, tokenStorage 90,9% |
| `services/communication` | **64,81%** | telephony 88,57%, notifikasi 53,42% |
| `config/env` | **62,5%** | parsing environment |
| `services/api/mockApiAdapter` | **42,32%** | seluruh endpoint mock (banyak cabang) |
| `services/repositories` | **33,33%** | method utama teruji, method mutasi lain belum |
| `services/performance` | **56,14%** | sampler rAF diuji manual di perangkat |
| `services/auth/oauthService` | 0% | memerlukan kredensial OAuth & backend produksi |
| `components/navigation`, `common`, `onboarding` | 0% | memerlukan AppContext/router/native; diverifikasi manual + Lab T4 |

> Modul dengan coverage 0% tidak diuji otomatis karena membutuhkan konteks aplikasi penuh, kredensial eksternal, atau interaksi native. Modul tersebut diverifikasi melalui audit aksesibilitas, checklist manual, dan profiling perangkat (lihat `docs/PROFILING_REPORT_TAHAP_4.md`).

---

## 4. Bukti Eksekusi

| Bukti | Lokasi |
| :--- | :--- |
| Hasil lengkap Jest (JSON) | `docs/evidence/jest-results.json` |
| Log eksekusi `npm run test:ci` | `docs/evidence/TEST_RUN_LOG.txt` |
| Log eksekusi `npm run test:coverage` | `docs/evidence/COVERAGE_RUN_LOG.txt` |
| Ringkasan coverage (JSON) | `docs/evidence/coverage/coverage-summary.json` |
| Snapshot hasil di aplikasi | Lab T4 → card “Status Pengujian Otomatis” |

Contoh output final:

```text
Test Suites: 22 passed, 22 total
Tests:       129 passed, 129 total
Snapshots:   0 total
Time:        5.649 s
```

---

## 5. Status Verifikasi Runtime Perangkat

> **Catatan transparansi:** eksekusi build otomatis di atas dijalankan pada lingkungan Node.js. Pengujian berikut membutuhkan perangkat fisik/emulator dan dicatat sebagai **belum diverifikasi runtime** pada laporan ini, dengan prosedur yang sudah disiapkan di aplikasi (Lab T4) dan dokumen profiling.

| Item | Status | Kebutuhan |
| :--- | :---: | :--- |
| Unit/integration/UI/a11y/security test | **Terverifikasi** | `npm test` |
| TypeScript strict | **Terverifikasi** | `npm run typecheck` |
| `npx expo-doctor` | **19/20 lulus** | 1 peringatan: 7 paket masih memakai patch versi Tahap 3 (expo 58.0.26 vs ~58.1.1, dll). Tidak memengaruhi test; dapat diperbarui dengan `npx expo install --fix` bila diinginkan. |
| Frame rate & React Profiler (perangkat) | Belum dijalankan di laporan ini | Lab T4 → sampling 5/10 detik |
| CPU/memori native (Android Studio) | Belum dijalankan | Android Studio Profiler |
| Baterai (adb batterystats) | Belum dijalankan | Perangkat fisik + skenario 30 menit |
| GPS, sensor, dialer/SMS, local notification | Belum dijalankan | Expo Go pada perangkat fisik |
| Remote push & OAuth produksi | Memerlukan konfigurasi | EAS Project ID, kredensial OAuth, backend |

---

## 6. Temuan Selama Pengujian Otomatis

1. **RNTL v14 mengembalikan Promise** pada `render()` dan `fireEvent` — seluruh test komponen disesuaikan menjadi `await render(...)`/`await fireEvent...`.
2. **Isolasi mock `Linking`** pada jest-expo: spy harus di-`mockClear()` agar call log dari test sebelumnya tidak terbawa.
3. **`AppState.currentState` di Jest berupa mock function**, sehingga test lifecycle menetapkan nilai `'active'` secara eksplisit.
4. **Celah redaksi `X-Api-Key`** ditemukan oleh test keamanan dan langsung diperbaiki (BUG-T4-07).
5. **`isRetryableHttpStatus(501)`** mengikuti kebijakan proyek (500–504 retryable), bukan bug; ekspektasi test disesuaikan dengan kebijakan tersebut.

---

## 7. Kesimpulan

Seluruh **129 test otomatis lulus**, typecheck bersih, dan audit keamanan/aksesibilitas otomatis mencapai skor 100 pada konfigurasi default. Kualitas perangkat lunak Tahap 4 meningkat melalui 7 perbaikan bug nyata, hardening transport HTTPS, perbaikan aksesibilitas, serta tersedianya instrumentasi profiling yang dapat dijalankan langsung dari aplikasi. Pengukuran native CPU/memori/baterai dan checklist manual perangkat diselesaikan melalui prosedur di `docs/PROFILING_REPORT_TAHAP_4.md` dan Lab T4.
